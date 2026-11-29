/* global AbortSignal */

import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  writeFile,
} from 'node:fs/promises'
import { request } from 'node:http'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath, URL } from 'node:url'
import { Rolldown } from 'tsdown'
import { verifyLivewire } from './fixtures/livewire/browser.mjs'

const [major, ...extra] = process.argv.slice(2)
assert.ok(
  (major === '3' || major === '4') && extra.length === 0,
  'Choose Livewire 3 or 4.',
)
const npmCli = process.env.npm_execpath
assert.ok(npmCli, `Run this script with npm run test:livewire${major}.`)
const repository = fileURLToPath(new URL('../', import.meta.url))
const fixtures = join(repository, 'scripts', 'fixtures', 'livewire')
const temporaryRoot = await realpath(tmpdir())
const work = await mkdtemp(join(temporaryRoot, 'quantitykit-livewire-'))
const app = join(work, 'app')
const php = process.env.PHP_PATH ?? 'php'
const systemComposer = 'C:/ProgramData/ComposerSetup/bin/composer.phar'

try {
  await cp(join(fixtures, 'laravel'), app, { recursive: true })
  await Promise.all([
    cp(join(fixtures, major, 'composer.json'), join(app, 'composer.json')),
    cp(join(fixtures, major, 'composer.lock'), join(app, 'composer.lock')),
    ...[
      'bootstrap/cache',
      'storage/framework/cache/data',
      'storage/framework/sessions',
      'storage/framework/views',
      'storage/logs',
    ].map((path) => mkdir(join(app, path), { recursive: true })),
  ])

  const fixtureManifest = JSON.parse(
    await readFile(join(app, 'composer.json'), 'utf8'),
  )
  const composerPhar =
    process.env.COMPOSER_PHAR ??
    (process.platform === 'win32' ? systemComposer : undefined)
  const composerEnvironment = {
    ...process.env,
    COMPOSER_HOME: join(work, 'composer-home'),
    COMPOSER_CACHE_DIR:
      process.env.COMPOSER_CACHE_DIR ?? join(work, 'composer-cache'),
  }
  delete composerEnvironment.COMPOSER_AUTH
  const composerArgs = [
    'install',
    '--no-dev',
    '--prefer-dist',
    '--no-plugins',
    '--no-scripts',
    '--no-interaction',
    '--no-progress',
  ]
  execFileSync(
    composerPhar ? php : 'composer',
    composerPhar ? [composerPhar, ...composerArgs] : composerArgs,
    {
      cwd: app,
      env: composerEnvironment,
      stdio: 'inherit',
      timeout: 180_000,
      windowsHide: true,
    },
  )

  const archive = await installPackedPackage()
  await bundleBrowserApp()
  const { origin, close, log } = await startServer()
  try {
    const report = await verifyLivewire(origin)
    assert.equal(report.laravel, fixtureManifest.require['laravel/framework'])
    assert.equal(
      report.livewire.replace(/^v/u, ''),
      fixtureManifest.require['livewire/livewire'],
    )
    const npm = execFileSync(process.execPath, [npmCli, '--version'], {
      encoding: 'utf8',
      windowsHide: true,
    }).trim()
    process.stdout.write(
      `${JSON.stringify({ ...report, node: process.version, npm, tarball: archive.filename, tarballSha1: archive.shasum }, null, 2)}\n`,
    )
  } catch (error) {
    throw new Error(`${error.message}\nPHP fixture log:\n${log()}`, {
      cause: error,
    })
  } finally {
    await close()
  }
} finally {
  const resolved = await realpath(work)
  assert.equal(dirname(resolved), temporaryRoot)
  await rm(resolved, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 150,
  })
}

async function installPackedPackage() {
  const packageName = '@zarbinco/quantity-kit'
  const packed = JSON.parse(
    execFileSync(
      process.execPath,
      [
        npmCli,
        'pack',
        '--json',
        '--ignore-scripts',
        '--pack-destination',
        work,
      ],
      {
        cwd: repository,
        encoding: 'utf8',
        windowsHide: true,
      },
    ),
  )
  const archive = Array.isArray(packed) ? packed[0] : packed[packageName]
  assert.equal(archive?.name, packageName)
  await writeFile(
    join(work, 'package.json'),
    '{"private":true,"type":"module"}\n',
  )
  execFileSync(
    process.execPath,
    [
      npmCli,
      'install',
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--no-package-lock',
      '--no-save',
      `./${archive.filename}`,
    ],
    {
      cwd: work,
      stdio: 'inherit',
      windowsHide: true,
    },
  )
  return archive
}

async function bundleBrowserApp() {
  const bundle = await Rolldown.rolldown({
    input: join(app, 'resources', 'js', 'app.mjs'),
    cwd: app,
    platform: 'browser',
    transform: { target: 'es2020' },
  })
  try {
    const { output } = await bundle.generate({ format: 'es', minify: true })
    assert.equal(output.length, 1)
    const [chunk] = output
    assert.equal(chunk.type, 'chunk')
    assert.deepEqual(chunk.imports, [])
    assert.deepEqual(chunk.dynamicImports, [])
    await writeFile(join(app, 'public', 'app.js'), chunk.code)
  } finally {
    await bundle.close()
  }
}

async function startServer() {
  const address = createServer()
  address.listen(0, '127.0.0.1')
  await once(address, 'listening')
  const host = `127.0.0.1:${address.address().port}`
  address.close()
  await once(address, 'close')
  const origin = `http://${host}`
  const child = spawn(php, ['-S', host, '-t', 'public'], {
    cwd: app,
    env: {
      ...process.env,
      APP_KEY: `base64:${randomBytes(32).toString('base64')}`,
      APP_URL: origin,
      APP_ENV: 'local',
      APP_DEBUG: 'true',
      CACHE_STORE: 'array',
      SESSION_DRIVER: 'file',
      LOG_CHANNEL: 'stderr',
    },
    stdio: ['ignore', 'ignore', 'pipe'],
    windowsHide: true,
  })
  let diagnostics = ''
  child.stderr.setEncoding('utf8').on('data', (chunk) => {
    diagnostics = (diagnostics + chunk).slice(-8000)
  })
  let processError
  child.on('error', (error) => {
    processError = error
  })

  async function close() {
    if (
      child.exitCode !== null ||
      child.signalCode !== null ||
      child.pid === undefined
    )
      return
    const exited = once(child, 'exit')
    child.kill()
    await exited
  }

  try {
    let lastFailure
    const deadline = Date.now() + 20_000
    while (Date.now() < deadline) {
      if (processError) throw processError
      if (child.exitCode !== null) break
      try {
        const status = await healthStatus(
          origin,
          Math.min(5000, Math.max(1, deadline - Date.now())),
        )
        if (status === 200) return { origin, close, log: () => diagnostics }
        lastFailure = `HTTP ${status}`
      } catch (error) {
        lastFailure = error.code ?? error.message
        if (lastFailure === 'EACCES' || lastFailure === 'EPERM') {
          throw new Error(
            `Localhost access was denied (${lastFailure}). The fixture requires loopback connections for PHP and Chrome.`,
            { cause: error },
          )
        }
      }
      await delay(100)
    }
    throw new Error(
      `PHP fixture asset check failed (${lastFailure ?? 'PHP process exited'}).\n${diagnostics}`,
    )
  } catch (error) {
    await close()
    throw error
  }
}

function healthStatus(origin, timeout) {
  return new Promise((resolve, reject) => {
    const probe = request(
      `${origin}/app.js`,
      { method: 'HEAD', agent: false, signal: AbortSignal.timeout(timeout) },
      (response) => {
        response.on('end', () => resolve(response.statusCode))
        response.on('error', reject)
        response.resume()
      },
    )
    probe.on('error', reject)
    probe.end()
  })
}
