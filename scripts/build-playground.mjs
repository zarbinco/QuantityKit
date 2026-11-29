import { log } from 'node:console'
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath, URL } from 'node:url'
import { parseArgs } from 'node:util'
import { Rolldown } from 'tsdown'

const { values } = parseArgs({
  options: { serve: { type: 'boolean' }, port: { type: 'string' } },
})
const port = Number(values.port ?? '4173')
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new RangeError('Playground port must be an integer from 1 to 65535.')
}

const source = new URL('../playground/', import.meta.url)
const destination = new URL('../.playground/', import.meta.url)
const bundle = await Rolldown.rolldown({
  cwd: fileURLToPath(new URL('../', import.meta.url)),
  input: fileURLToPath(new URL('app.mjs', source)),
  platform: 'browser',
  onLog(level, log, handler) {
    handler(log.code === 'UNRESOLVED_IMPORT' ? 'error' : level, log)
  },
})
await mkdir(destination, { recursive: true })
try {
  await bundle.write({
    file: fileURLToPath(new URL('app.js', destination)),
    format: 'esm',
    minify: true,
  })
} finally {
  await bundle.close()
}
const assets = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['styles.css', 'text/css; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
])
await Promise.all(
  [...assets.keys()]
    .filter((file) => file !== 'app.js')
    .map((file) => copyFile(new URL(file, source), new URL(file, destination))),
)
log('Built the playground in .playground/.')

if (values.serve) {
  const host = '127.0.0.1'
  const server = createServer(async (request, response) => {
    const path = request.url.split('?', 1)[0]
    const file = path === '/' ? 'index.html' : path.slice(1)
    const contentType = assets.get(file)
    if (!contentType) {
      response.writeHead(404).end()
      return
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    try {
      const content = await readFile(new URL(file, destination))
      response.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': content.length,
        'Cache-Control': 'no-store',
      })
      response.end(request.method === 'HEAD' ? undefined : content)
    } catch {
      response.writeHead(500).end()
    }
  })
  server.listen(port, host, () =>
    log(`Playground available at http://${host}:${port}/`),
  )
}
