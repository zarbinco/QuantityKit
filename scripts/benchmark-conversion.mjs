import assert from 'node:assert/strict'
import { cpus, release } from 'node:os'
import { performance } from 'node:perf_hooks'
import process from 'node:process'
import {
  convert,
  createCompoundUnit,
  createPrefixedUnit,
  createQuantityKit,
  createUnitRegistry,
  QuantityKitConversionError,
} from '@zarbinco/quantity-kit'

function multiplicative(id, quantityKind, group, factor = '1', options = {}) {
  return {
    id,
    quantityKind,
    group,
    model: { type: 'multiplicative', factor },
    exactness: 'exact',
    ...options,
  }
}

function syntheticMass(count) {
  return createUnitRegistry({
    quantityKinds: [{ id: 'mass', dimension: { mass: 1 } }],
    groups: [
      {
        id: 'mass',
        quantityKind: 'mass',
        referenceUnit: 'mass.kilogram',
        coherentFactor: '1',
      },
    ],
    units: [
      multiplicative('mass.kilogram', 'mass', 'mass'),
      multiplicative('mass.gram', 'mass', 'mass', '0.001', {
        prefixes: ['si'],
        symbol: 'g',
      }),
      ...Array.from({ length: count - 2 }, (_, index) =>
        multiplicative(
          'mass.fixture-' + index,
          'mass',
          'mass',
          String(index + 1) + '/97',
        ),
      ),
    ],
    aliases: [
      [25, 'mass.kilogram'],
      ['G01', 'mass.gram'],
    ],
  })
}

const registry = syntheticMass(1000).extend({
  quantityKinds: [
    { id: 'length', dimension: { length: 1 } },
    { id: 'area', dimension: { length: 2 } },
    { id: 'temperature', dimension: { temperature: 1 } },
    { id: 'fuel-efficiency', dimension: { length: -2 } },
    { id: 'fuel-consumption', dimension: { length: 2 } },
    { id: 'count', dimension: {} },
  ],
  groups: [
    {
      id: 'length',
      quantityKind: 'length',
      referenceUnit: 'length.meter',
      coherentFactor: '1',
    },
    {
      id: 'area',
      quantityKind: 'area',
      referenceUnit: 'area.square-meter',
      coherentFactor: '1',
    },
    {
      id: 'temperature',
      quantityKind: 'temperature',
      referenceUnit: 'temperature.kelvin',
      domain: { minimum: '0' },
    },
    {
      id: 'efficiency',
      quantityKind: 'fuel-efficiency',
      referenceUnit: 'fuel.kilometer-per-liter',
    },
    {
      id: 'consumption',
      quantityKind: 'fuel-consumption',
      referenceUnit: 'fuel.liter-per-hundred-kilometers',
    },
    { id: 'carton', quantityKind: 'count', referenceUnit: 'pack.carton' },
    { id: 'piece', quantityKind: 'count', referenceUnit: 'pack.piece' },
  ],
  units: [
    multiplicative('length.meter', 'length', 'length'),
    multiplicative('length.centimeter', 'length', 'length', '0.01'),
    multiplicative('area.square-meter', 'area', 'area'),
    multiplicative('temperature.kelvin', 'temperature', 'temperature'),
    {
      id: 'temperature.celsius',
      quantityKind: 'temperature',
      group: 'temperature',
      model: { type: 'affine', scale: '1', offset: '273.15' },
      exactness: 'exact',
    },
    multiplicative('fuel.kilometer-per-liter', 'fuel-efficiency', 'efficiency'),
    multiplicative(
      'fuel.liter-per-hundred-kilometers',
      'fuel-consumption',
      'consumption',
    ),
    multiplicative('pack.carton', 'count', 'carton'),
    multiplicative('pack.piece', 'count', 'piece'),
  ],
  relationships: [
    {
      id: 'fuel',
      sourceGroup: 'efficiency',
      targetGroup: 'consumption',
      type: 'reciprocal',
      factor: '100',
      reversible: true,
      exactness: 'exact',
    },
    {
      id: 'pack-size',
      sourceGroup: 'carton',
      targetGroup: 'piece',
      type: 'contextual',
      operation: 'multiply',
      parameter: { name: 'size', positive: true },
      exactness: 'exact',
    },
  ],
})

const conversion = { registry }
const kit = createQuantityKit({
  registry,
  unitAliases: [['KM01', 'mass.kilogram']],
})
const packaging = {
  registry,
  context: {
    relationship: 'pack-size',
    parameters: [{ name: 'size', value: '24', exactness: 'exact' }],
  },
}
const prefix = { system: 'si', symbol: 'm' }
const prefixIdentity = { id: 'mass.milligram' }
const square = {
  id: 'area.square-centimeter',
  quantityKind: 'area',
  group: 'area',
  factors: [{ unit: 'length.centimeter', exponent: 2 }],
}
const large = '9'.repeat(500) + '/' + '8'.repeat(499)
const typical = ['0.1', '120.25', '1500', '-5.5', '2/3', '9007199254740993']

assert.deepEqual(kit.convert('1500', 'G01', 'KM01').value, {
  numerator: '3',
  denominator: '2',
})
assert.equal(
  convert(3, 'pack.carton', 'pack.piece', packaging).value.numerator,
  '72',
)
assert.equal(
  convert(
    20,
    'fuel.kilometer-per-liter',
    'fuel.liter-per-hundred-kilometers',
    conversion,
  ).value.numerator,
  '5',
)
assert.equal(
  createCompoundUnit(registry, square).model.factor.denominator,
  '10000',
)
assert.equal(
  createPrefixedUnit(registry, 'mass.gram', prefix, prefixIdentity).model.factor
    .denominator,
  '1000000',
)

function rejected() {
  try {
    convert(1, 'mass.gram', 'length.meter', conversion)
  } catch (error) {
    if (
      error instanceof QuantityKitConversionError &&
      error.code === 'INCOMPATIBLE_DIMENSIONS'
    )
      return error.code.length
    throw error
  }
  throw new Error('Incompatible units were accepted.')
}

const workloads = [
  [
    'Construct 100-unit registry',
    25,
    () => syntheticMass(100).listUnits().length,
  ],
  [
    'Construct 1000-unit registry',
    5,
    () => syntheticMass(1000).listUnits().length,
  ],
  [
    'Construct 5000-unit registry',
    2,
    () => syntheticMass(5000).listUnits().length,
  ],
  [
    'Resolve canonical unit',
    20000,
    () => registry.resolveUnit('mass.fixture-900').id.length,
  ],
  ['Resolve numeric alias', 20000, () => kit.resolveUnit(25).id.length],
  ['Resolve string alias', 20000, () => kit.resolveUnit('KM01').id.length],
  [
    'Convert exact gram to kilogram',
    5000,
    () =>
      convert('1500', 'mass.gram', 'mass.kilogram', conversion).value.numerator
        .length,
  ],
  [
    'Convert Celsius to Kelvin',
    5000,
    () =>
      convert('20', 'temperature.celsius', 'temperature.kelvin', conversion)
        .value.numerator.length,
  ],
  [
    'Convert reciprocal fuel economy',
    5000,
    () =>
      convert(
        20,
        'fuel.kilometer-per-liter',
        'fuel.liter-per-hundred-kilometers',
        conversion,
      ).value.numerator.length,
  ],
  [
    'Convert contextual carton size',
    5000,
    () =>
      convert(3, 'pack.carton', 'pack.piece', packaging).value.numerator.length,
  ],
  [
    'Construct square centimeter',
    3000,
    () => createCompoundUnit(registry, square).model.factor.denominator.length,
  ],
  [
    'Construct milligram',
    3000,
    () =>
      createPrefixedUnit(registry, 'mass.gram', prefix, prefixIdentity).model
        .factor.denominator.length,
  ],
  [
    'Convert large rational',
    1000,
    () =>
      convert(large, 'mass.gram', 'mass.kilogram', conversion).value.numerator
        .length,
  ],
  [
    'Convert localized Persian input',
    5000,
    () =>
      kit.convert('۱٬۵۰۰', 'G01', 25, { inputLocale: 'fa-IR' }).value.numerator
        .length,
  ],
  ['Reject incompatible dimensions', 2000, rejected],
  [
    'Convert a sequence of six typical values',
    1000,
    () =>
      typical.reduce(
        (sum, value) =>
          sum + kit.convert(value, 'G01', 25).value.numerator.length,
        0,
      ),
  ],
]

function batch(run, iterations) {
  let sum = 0
  for (let index = 0; index < iterations; index++) sum += run()
  return sum
}

const batches = 7
let checksum = 0
process.stdout.write(
  'Node ' +
    process.version +
    ', V8 ' +
    process.versions.v8 +
    ', ' +
    process.platform +
    ' ' +
    release() +
    ' ' +
    process.arch +
    '\n' +
    'CPU: ' +
    (cpus()[0]?.model ?? 'unknown') +
    '\n' +
    'Seven measured batches. Each workload warms up with one tenth of its batch size, at least once. Lookup and conversion use a 1,009-unit registry.\n' +
    'Timings include validation and result construction on one host, and vary with JIT, GC, and load.\n' +
    'Workload\tIterations per batch\tMedian µs\tMin µs\tMax µs\n',
)
for (const [name, iterations, run] of workloads) {
  checksum += batch(run, Math.max(1, Math.floor(iterations / 10)))
  const samples = []
  for (let index = 0; index < batches; index++) {
    const start = performance.now()
    checksum += batch(run, iterations)
    samples.push(((performance.now() - start) * 1000) / iterations)
  }
  samples.sort((left, right) => left - right)
  process.stdout.write(
    [
      name,
      iterations,
      samples[3].toFixed(3),
      samples[0].toFixed(3),
      samples[6].toFixed(3),
    ].join('\t') + '\n',
  )
}
process.stdout.write('Result checksum: ' + checksum + '\n')
