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
  mass: /mass\.metric-carat/u,
  length: /length\.fathom/u,
  volume: /volume\.imperial-fluid-ounce/u,
  pressure: /pressure\.standard-atmosphere/u,
  currencyMetadata: /precious-metal/u,
  currencyDefinitions: /three-letter uppercase ISO 4217 code/u,
  names: /MISSING_UNIT_LOCALIZATION/u,
  persianNames: /سانتی‌متر/u,
}

function reexport(names, path = '') {
  return `export { ${names.join(', ')} } from '${packageName}${path}'\n`
}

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
    required: ['mass'],
    excluded: excludesUnless('mass'),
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
    required: ['currencyMetadata', 'currencyDefinitions'],
    excluded: excludesUnless('currencyMetadata', 'currencyDefinitions'),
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
      'currencyMetadata',
      'currencyDefinitions',
    ],
  },
  {
    name: 'I. Mass, length, and volume catalogs',
    code:
      reexport(['massCatalog'], '/catalog/mass') +
      reexport(['lengthCatalog'], '/catalog/length') +
      reexport(['volumeCatalog'], '/catalog/volume'),
    required: ['mass', 'length', 'volume'],
    excluded: excludesUnless('mass', 'length', 'volume'),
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
    ],
    excluded: ['spelling', 'conversion', 'names', 'persianNames'],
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
