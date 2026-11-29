/* global WebSocket, performance */

import { spawn } from 'node:child_process'
import { EventEmitter, once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { clearTimeout, setTimeout } from 'node:timers'
import { setTimeout as delay } from 'node:timers/promises'

export async function openChrome({
  executable,
  width = 1280,
  height = 900,
} = {}) {
  const temporaryRoot = await realpath(tmpdir())
  const profile = await mkdtemp(join(temporaryRoot, 'quantitykit-chrome-'))
  const child = spawn(
    executable ?? chromeExecutable(),
    [
      '--headless',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-default-apps',
      '--disable-extensions',
      '--disable-sync',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      '--log-level=3',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true },
  )
  let stderr = ''
  let processError
  child.on('error', (error) => {
    processError = error
  })
  child.stderr.setEncoding('utf8')
  child.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk).slice(-4000)
  })
  let connection
  let closed = false

  async function close() {
    if (closed) return
    closed = true
    if (connection !== undefined)
      await connection
        .send('Browser.close', {}, undefined, 3000)
        .catch(() => {})
    connection?.close()
    if (
      child.exitCode === null &&
      child.signalCode === null &&
      child.pid !== undefined
    ) {
      const exited = once(child, 'exit').catch(() => {})
      child.kill()
      await Promise.race([exited, delay(2000)])
    }
    const resolvedProfile = await realpath(profile)
    if (dirname(resolvedProfile) !== temporaryRoot)
      throw new Error('Chrome profile is outside the temporary root.')
    await rm(resolvedProfile, {
      recursive: true,
      force: true,
      maxRetries: 8,
      retryDelay: 150,
    })
  }

  try {
    const endpoint = await poll(
      async () => {
        if (processError !== undefined) throw processError
        if (child.exitCode !== null || child.signalCode !== null)
          throw new Error(
            `Chrome exited before opening its debugging port. ${stderr}`,
          )
        try {
          const [port, path] = (
            await readFile(join(profile, 'DevToolsActivePort'), 'utf8')
          )
            .trim()
            .split(/\r?\n/u)
          return /^\d+$/u.test(port) && path?.startsWith('/devtools/browser/')
            ? `ws://127.0.0.1:${port}${path}`
            : undefined
        } catch (error) {
          // Windows can briefly lock this file while Chrome writes it.
          if (error.code !== 'ENOENT' && error.code !== 'EBUSY') throw error
          return undefined
        }
      },
      15_000,
      'Chrome debugging port',
    )
    connection = await connect(endpoint)
    const { targetId } = await connection.send('Target.createTarget', {
      url: 'about:blank',
    })
    const { sessionId } = await connection.send('Target.attachToTarget', {
      targetId,
      flatten: true,
    })
    const command = (method, params, timeout) =>
      connection.send(method, params, sessionId, timeout)
    const on = (method, callback) =>
      connection.on(`${sessionId}:${method}`, callback)
    async function evaluate(expression) {
      const response = await command('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
      })
      if (response.exceptionDetails !== undefined) {
        throw new Error(
          response.exceptionDetails.exception?.description ??
            response.exceptionDetails.text,
        )
      }
      return response.result.value
    }
    await command('Page.enable')
    await command('Runtime.enable')
    await command('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    })
    return {
      command,
      evaluate,
      on,
      close,
      waitFor: (expression, { timeout = 10_000, label = expression } = {}) =>
        poll(
          async () => (await evaluate(expression)) || undefined,
          timeout,
          label,
        ),
    }
  } catch (error) {
    await close()
    throw error
  }
}

function chromeExecutable() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  if (process.platform === 'win32') {
    const suffix = 'Google/Chrome/Application/chrome.exe'
    for (const root of [
      process.env.ProgramFiles,
      process.env['ProgramFiles(x86)'],
      process.env.LOCALAPPDATA,
    ]) {
      if (root && existsSync(join(root, suffix))) return join(root, suffix)
    }
  }
  if (process.platform === 'darwin')
    return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  return 'google-chrome'
}

async function poll(operation, timeout, label) {
  const deadline = performance.now() + timeout
  do {
    const value = await operation()
    if (value !== undefined) return value
    await delay(20)
  } while (performance.now() < deadline)
  throw new Error(`Timed out waiting for ${label}.`)
}

async function connect(endpoint) {
  const socket = new WebSocket(endpoint)
  const events = new EventEmitter()
  const pending = new Map()
  let id = 0
  const opened = new Promise((resolve, reject) => {
    const expires = setTimeout(
      () => reject(new Error('Chrome debugging connection timed out.')),
      5000,
    )
    socket.addEventListener(
      'open',
      () => {
        clearTimeout(expires)
        resolve()
      },
      { once: true },
    )
    socket.addEventListener(
      'error',
      () => {
        clearTimeout(expires)
        reject(new Error('Unable to connect to Chrome debugging.'))
      },
      { once: true },
    )
  })
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.id === undefined) {
      events.emit(`${message.sessionId}:${message.method}`, message.params)
      return
    }
    const request = pending.get(message.id)
    if (request === undefined) return
    pending.delete(message.id)
    clearTimeout(request.timer)
    if (message.error) request.reject(new Error(message.error.message))
    else request.resolve(message.result)
  })
  socket.addEventListener('close', () => {
    for (const request of pending.values()) {
      clearTimeout(request.timer)
      request.reject(new Error('Chrome debugging disconnected.'))
    }
    pending.clear()
  })
  try {
    await opened
  } catch (error) {
    socket.close()
    throw error
  }
  return {
    close: () => socket.close(),
    on(method, callback) {
      events.on(method, callback)
      return () => events.off(method, callback)
    },
    send(method, params = {}, sessionId, timeout = 10_000) {
      const requestId = ++id
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(requestId)
          reject(new Error(`Timed out waiting for ${method}.`))
        }, timeout)
        pending.set(requestId, { timer, resolve, reject })
        try {
          socket.send(
            JSON.stringify({ id: requestId, method, params, sessionId }),
          )
        } catch (error) {
          clearTimeout(timer)
          pending.delete(requestId)
          reject(error)
        }
      })
    },
  }
}
