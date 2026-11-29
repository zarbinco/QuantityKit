import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL, URL } from 'node:url'
import { Rolldown } from 'tsdown'

const [consumerDirectory, chrome] = process.argv.slice(2)
if (consumerDirectory === undefined || chrome === undefined) {
  throw new Error(
    'Provide the directory with the offline-installed package and the Chrome executable.',
  )
}

const consumer = realpathSync(consumerDirectory)
const working = mkdtempSync(join(consumer, 'quantitykit-browser-'))
try {
  const entry = join(working, 'catalog-browser.mjs')
  copyFileSync(
    fileURLToPath(new URL('./fixtures/catalog-browser.mjs', import.meta.url)),
    entry,
  )
  const bundle = await Rolldown.rolldown({
    input: entry,
    cwd: consumer,
    platform: 'browser',
    transform: { target: 'es2020' },
  })
  const {
    output: [chunk],
  } = await bundle.generate({ format: 'iife' })
  await bundle.close()
  assert.equal(chunk?.type, 'chunk')
  assert.deepEqual(
    chunk.imports,
    [],
    'The browser bundle must be self-contained.',
  )
  assert.deepEqual(
    chunk.dynamicImports,
    [],
    'The browser bundle must use no dynamic dependencies.',
  )

  const html = join(working, 'catalog-browser.html')
  const script = chunk.code.replace(/<\/script/giu, '<\\/script')
  writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><title>QuantityKit catalog smoke</title><pre id="quantitykit-result">Pending</pre><script>${script}</script>`,
  )

  const output = execFileSync(
    chrome,
    [
      '--headless',
      '--dump-dom',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-default-apps',
      '--disable-extensions',
      '--disable-sync',
      '--log-level=3',
      `--user-data-dir=${join(working, 'chrome-profile')}`,
      pathToFileURL(html).href,
    ],
    { cwd: consumer, encoding: 'utf8', timeout: 45_000, windowsHide: true },
  )
  const result = /<pre id="quantitykit-result">([^<]*)<\/pre>/u.exec(
    output,
  )?.[1]
  assert.match(
    result ?? '',
    /^Passed in .*HeadlessChrome\//u,
    result ?? 'Chrome did not report a smoke result.',
  )
  process.stdout.write(`${result}\n`)
} finally {
  assert.equal(dirname(realpathSync(working)), consumer)
  rmSync(working, { recursive: true, force: true, maxRetries: 5 })
}
