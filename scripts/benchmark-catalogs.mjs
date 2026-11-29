import assert from 'node:assert/strict'
import { cpus, release } from 'node:os'
import { performance } from 'node:perf_hooks'
import process from 'node:process'
import { convert, createPrefixedUnit } from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { currencyCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { getCurrencyMetadata } from '@zarbinco/quantity-kit/catalog/currency-metadata'
import { lengthCatalog } from '@zarbinco/quantity-kit/catalog/length'
import { getUnitName } from '@zarbinco/quantity-kit/catalog/localization'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import { volumeCatalog } from '@zarbinco/quantity-kit/catalog/volume'

const massOptions = { catalogs: [massCatalog] }
const selectedOptions = {
  catalogs: [massCatalog, lengthCatalog, volumeCatalog],
}
const currencyOptions = { catalogs: [currencyCatalog] }
const mass = createCatalogRegistry(massOptions)
const selected = createCatalogRegistry(selectedOptions)
const currencies = createCatalogRegistry(currencyOptions)
const registry = createStandardRegistry()
const prefix = createPrefixedUnit(
  registry,
  'mass.gram',
  { system: 'si', symbol: 'q' },
  { id: 'mass.quectogram' },
)
const prefixedRegistry = registry.extend({ units: [prefix] })
const extension = { aliases: [[101, 'mass.kilogram']] }
const major = () => convert('12.345', 'USD', 'currency.usd-cent', { registry })
const length = () => convert('16', 'ft', 'm', { registry })
const fahrenheit = () =>
  convert(32, 'temperature.fahrenheit', 'temperature.celsius', { registry })
const fuel = () => convert(20, 'km/L', 'L/100 km', { registry })
const fixtures = ['1/7', '2.5', '12500.01', '-250', '3/8', '0']

assert.equal(major().value.numerator, '2469')
assert.equal(length().value.numerator, '3048')
assert.equal(fahrenheit().value.numerator, '0')
assert.equal(fuel().value.numerator, '5')
assert.equal(
  getUnitName('length.meter', { locale: 'en-GB', value: '1.0' }),
  'metres',
)

const workloads = [
  ['Build mass registry', 600, () => createCatalogRegistry(massOptions)],
  [
    'Build mass + length + volume registry',
    250,
    () => createCatalogRegistry(selectedOptions),
  ],
  ['Build complete standard registry', 50, () => createStandardRegistry()],
  [
    'Build ordinary currency registry',
    100,
    () => createCatalogRegistry(currencyOptions),
  ],
  ['Resolve canonical ID', 20000, () => registry.resolveUnit('mass.kilogram')],
  ['Resolve symbol alias', 20000, () => registry.resolveUnit('kg')],
  [
    'Resolve UCUM code',
    20000,
    () => registry.resolveUnit({ scheme: 'ucum', code: '[mi_i]' }),
  ],
  ['Mass conversion', 4000, () => convert('1500', 'g', 'kg', { registry })],
  ['Length conversion', 4000, length],
  ['Currency major to named minor', 4000, major],
  [
    'Derived quectogram conversion',
    4000,
    () => convert('3/7', prefix.id, 'g', { registry: prefixedRegistry }),
  ],
  ['Affine temperature conversion', 4000, fahrenheit],
  ['Reciprocal fuel conversion', 4000, fuel],
  [
    'Localized name and plural lookup',
    10000,
    () => getUnitName('length.meter', { locale: 'en-GB', value: '1.0' }),
  ],
  [
    'On-demand prefixed name and plural lookup',
    10000,
    () => getUnitName('length.quettameter', { locale: 'en-GB', value: '1.0' }),
  ],
  ['Currency metadata lookup', 20000, () => getCurrencyMetadata('USD')],
  ['Extend standard registry with alias', 50, () => registry.extend(extension)],
  [
    'Repeated initialized conversions',
    8000,
    (index) =>
      convert(fixtures[index % fixtures.length], 'g', 'kg', { registry }),
  ],
]

const rounds = 5
const results = []
for (const [name, iterations, run] of workloads) {
  const warmup = Math.max(10, Math.floor(iterations / 5))
  for (let index = 0; index < warmup; index++) run(index)
  const timings = []
  let lastResult
  for (let round = 0; round < rounds; round++) {
    const start = performance.now()
    for (let index = 0; index < iterations; index++) lastResult = run(index)
    timings.push(((performance.now() - start) * 1000) / iterations)
  }
  assert.notEqual(lastResult, undefined)
  timings.sort((first, second) => first - second)
  results.push({
    workload: name,
    warmup,
    iterationsPerRound: iterations,
    medianUs: Number(timings[2].toFixed(3)),
    minUs: Number(timings[0].toFixed(3)),
    maxUs: Number(timings.at(-1).toFixed(3)),
  })
}

process.stdout.write(
  JSON.stringify(
    {
      runtime: `Node ${process.version}, V8 ${process.versions.v8}`,
      system: `${process.platform} ${release()} ${process.arch}`,
      cpu: cpus()[0]?.model,
      logicalCpus: cpus().length,
      sizes: {
        mass: mass.listUnits().length,
        selected: selected.listUnits().length,
        currency: currencies.listUnits().length,
        standard: registry.listUnits().length,
      },
      rounds,
      method:
        'Wall-clock microseconds per operation, measured with performance.now after warm-up. Includes allocations and GC. Durations reflect this machine and run order.',
      results,
    },
    null,
    2,
  ) + '\n',
)
