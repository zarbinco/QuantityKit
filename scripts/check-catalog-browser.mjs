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

const [consumerDirectory, chrome, mode, ...extra] = process.argv.slice(2)
const benchmark = mode === '--benchmark'
if (
  consumerDirectory === undefined ||
  chrome === undefined ||
  (mode !== undefined && !benchmark) ||
  extra.length > 0
) {
  throw new Error(
    'Provide the directory with the offline-installed package, the Chrome executable, and optionally --benchmark.',
  )
}

const consumer = realpathSync(consumerDirectory)
const working = mkdtempSync(join(consumer, 'quantitykit-browser-'))
try {
  const entry = benchmark
    ? 'formatting-benchmark-browser.mjs'
    : 'catalog-browser.mjs'
  copyFixture(entry)
  if (benchmark) copyFixture('formatting-workloads.mjs')
  const bundle = await Rolldown.rolldown({
    input: join(working, entry),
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
  const benchmarkElement = benchmark
    ? '<pre id="quantitykit-benchmark"></pre>'
    : ''
  writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><title>QuantityKit browser checks</title><pre id="quantitykit-result">Pending</pre>${benchmarkElement}<script>${script}</script>`,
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
    {
      cwd: consumer,
      encoding: 'utf8',
      timeout: benchmark ? 120_000 : 45_000,
      maxBuffer: 4 * 1024 * 1024,
      windowsHide: true,
    },
  )
  const result = /<pre id="quantitykit-result">([^<]*)<\/pre>/u.exec(
    output,
  )?.[1]
  assert.match(
    result ?? '',
    /^Passed in .*HeadlessChrome\//u,
    result ?? 'Chrome did not report a smoke result.',
  )
  if (benchmark) {
    const data = /<pre id="quantitykit-benchmark">([^<]*)<\/pre>/u.exec(
      output,
    )?.[1]
    assert.ok(data, 'Chrome did not report formatting measurements.')
    process.stdout.write(`${JSON.stringify(JSON.parse(data), null, 2)}\n`)
  } else {
    process.stdout.write(`${result}\n`)
  }
} finally {
  assert.equal(dirname(realpathSync(working)), consumer)
  rmSync(working, { recursive: true, force: true, maxRetries: 5 })
}

function copyFixture(name) {
  copyFileSync(
    fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)),
    join(working, name),
  )
}
