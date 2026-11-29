import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL, URL } from 'node:url'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'
import { renderBundleSizeSvg, serializeBundleReport } from './bundle-report.mjs'

const packageName = '@zarbinco/quantity-kit'
const target = 'es2020'
const buildDescription = `browser ${target.toUpperCase()} ESM without sourcemaps`
const { values } = parseArgs({
  options: { 'report-dir': { type: 'string' } },
})
const reportDirectory = values['report-dir']
assert.ok(
  reportDirectory === undefined || reportDirectory.trim() !== '',
  'Provide a directory for --report-dir.',
)
const npmCli = process.env.npm_execpath
assert.ok(npmCli, 'Run this script with npm run test:browser-bundles.')
// Use the same locked Rolldown version as the library build.
const tsdownRequire = createRequire(
  createRequire(import.meta.url).resolve('tsdown'),
)
const { rolldown } = await import(
  pathToFileURL(tsdownRequire.resolve('rolldown'))
)
const { version: bundlerVersion } = JSON.parse(
  readFileSync(tsdownRequire.resolve('rolldown/package.json'), 'utf8'),
)

const repository = fileURLToPath(new URL('../', import.meta.url))
const sourceCommit = reportDirectory === undefined ? null : readSourceCommit()
const temporaryRoot = realpathSync(tmpdir())
const consumer = mkdtempSync(
  join(temporaryRoot, 'quantitykit-browser-bundles-'),
)

const marker = {
  spelling: /vigintillion/u,
  registry: /INVALID_REGISTRY/u,
  conversion: /MISSING_CONVERSION_CONTEXT/u,
  formatting: /MISSING_DISPLAY_PREFERENCE/u,
  adapter: /DUPLICATE_MAGIC_NAME/u,
  mass: /mass\.metric-carat/u,
  length: /length\.fathom/u,
  volume: /volume\.imperial-fluid-ounce/u,
  pressure: /pressure\.standard-atmosphere/u,
  massDefinitions: /\[car_m\]/u,
  lengthDefinitions: /\[fth_i\]/u,
  volumeDefinitions: /\[foz_br\]/u,
  pressureDefinitions: /10th CGPM \(1954\), Resolution 4/u,
  durationDefinitions: /A fixed duration of 24 hours/u,
  currencyMetadata: /precious-metal/u,
  currencyDefinitions: /three-letter uppercase ISO 4217 code/u,
  namedCurrencyDefinitions: /uscode\.house\.gov\/us\/usc\/119-136\/t31\/s5101/u,
  names: /MISSING_UNIT_LOCALIZATION/u,
  persianNames: /سانتی‌متر/u,
}

function reexport(names, path = '') {
  return `export { ${names.join(', ')} } from '${packageName}${path}'\n`
}

function importFrom(names, path) {
  return `import { ${names.join(', ')} } from '${packageName}${path}'\n`
}

const standardFormatter = importFrom(['createQuantityFormatter'], '/formatting')
const customFormatter = importFrom(
  ['createCustomQuantityFormatter'],
  '/formatting',
)
const catalogRegistry = importFrom(['createCatalogRegistry'], '/catalog')
const massCatalog = importFrom(['massCatalog'], '/catalog/mass')
const adapter =
  importFrom(['createQuantityKit'], '') +
  importFrom(['createQuantityPlugin'], '/alpine') +
  `
function registerQuantity(kit, formatter) {
  let quantity
  const plugin = createQuantityPlugin(formatter === undefined ? { kit } : { kit, formatter })
  plugin({ magic(_name, resolve) { quantity = resolve() } })
  return quantity
}
`
const formattingFeatures = ['spelling', 'registry', 'conversion', 'formatting']
const adapterFeatures = ['adapter', ...formattingFeatures]
const standardNameFeatures = ['names', 'persianNames']
const selectedCurrencyFeatures = [
  'currencyMetadata',
  'currencyDefinitions',
  'namedCurrencyDefinitions',
]
const physicalDefinitions = [
  'massDefinitions',
  'lengthDefinitions',
  'volumeDefinitions',
  'pressureDefinitions',
  'durationDefinitions',
]

function excludesUnless(...required) {
  return Object.keys(marker).filter((key) => !required.includes(key))
}

const variants = [
  {
    id: 'digit-normalization',
    label: 'Digit normalization',
    name: 'A. normalizeDigits',
    code: reexport(['normalizeDigits']),
    required: [],
    excluded: excludesUnless(),
  },
  {
    id: 'exact-arithmetic',
    label: 'Exact arithmetic',
    name: 'B. addExact',
    code: reexport(['addExact']),
    required: [],
    excluded: excludesUnless(),
  },
  {
    id: 'number-spelling',
    label: 'Number-to-words',
    name: 'C. spellNumber',
    code: reexport(['spellNumber']),
    required: ['spelling'],
    excluded: excludesUnless('spelling'),
  },
  {
    id: 'registry-conversion',
    label: 'Registry and unit conversion',
    name: 'D. Registry and conversion',
    code: reexport(['createUnitRegistry', 'convert']),
    required: ['registry', 'conversion'],
    excluded: excludesUnless('registry', 'conversion'),
  },
  {
    id: 'mass-catalog',
    name: 'E. Mass catalog',
    code: reexport(['massCatalog'], '/catalog/mass'),
    required: ['mass', 'massDefinitions'],
    excluded: excludesUnless('mass', 'massDefinitions'),
  },
  {
    id: 'currency-metadata',
    name: 'F. Currency metadata',
    code: reexport(
      ['currencyMetadata', 'getCurrencyMetadata'],
      '/catalog/currency-metadata',
    ),
    required: ['currencyMetadata'],
    excluded: excludesUnless('currencyMetadata'),
  },
  {
    id: 'selected-currencies',
    name: 'G. Selected ordinary currencies',
    code: `import { createCurrencyCatalog } from '${packageName}/catalog/currency'\nexport const selected = createCurrencyCatalog(['USD', 'EUR', 'JPY'])\n`,
    required: selectedCurrencyFeatures,
    excluded: excludesUnless(...selectedCurrencyFeatures),
  },
  {
    id: 'unit-localization',
    name: 'H. Unit localization',
    code: reexport(
      ['getUnitLocalization', 'getUnitName'],
      '/catalog/localization',
    ),
    required: ['names', 'persianNames'],
    excluded: [
      'registry',
      'conversion',
      'formatting',
      'currencyMetadata',
      'currencyDefinitions',
      'namedCurrencyDefinitions',
      ...physicalDefinitions,
    ],
  },
  {
    id: 'mass-length-volume-catalogs',
    name: 'I. Mass, length, and volume catalogs',
    code:
      reexport(['massCatalog'], '/catalog/mass') +
      reexport(['lengthCatalog'], '/catalog/length') +
      reexport(['volumeCatalog'], '/catalog/volume'),
    required: ['mass', 'length', 'volume', ...physicalDefinitions.slice(0, 3)],
    excluded: excludesUnless(
      'mass',
      'length',
      'volume',
      ...physicalDefinitions.slice(0, 3),
    ),
  },
  {
    id: 'standard-catalog',
    name: 'J. Complete standard catalog',
    code: reexport(
      ['standardCatalogs', 'createStandardRegistry'],
      '/catalog/all',
    ),
    required: [
      'registry',
      'mass',
      'length',
      'volume',
      'pressure',
      'currencyMetadata',
      'namedCurrencyDefinitions',
      ...physicalDefinitions,
    ],
    excluded: ['spelling', 'conversion', 'formatting', ...standardNameFeatures],
  },
  {
    id: 'formatting-mass',
    name: 'K. Formatting with mass catalog',
    code:
      standardFormatter +
      catalogRegistry +
      massCatalog +
      `
const formatter = createQuantityFormatter({ registry: createCatalogRegistry({ catalogs: [massCatalog] }) })
export const format = (value) => formatter.formatQuantity(value, 'g', { mode: 'target', to: 'kg', numberStyle: 'words' })
`,
    required: [
      ...formattingFeatures,
      ...standardNameFeatures,
      'massDefinitions',
    ],
    excluded: [
      ...selectedCurrencyFeatures,
      ...physicalDefinitions.filter((feature) => feature !== 'massDefinitions'),
    ],
  },
  {
    id: 'formatting-selected-currencies',
    name: 'L. Formatting with selected currencies',
    code:
      standardFormatter +
      catalogRegistry +
      importFrom(['createCurrencyCatalog'], '/catalog/currency') +
      `
const registry = createCatalogRegistry({ catalogs: [createCurrencyCatalog(['USD', 'EUR'])] })
const formatter = createQuantityFormatter({ registry })
export const format = (value) => formatter.formatQuantity(value, 'USD', { mode: 'mixed', units: ['USD', 'currency.usd-cent'], numberStyle: 'words' })
`,
    required: [
      ...formattingFeatures,
      ...standardNameFeatures,
      ...selectedCurrencyFeatures,
    ],
    excluded: physicalDefinitions,
  },
  {
    id: 'formatting-mixed-duration',
    name: 'M. Mixed-unit formatting with duration catalog',
    code:
      standardFormatter +
      catalogRegistry +
      importFrom(['durationCatalog'], '/catalog/duration') +
      `
const formatter = createQuantityFormatter({ registry: createCatalogRegistry({ catalogs: [durationCatalog] }) })
export const format = (value) => formatter.formatQuantity(value, 's', { mode: 'mixed', units: ['h', 'min', 's'] })
`,
    required: [
      ...formattingFeatures,
      ...standardNameFeatures,
      'durationDefinitions',
    ],
    excluded: [
      ...selectedCurrencyFeatures,
      ...physicalDefinitions.filter(
        (feature) => feature !== 'durationDefinitions',
      ),
    ],
  },
  {
    id: 'formatting-custom-localizer',
    name: 'N. Formatting with mass catalog and custom localizer',
    code:
      customFormatter +
      catalogRegistry +
      massCatalog +
      `
const formatter = createCustomQuantityFormatter({
  registry: createCatalogRegistry({ catalogs: [massCatalog] }),
  unitLocalizer: {
    getUnitLocalization: () => undefined,
    getUnitName: () => 'parcels',
  },
})
export const format = (value) => formatter.formatQuantity(value, 'g', { mode: 'target', to: 'kg', numberStyle: 'words' })
`,
    required: [...formattingFeatures, 'mass', 'massDefinitions'],
    excluded: excludesUnless(
      ...formattingFeatures,
      'mass',
      'massDefinitions',
      // Inspection recognizes this error code even without the name tables.
      'names',
    ),
  },
  {
    id: 'formatting-standard',
    name: 'O. Formatting with complete standard catalog',
    code:
      standardFormatter +
      importFrom(['createStandardRegistry'], '/catalog/all') +
      `
const formatter = createQuantityFormatter({ registry: createStandardRegistry() })
export const format = (value, unit, options) => formatter.formatQuantity(value, unit, options)
`,
    required: [
      ...formattingFeatures,
      ...standardNameFeatures,
      'currencyMetadata',
      'namedCurrencyDefinitions',
      ...physicalDefinitions,
    ],
    excluded: [],
  },
  {
    id: 'alpine-number-only',
    label: 'Alpine number-only integration',
    name: 'P. Number-only Alpine adapter',
    code:
      adapter +
      `
const quantity = registerQuantity(createQuantityKit({ locale: 'fa-IR' }))
export const spell = (input, options) => quantity.spell(input, options)
`,
    required: ['adapter', 'spelling', 'registry', 'conversion'],
    excluded: excludesUnless('adapter', 'spelling', 'registry', 'conversion'),
  },
  {
    id: 'alpine-custom-registry-localizer',
    name: 'Q. Alpine adapter with custom registry and localizer',
    code:
      adapter +
      importFrom(['createUnitRegistry'], '') +
      customFormatter +
      `
const registry = createUnitRegistry({
  quantityKinds: [{ id: 'inventory', dimension: {} }],
  groups: [{ id: 'inventory', quantityKind: 'inventory', referenceUnit: 'inventory.parcel' }],
  units: [{ id: 'inventory.parcel', quantityKind: 'inventory', group: 'inventory', model: { type: 'multiplicative', factor: 1 }, exactness: 'exact' }],
})
const kit = createQuantityKit({ registry })
const formatter = createCustomQuantityFormatter({
  kit,
  unitLocalizer: {
    getUnitLocalization: () => undefined,
    getUnitName: () => 'parcels',
  },
})
const quantity = registerQuantity(kit, formatter)
export const format = (value) => quantity.words(value, 'inventory.parcel')
`,
    required: adapterFeatures,
    excluded: excludesUnless(...adapterFeatures, 'names'),
  },
  {
    id: 'alpine-mass',
    label: 'Alpine with mass formatting',
    name: 'R. Alpine adapter with mass formatting',
    code:
      adapter +
      standardFormatter +
      catalogRegistry +
      massCatalog +
      `
const registry = createCatalogRegistry({ catalogs: [massCatalog] })
const kit = createQuantityKit({ registry })
const quantity = registerQuantity(kit, createQuantityFormatter({ kit }))
export const format = (value) => quantity.words(value, 'g', { mode: 'target', to: 'kg' })
`,
    required: [...adapterFeatures, ...standardNameFeatures, 'massDefinitions'],
    excluded: [
      ...selectedCurrencyFeatures,
      ...physicalDefinitions.filter((feature) => feature !== 'massDefinitions'),
    ],
  },
  {
    id: 'alpine-selected-currencies',
    name: 'S. Alpine adapter with selected currency formatting',
    code:
      adapter +
      standardFormatter +
      catalogRegistry +
      importFrom(['createCurrencyCatalog'], '/catalog/currency') +
      `
const registry = createCatalogRegistry({ catalogs: [createCurrencyCatalog(['USD', 'EUR'])] })
const kit = createQuantityKit({ registry })
const quantity = registerQuantity(kit, createQuantityFormatter({ kit }))
export const format = (value) => quantity.words(value, 'USD', { mode: 'mixed', units: ['USD', 'currency.usd-cent'] })
`,
    required: [
      ...adapterFeatures,
      ...standardNameFeatures,
      ...selectedCurrencyFeatures,
    ],
    excluded: physicalDefinitions,
  },
  {
    id: 'alpine-standard',
    label: 'Alpine with the complete standard catalog',
    name: 'T. Alpine adapter with complete standard catalog',
    code:
      adapter +
      standardFormatter +
      importFrom(['createStandardRegistry'], '/catalog/all') +
      `
const kit = createQuantityKit({ registry: createStandardRegistry() })
const quantity = registerQuantity(kit, createQuantityFormatter({ kit }))
export const format = (value, unit, options) => quantity.format(value, unit, options)
`,
    required: [
      ...adapterFeatures,
      ...standardNameFeatures,
      'currencyMetadata',
      'namedCurrencyDefinitions',
      ...physicalDefinitions,
    ],
    excluded: [],
  },
]

const measurements = []
let archive
try {
  archive = installPackedPackage()
  process.stdout.write(
    `Rolldown ${bundlerVersion}, Node ${process.version}, ${buildDescription}\n` +
      `Tarball ${archive.size} packed / ${archive.unpackedSize} unpacked bytes, SHA-1 ${archive.shasum}\n\n` +
      'Entry\tRaw bytes\tRaw gzip bytes\tMinified bytes\tMinified gzip bytes\n',
  )

  for (const [index, variant] of variants.entries()) {
    const entry = join(consumer, `selection-${index}.mjs`)
    writeFileSync(entry, variant.code)
    const bundle = await rolldown({
      input: entry,
      platform: 'browser',
      transform: { target },
      onwarn: (warning) => {
        throw new Error(warning.message)
      },
    })
    try {
      const sizes = []
      for (const minify of [false, true]) {
        const { output } = await bundle.generate({ format: 'es', minify })
        assert.equal(
          output.length,
          1,
          `${variant.name} should emit one browser chunk.`,
        )
        const [artifact] = output
        assert.equal(artifact.type, 'chunk')
        assert.deepEqual(
          artifact.imports,
          [],
          `${variant.name} has external runtime imports.`,
        )
        assert.deepEqual(
          artifact.dynamicImports,
          [],
          `${variant.name} has external dynamic imports.`,
        )
        assert.doesNotMatch(
          artifact.code,
          /Alpine Warning|alpine:init|alpine:initialized/u,
          `${variant.name} should leave the Alpine runtime to its host.`,
        )
        if (!variant.required.includes('adapter')) {
          assert.doesNotMatch(
            artifact.code,
            marker.adapter,
            `${variant.name} should eliminate the Alpine adapter.`,
          )
        }
        for (const feature of variant.required) {
          assert.match(
            artifact.code,
            marker[feature],
            `${variant.name} should retain ${feature}.`,
          )
        }
        for (const feature of variant.excluded) {
          assert.doesNotMatch(
            artifact.code,
            marker[feature],
            `${variant.name} should eliminate ${feature}.`,
          )
        }
        sizes.push(
          Buffer.byteLength(artifact.code),
          gzipSync(artifact.code).length,
        )
      }
      process.stdout.write(`${variant.name}\t${sizes.join('\t')}\n`)
      const [rawBytes, rawGzipBytes, minifiedBytes, minifiedGzipBytes] = sizes
      measurements.push({
        id: variant.id,
        label: variant.label ?? variant.name.replace(/^[A-Z]\. /u, ''),
        rawBytes,
        rawGzipBytes,
        minifiedBytes,
        minifiedGzipBytes,
      })
    } finally {
      await bundle.close()
    }
  }
} finally {
  const path = realpathSync(consumer)
  assert.equal(dirname(path), temporaryRoot)
  assert.ok(basename(path).startsWith('quantitykit-browser-bundles-'))
  rmSync(path, { recursive: true, force: true, maxRetries: 3 })
}

if (reportDirectory !== undefined) {
  const report = {
    packageName: archive.name,
    packageVersion: archive.version,
    sourceCommit,
    nodeVersion: process.version,
    bundler: { name: 'Rolldown', version: bundlerVersion },
    target,
    methodology: `Independent public imports from the npm-packed package, installed offline. Each workload emits one ${buildDescription} chunk. Host runtimes are excluded. Sizes are UTF-8 bytes and Node.js gzip bytes.`,
    packedBytes: archive.size,
    unpackedBytes: archive.unpackedSize,
    variants: measurements,
  }
  const json = serializeBundleReport(report)
  const svg = renderBundleSizeSvg(report)
  const directory = resolve(reportDirectory)
  const jsonPath = join(directory, 'bundle-report.json')
  const svgPath = join(directory, 'bundle-size.svg')
  mkdirSync(directory, { recursive: true })
  writeFileSync(jsonPath, json, 'utf8')
  writeFileSync(svgPath, svg, 'utf8')
  process.stdout.write(
    `\nBundle report: ${jsonPath}\nBundle chart: ${svgPath}\n`,
  )
}

function readSourceCommit() {
  const git = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], {
    cwd: repository,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  })
  const commit = git.stdout?.trim()
  return git.status === 0 && /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u.test(commit)
    ? commit
    : null
}

function installPackedPackage() {
  const pack = JSON.parse(
    execFileSync(
      process.execPath,
      [
        npmCli,
        'pack',
        '--json',
        '--ignore-scripts',
        '--pack-destination',
        consumer,
      ],
      { cwd: repository, encoding: 'utf8' },
    ),
  )
  const archive = Array.isArray(pack) ? pack[0] : pack[packageName]
  assert.equal(archive?.name, packageName)
  writeFileSync(
    join(consumer, 'package.json'),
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
    { cwd: consumer, stdio: 'inherit' },
  )
  return archive
}
