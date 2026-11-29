import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL, URL } from 'node:url'
import { gzipSync } from 'node:zlib'

const packageName = '@zarbinco/quantity-kit'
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
    name: 'A. normalizeDigits',
    code: reexport(['normalizeDigits']),
    required: [],
    excluded: excludesUnless(),
  },
  {
    name: 'B. addExact',
    code: reexport(['addExact']),
    required: [],
    excluded: excludesUnless(),
  },
  {
    name: 'C. spellNumber',
    code: reexport(['spellNumber']),
    required: ['spelling'],
    excluded: excludesUnless('spelling'),
  },
  {
    name: 'D. Registry and conversion',
    code: reexport(['createUnitRegistry', 'convert']),
    required: ['registry', 'conversion'],
    excluded: excludesUnless('registry', 'conversion'),
  },
  {
    name: 'E. Mass catalog',
    code: reexport(['massCatalog'], '/catalog/mass'),
    required: ['mass', 'massDefinitions'],
    excluded: excludesUnless('mass', 'massDefinitions'),
  },
  {
    name: 'F. Currency metadata',
    code: reexport(
      ['currencyMetadata', 'getCurrencyMetadata'],
      '/catalog/currency-metadata',
    ),
    required: ['currencyMetadata'],
    excluded: excludesUnless('currencyMetadata'),
  },
  {
    name: 'G. Selected ordinary currencies',
    code: `import { createCurrencyCatalog } from '${packageName}/catalog/currency'\nexport const selected = createCurrencyCatalog(['USD', 'EUR', 'JPY'])\n`,
    required: selectedCurrencyFeatures,
    excluded: excludesUnless(...selectedCurrencyFeatures),
  },
  {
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

try {
  const archive = installPackedPackage()
  process.stdout.write(
    `Rolldown ${bundlerVersion}, Node ${process.version}, browser ES2020 ESM without sourcemaps\n` +
      `Tarball ${archive.size} packed / ${archive.unpackedSize} unpacked bytes, SHA-1 ${archive.shasum}\n\n` +
      'Entry\tRaw bytes\tRaw gzip bytes\tMinified bytes\tMinified gzip bytes\n',
  )

  for (const [index, variant] of variants.entries()) {
    const entry = join(consumer, `selection-${index}.mjs`)
    writeFileSync(entry, variant.code)
    const bundle = await rolldown({
      input: entry,
      platform: 'browser',
      transform: { target: 'es2020' },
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
