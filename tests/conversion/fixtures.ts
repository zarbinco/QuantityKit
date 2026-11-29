import { multiplyExact } from '../../src/numeric/arithmetic.js'
import type { NumericInput } from '../../src/numeric/types.js'
import { createUnitRegistry } from '../../src/registry/registry.js'
import type {
  ConversionContext,
  ContextValue,
  UnitDefinition,
  UnitRegistry,
} from '../../src/registry/types.js'

function multiplicative(
  id: string,
  quantityKind: string,
  factor: NumericInput,
  options: Partial<
    Pick<UnitDefinition, 'group' | 'domain' | 'exactness' | 'provenance'>
  > = {},
): UnitDefinition {
  return {
    id,
    group: quantityKind,
    quantityKind,
    model: { type: 'multiplicative', factor },
    exactness: 'exact',
    ...options,
  }
}

export function createConversionFixture(
  tomanFactor: NumericInput = 10,
): UnitRegistry {
  return createUnitRegistry({
    quantityKinds: [
      { id: 'mass', dimension: { mass: 1 } },
      { id: 'length', dimension: { length: 1 } },
      { id: 'area', dimension: { length: 2 } },
      { id: 'volume', dimension: { length: 3 } },
      { id: 'density', dimension: { mass: 1, length: -3 } },
      { id: 'duration', dimension: { time: 1 } },
      { id: 'information', dimension: {} },
      { id: 'temperature', dimension: { temperature: 1 } },
      { id: 'temperature-difference', dimension: { temperature: 1 } },
      { id: 'fuel-efficiency', dimension: { length: -2 } },
      { id: 'fuel-consumption', dimension: { length: 2 } },
      { id: 'energy', dimension: { mass: 1, length: 2, time: -2 } },
      { id: 'torque', dimension: { mass: 1, length: 2, time: -2 } },
      { id: 'frequency', dimension: { time: -1 } },
      { id: 'decay-rate', dimension: { time: -1 } },
      { id: 'count', dimension: {} },
      { id: 'angle', dimension: {} },
      { id: 'currency', dimension: {} },
    ],
    groups: [
      {
        id: 'mass',
        quantityKind: 'mass',
        referenceUnit: 'mass.gram',
        coherentFactor: '0.001',
      },
      {
        id: 'length',
        quantityKind: 'length',
        referenceUnit: 'length.meter',
        coherentFactor: 1,
      },
      { id: 'area', quantityKind: 'area', referenceUnit: 'area.square-meter' },
      {
        id: 'volume',
        quantityKind: 'volume',
        referenceUnit: 'volume.milliliter',
        coherentFactor: '0.000001',
      },
      {
        id: 'density',
        quantityKind: 'density',
        referenceUnit: 'density.gram-per-milliliter',
        coherentFactor: 1000,
      },
      {
        id: 'duration',
        quantityKind: 'duration',
        referenceUnit: 'duration.second',
      },
      {
        id: 'information',
        quantityKind: 'information',
        referenceUnit: 'information.bit',
      },
      {
        id: 'temperature',
        quantityKind: 'temperature',
        referenceUnit: 'temperature.kelvin',
        domain: { minimum: 0 },
      },
      {
        id: 'temperature-difference',
        quantityKind: 'temperature-difference',
        referenceUnit: 'temperature-difference.kelvin',
      },
      {
        id: 'fuel-efficiency',
        quantityKind: 'fuel-efficiency',
        referenceUnit: 'fuel.kilometer-per-liter',
      },
      {
        id: 'fuel-consumption',
        quantityKind: 'fuel-consumption',
        referenceUnit: 'fuel.liter-per-hundred-kilometers',
      },
      { id: 'energy', quantityKind: 'energy', referenceUnit: 'energy.joule' },
      {
        id: 'torque',
        quantityKind: 'torque',
        referenceUnit: 'torque.newton-meter',
      },
      {
        id: 'frequency',
        quantityKind: 'frequency',
        referenceUnit: 'frequency.hertz',
      },
      {
        id: 'decay-rate',
        quantityKind: 'decay-rate',
        referenceUnit: 'decay-rate.becquerel',
      },
      { id: 'count', quantityKind: 'count', referenceUnit: 'count.piece' },
      { id: 'cartons', quantityKind: 'count', referenceUnit: 'count.carton' },
      {
        id: 'sample-cartons',
        quantityKind: 'count',
        referenceUnit: 'count.sample-carton',
      },
      { id: 'score', quantityKind: 'count', referenceUnit: 'count.score' },
      { id: 'angle', quantityKind: 'angle', referenceUnit: 'angle.radian' },
      {
        id: 'usd',
        quantityKind: 'currency',
        referenceUnit: 'currency.us-dollar',
      },
      { id: 'eur', quantityKind: 'currency', referenceUnit: 'currency.euro' },
      {
        id: 'iranian-profile',
        quantityKind: 'currency',
        referenceUnit: 'currency.rial',
        provenance: { source: 'Application fixture', version: '1' },
      },
    ],
    units: [
      multiplicative('mass.gram', 'mass', 1),
      multiplicative('mass.kilogram', 'mass', 1000),
      multiplicative('mass.milligram', 'mass', '0.001'),
      multiplicative('mass.tonne', 'mass', 1_000_000),
      multiplicative('mass.measured-sample', 'mass', '1.02', {
        exactness: 'approximate',
        provenance: { source: 'Calibration fixture' },
      }),
      multiplicative('length.meter', 'length', 1),
      multiplicative('length.centimeter', 'length', '0.01'),
      multiplicative('length.kilometer', 'length', 1000),
      // International length factors from NIST Handbook 133, Appendix E.
      multiplicative('length.inch', 'length', '0.0254'),
      multiplicative('length.foot', 'length', '0.3048'),
      multiplicative('length.mile', 'length', '1609.344'),
      multiplicative('area.square-meter', 'area', 1),
      multiplicative('volume.milliliter', 'volume', 1),
      multiplicative('volume.liter', 'volume', 1000),
      multiplicative('density.gram-per-milliliter', 'density', 1),
      multiplicative('density.kilogram-per-cubic-meter', 'density', '0.001'),
      multiplicative('density.calibrated', 'density', '0.001', {
        exactness: 'approximate',
      }),
      multiplicative('duration.second', 'duration', 1),
      multiplicative('duration.minute', 'duration', 60),
      multiplicative('duration.hour', 'duration', 3600),
      multiplicative('information.bit', 'information', 1),
      multiplicative('information.byte', 'information', 8),
      multiplicative('information.kilobyte', 'information', 8000),
      multiplicative('information.kibibyte', 'information', 8192),
      multiplicative('temperature.kelvin', 'temperature', 1),
      multiplicative('temperature.lab-kelvin', 'temperature', 1, {
        domain: { maximum: 320 },
      }),
      {
        id: 'temperature.celsius',
        quantityKind: 'temperature',
        group: 'temperature',
        model: { type: 'affine', scale: 1, offset: '273.15' },
        exactness: 'exact',
      },
      {
        id: 'temperature.fahrenheit',
        quantityKind: 'temperature',
        group: 'temperature',
        model: { type: 'affine', scale: '5/9', offset: '45967/180' },
        exactness: 'exact',
      },
      multiplicative(
        'temperature-difference.celsius',
        'temperature-difference',
        1,
      ),
      multiplicative(
        'temperature-difference.kelvin',
        'temperature-difference',
        1,
      ),
      multiplicative(
        'temperature-difference.fahrenheit',
        'temperature-difference',
        '5/9',
      ),
      multiplicative('fuel.kilometer-per-liter', 'fuel-efficiency', 1),
      multiplicative(
        'fuel.liter-per-hundred-kilometers',
        'fuel-consumption',
        1,
      ),
      multiplicative('energy.joule', 'energy', 1),
      multiplicative('torque.newton-meter', 'torque', 1),
      multiplicative('frequency.hertz', 'frequency', 1),
      multiplicative('decay-rate.becquerel', 'decay-rate', 1),
      multiplicative('angle.radian', 'angle', 1),
      multiplicative('count.piece', 'count', 1),
      multiplicative('count.carton', 'count', 1, { group: 'cartons' }),
      multiplicative('count.sample-carton', 'count', 1, {
        group: 'sample-cartons',
      }),
      multiplicative('count.score', 'count', 1, { group: 'score' }),
      multiplicative('currency.us-dollar', 'currency', 1, { group: 'usd' }),
      multiplicative('currency.us-cent', 'currency', '0.01', { group: 'usd' }),
      multiplicative('currency.euro', 'currency', 1, { group: 'eur' }),
      multiplicative('currency.euro-cent', 'currency', '0.01', {
        group: 'eur',
      }),
      multiplicative('currency.rial', 'currency', 1, {
        group: 'iranian-profile',
      }),
      multiplicative('currency.toman', 'currency', tomanFactor, {
        group: 'iranian-profile',
      }),
    ],
    relationships: [
      {
        id: 'fuel-inversion',
        type: 'reciprocal',
        sourceGroup: 'fuel-efficiency',
        targetGroup: 'fuel-consumption',
        factor: 100,
        reversible: true,
        exactness: 'exact',
        sourceDomain: { minimum: '0' },
        targetDomain: { minimum: '0' },
      },
      {
        id: 'density',
        type: 'contextual',
        sourceGroup: 'mass',
        targetGroup: 'volume',
        operation: 'divide',
        parameter: {
          name: 'density',
          unit: 'density.gram-per-milliliter',
          positive: true,
        },
        reversible: true,
        exactness: 'exact',
      },
      {
        id: 'carton-size',
        type: 'contextual',
        sourceGroup: 'cartons',
        targetGroup: 'count',
        operation: 'multiply',
        parameter: { name: 'pieces-per-carton', positive: true },
        reversible: true,
        exactness: 'exact',
      },
      {
        id: 'usd-to-eur',
        type: 'contextual',
        sourceGroup: 'usd',
        targetGroup: 'eur',
        operation: 'multiply',
        parameter: { name: 'rate', positive: true },
        reversible: true,
        exactness: 'exact',
      },
      {
        id: 'square-score',
        type: 'nonlinear',
        sourceGroup: 'count',
        targetGroup: 'score',
        sourceDomain: { minimum: 0, maximum: 10 },
        targetDomain: { minimum: 0, maximum: 100 },
        exactness: 'exact',
        forward: ({ value }) => multiplyExact(value, value),
        reverse: ({ value }) => {
          const squares = [
            '0',
            '1',
            '4',
            '9',
            '16',
            '25',
            '36',
            '49',
            '64',
            '81',
            '100',
          ]
          const root =
            value.denominator === '1' ? squares.indexOf(value.numerator) : -1
          if (root < 0)
            throw new RangeError('The test score is not an integer square.')
          return root
        },
      },
    ],
    aliases: [
      [25, 'mass.kilogram'],
      ['G01', 'mass.gram'],
      ['DENSITY', 'density.kilogram-per-cubic-meter'],
    ],
  })
}

export function context(
  relationship: string,
  ...parameters: ContextValue[]
): ConversionContext {
  return { relationship, parameters }
}
