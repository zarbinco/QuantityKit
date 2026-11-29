import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { Rolldown } from 'tsdown'

export async function bundleBrowserFixture(input) {
  const bundle = await Rolldown.rolldown({
    input,
    platform: 'browser',
    transform: { target: 'es2020' },
  })
  try {
    const { output } = await bundle.generate({ format: 'esm' })
    assert.equal(output.length, 1, 'The browser fixture must have one bundle.')
    const [chunk] = output
    assert.equal(chunk.type, 'chunk')
    assert.deepEqual(chunk.imports, [])
    assert.deepEqual(chunk.dynamicImports, [])
    return chunk.code
  } finally {
    await bundle.close()
  }
}

export async function serveFixture(routes, headers = {}) {
  const entries = new Map(Object.entries(routes))
  const server = createServer((request, response) => {
    const entry = entries.get(request.url?.split('?')[0])
    if (!entry) {
      response.writeHead(request.url === '/favicon.ico' ? 204 : 404).end()
      return
    }
    const [type, contents] = entry
    response.writeHead(200, {
      ...headers,
      'Content-Type': type,
      'Cache-Control': 'no-store',
    })
    response.end(contents)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () =>
      new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      ),
  }
}

export function observePage(page) {
  const errors = []
  const requests = []
  page.on('Runtime.exceptionThrown', ({ exceptionDetails }) =>
    errors.push(
      exceptionDetails.exception?.description ?? exceptionDetails.text,
    ),
  )
  page.on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error')
      errors.push(
        args.map(({ value, description }) => value ?? description).join(' '),
      )
  })
  page.on('Network.requestWillBeSent', ({ request, type }) => {
    requests.push({ url: request.url, method: request.method, type })
  })
  return { errors, requests }
}
