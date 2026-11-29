import { describe, expect, it } from 'vitest'
import { accelerationCatalog } from '../src/catalog/acceleration.js'
import { areaCatalog } from '../src/catalog/area.js'
import { createCatalogRegistry } from '../src/catalog/create-catalog-registry.js'
import { densityBridgeCatalog, densityCatalog } from '../src/catalog/density.js'
import { durationCatalog } from '../src/catalog/duration.js'
import { fuelCatalog } from '../src/catalog/fuel.js'
import { lengthCatalog } from '../src/catalog/length.js'
import { massCatalog } from '../src/catalog/mass.js'
import { physicalUnitNames } from '../src/catalog/names/physical.js'
import { speedCatalog } from '../src/catalog/speed.js'
import { temperatureCatalog } from '../src/catalog/temperature.js'
import { volumeCatalog } from '../src/catalog/volume.js'
import {
  convert,
  createCompoundUnit,
  createPrefixedUnit,
  parseNumber,
  SI_PREFIXES,
} from '../src/index.js'
import type { ConversionContext } from '../src/registry/types.js'

const physicalCatalogs = [
  massCatalog,
  lengthCatalog,
  areaCatalog,
  volumeCatalog,
  durationCatalog,
  temperatureCatalog,
  speedCatalog,
  accelerationCatalog,
  densityCatalog,
  fuelCatalog,
]
const registry = createCatalogRegistry({ catalogs: physicalCatalogs })

describe('exact physical reference anchors', () => {
  it.each([
    ['1', 'mass.gram', 'mass.kilogram', '0.001'],
    ['1', 'mass.tonne', 'mass.kilogram', '1000'],
    ['1', 'mass.pound', 'mass.gram', '453.59237'],
    ['1', 'mass.avoirdupois-ounce', 'mass.pound', '1/16'],
    ['1', 'mass.us-short-ton', 'mass.pound', '2000'],
    ['1', 'mass.imperial-long-ton', 'mass.pound', '2240'],
    ['1', 'mass.us-short-hundredweight', 'mass.pound', '100'],
    ['1', 'mass.imperial-long-hundredweight', 'mass.pound', '112'],
    ['1', 'mass.stone', 'mass.pound', '14'],
    ['1', 'mass.metric-carat', 'mass.gram', '0.2'],
    ['1', 'mass.grain', 'mass.milligram', '64.79891'],
    ['1', 'mass.troy-ounce', 'mass.grain', '480'],
    ['1', 'mass.troy-pound', 'mass.troy-ounce', '12'],
    ['1', 'length.inch', 'length.meter', '0.0254'],
    ['1', 'length.foot', 'length.meter', '0.3048'],
    ['1', 'length.yard', 'length.meter', '0.9144'],
    ['1', 'length.mile', 'length.meter', '1609.344'],
    ['1', 'length.nautical-mile', 'length.meter', '1852'],
    ['1', 'length.fathom', 'length.meter', '1.8288'],
    ['1', 'length.astronomical-unit', 'length.meter', '149597870700'],
    ['1', 'area.square-meter', 'area.square-centimeter', '10000'],
    ['1', 'area.square-kilometer', 'area.square-meter', '1000000'],
    ['1', 'area.square-foot', 'area.square-meter', '0.09290304'],
    ['1', 'area.hectare', 'area.square-meter', '10000'],
    ['1', 'area.are', 'area.square-meter', '100'],
    ['1', 'area.acre', 'area.square-meter', '4046.8564224'],
    ['1', 'volume.liter', 'volume.cubic-meter', '0.001'],
    ['1', 'volume.cubic-meter', 'volume.liter', '1000'],
    ['1', 'volume.milliliter', 'volume.cubic-centimeter', '1'],
    ['1', 'volume.cubic-meter', 'volume.cubic-centimeter', '1000000'],
    ['1', 'volume.us-liquid-gallon', 'volume.liter', '3.785411784'],
    ['1', 'volume.imperial-gallon', 'volume.liter', '4.54609'],
    ['1', 'volume.petroleum-barrel', 'volume.us-liquid-gallon', '42'],
    ['1', 'volume.us-customary-cup', 'volume.us-fluid-ounce', '8'],
    ['1', 'volume.metric-cup', 'volume.milliliter', '250'],
    ['1', 'volume.us-tablespoon', 'volume.us-teaspoon', '3'],
    ['1', 'volume.imperial-gallon', 'volume.imperial-fluid-ounce', '160'],
    ['1', 'duration.minute', 'duration.second', '60'],
    ['1', 'duration.hour', 'duration.second', '3600'],
    ['1', 'duration.day', 'duration.second', '86400'],
    ['1', 'duration.week', 'duration.second', '604800'],
    ['0', 'temperature.celsius', 'temperature.kelvin', '273.15'],
    ['32', 'temperature.fahrenheit', 'temperature.celsius', '0'],
    ['100', 'temperature.celsius', 'temperature.fahrenheit', '212'],
    ['-40', 'temperature.celsius', 'temperature.fahrenheit', '-40'],
    ['0', 'temperature.kelvin', 'temperature.celsius', '-273.15'],
    ['0', 'temperature.kelvin', 'temperature.rankine', '0'],
    ['1', 'temperature.rankine', 'temperature.kelvin', '5/9'],
    [
      '10',
      'temperature-difference.celsius',
      'temperature-difference.fahrenheit',
      '18',
    ],
    [
      '10',
      'temperature-difference.celsius',
      'temperature-difference.kelvin',
      '10',
    ],
    [
      '-18',
      'temperature-difference.fahrenheit',
      'temperature-difference.kelvin',
      '-10',
    ],
    ['36', 'speed.kilometer-per-hour', 'speed.meter-per-second', '10'],
    ['1', 'speed.mile-per-hour', 'speed.meter-per-second', '0.44704'],
    ['1', 'speed.knot', 'speed.meter-per-second', '1852/3600'],
    [
      '1',
      'acceleration.standard-gravity',
      'acceleration.meter-per-second-squared',
      '9.80665',
    ],
    ['1', 'acceleration.gal', 'acceleration.meter-per-second-squared', '0.01'],
    [
      '1',
      'density.gram-per-cubic-centimeter',
      'density.kilogram-per-cubic-meter',
      '1000',
    ],
    [
      '1',
      'density.gram-per-milliliter',
      'density.kilogram-per-cubic-meter',
      '1000',
    ],
    ['1', 'density.gram-per-liter', 'density.kilogram-per-cubic-meter', '1'],
    [
      '1',
      'density.kilogram-per-liter',
      'density.kilogram-per-cubic-meter',
      '1000',
    ],
    [
      '1',
      'density.pound-per-us-liquid-gallon',
      'density.kilogram-per-cubic-meter',
      '453592370000/3785411784',
    ],
    [
      '1',
      'density.pound-per-imperial-gallon',
      'density.kilogram-per-cubic-meter',
      '45359237/454609',
    ],
    [
      '20',
      'fuel-efficiency.kilometer-per-liter',
      'fuel-consumption.liter-per-100-kilometers',
      '5',
    ],
    [
      '10',
      'fuel-efficiency.kilometer-per-liter',
      'fuel-consumption.liter-per-100-kilometers',
      '10',
    ],
    [
      '5',
      'fuel-consumption.liter-per-100-kilometers',
      'fuel-efficiency.kilometer-per-liter',
      '20',
    ],
    [
      '1',
      'fuel-efficiency.mile-per-us-liquid-gallon',
      'fuel-consumption.liter-per-100-kilometers',
      '378541178400/1609344000',
    ],
    [
      '1',
      'fuel-efficiency.mile-per-imperial-gallon',
      'fuel-consumption.liter-per-100-kilometers',
      '454609000/1609344',
    ],
  ])('converts %s from %s to %s', (input, from, to, expected) => {
    const result = convert(input, from, to, { registry })
    expect(result.value).toEqual(parseNumber(expected))
    expect(result.exactness).toBe('exact')
  })

  it('rejects temperatures below absolute zero and keeps differences independent', () => {
    expect(() => convert('-273.16', '°C', '°F', { registry })).toThrow(
      expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
    )
    expect(() => convert(1, '°C', 'Δ°C', { registry })).toThrow(
      expect.objectContaining({ code: 'INCOMPATIBLE_QUANTITY_KINDS' }),
    )
    expect(registry.resolveUnit({ scheme: 'ucum', code: 'Cel' }).id).toBe(
      'temperature.celsius',
    )
    expect(registry.resolveUnit('Δ°C').id).toBe(
      'temperature-difference.celsius',
    )
  })

  it('enforces the positive-input restriction of the fuel bridge', () => {
    expect(() => convert(0, 'km/L', 'L/100 km', { registry })).toThrow(
      expect.objectContaining({ code: 'DIVISION_BY_ZERO' }),
    )
    expect(() => convert(-20, 'km/L', 'L/100 km', { registry })).toThrow(
      expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
    )
  })
})

describe('physical catalog selection', () => {
  it('keeps qualified volume and mass definitions and their standard codes distinct', () => {
    expect(registry.resolveUnit('mg').id).toBe('mass.milligram')
    expect(registry.resolveUnit('Mg').id).toBe('mass.megagram')
    expect(registry.resolveUnit({ scheme: 'ucum', code: '[oz_av]' }).id).toBe(
      'mass.avoirdupois-ounce',
    )
    expect(registry.resolveUnit({ scheme: 'ucum', code: '[oz_tr]' }).id).toBe(
      'mass.troy-ounce',
    )
    expect(registry.resolveUnit({ scheme: 'ucum', code: '[cup_us]' }).id).toBe(
      'volume.us-customary-cup',
    )
    for (const reference of [
      'oz',
      'ton',
      'gallon',
      'cup',
      'mpg',
      'Mach',
      'month',
    ]) {
      expect(() => registry.resolveUnit(reference)).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    }
    expect(() =>
      registry.resolveUnit({ scheme: 'ucum', code: '[cup_m]' }),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_UNIT' }))
    expect(() => registry.resolveUnit({ scheme: 'ucum', code: 'AU' })).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
  })

  it('enables the mass-volume relationship only through the density bridge catalog', () => {
    expect(() => convert(1000, 'g', 'mL', { registry })).toThrow(
      expect.objectContaining({ code: 'INCOMPATIBLE_DIMENSIONS' }),
    )
    const bridgeRegistry = createCatalogRegistry({
      catalogs: [massCatalog, densityBridgeCatalog],
    })
    const options = (
      unit: string,
      value: string,
      exactness: 'exact' | 'approximate' = 'exact',
    ) => {
      const context: ConversionContext = {
        relationship: 'mass-volume-density',
        parameters: [{ name: 'density', value, unit, exactness }],
      }
      return { registry: bridgeRegistry, context }
    }
    expect(convert(1000, 'g', 'mL', options('g/mL', '1')).value).toEqual(
      parseNumber(1000),
    )
    expect(convert(1000, 'g', 'mL', options('g/mL', '0.8')).value).toEqual(
      parseNumber(1250),
    )
    expect(convert(1250, 'mL', 'g', options('kg/m³', '800')).value).toEqual(
      parseNumber(1000),
    )
    expect(
      convert(1000, 'g', 'mL', options('kg/m³', '800', 'approximate'))
        .exactness,
    ).toBe('approximate')
    expect(() =>
      convert(1000, 'g', 'mL', { registry: bridgeRegistry }),
    ).toThrow(expect.objectContaining({ code: 'MISSING_CONVERSION_CONTEXT' }))
    for (const value of ['0', '-1']) {
      expect(() => convert(1000, 'g', 'mL', options('g/mL', value))).toThrow(
        expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }),
      )
    }
  })

  it('provides immutable names and symbols for every physical unit', () => {
    expect(Object.keys(physicalUnitNames).sort()).toEqual(
      registry
        .listUnits()
        .map(({ id }) => id)
        .sort(),
    )
    for (const unit of registry.listUnits()) {
      const names = physicalUnitNames[unit.id]!
      expect(names.symbol).toBe(unit.symbol)
      expect(Object.isFrozen(names)).toBe(true)
      expect(Object.isFrozen(names.en)).toBe(true)
      expect(names.fa).not.toMatch(/[يك]/u)
    }
    expect(physicalUnitNames['length.foot']?.en).toEqual(['foot', 'feet'])
    expect(physicalUnitNames['area.square-foot']?.en).toEqual([
      'square foot',
      'square feet',
    ])
    expect(physicalUnitNames['speed.kilometer-per-hour']?.gb).toEqual([
      'kilometre per hour',
      'kilometres per hour',
    ])
    expect(physicalUnitNames['mass.milligram']?.fa).toBe('میلی‌گرم')
  })

  it('matches direct prefixes to the reusable prefix engine across the complete SI range', () => {
    const additions = SI_PREFIXES.map(({ name, symbol }) =>
      createPrefixedUnit(
        registry,
        'mass.gram',
        { system: 'si', symbol },
        { id: `mass.checked-${name}gram` },
      ),
    )
    const extended = registry.extend({ units: additions })
    const authoredExponents = [
      -30, -27, -24, -21, -18, -15, -12, -9, -6, -3, -2, -1, 1, 2, 3, 6, 9, 12,
      15, 18, 21, 24, 27, 30,
    ]
    expect(additions).toHaveLength(authoredExponents.length)
    for (const [index, definition] of additions.entries()) {
      expect(
        convert(1, definition.id, 'g', { registry: extended }).value,
      ).toEqual(parseNumber(`1e${authoredExponents[index]}`))
      const directId = definition.id.replace('checked-', '')
      if (registry.getUnit(directId) !== undefined) {
        expect(convert(1, directId, 'g', { registry }).value).toEqual(
          convert(1, definition.id, 'g', { registry: extended }).value,
        )
      }
    }
    expect(() =>
      createPrefixedUnit(
        registry,
        'mass.kilogram',
        { system: 'si', symbol: 'm' },
        { id: 'mass.millikilogram' },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_PREFIX' }))
  })

  it('constructs compounds from independently verified component powers', () => {
    const square = createCompoundUnit(registry, {
      id: 'area.test-square-kilometer',
      group: 'area',
      quantityKind: 'area',
      factors: [{ unit: 'length.kilometer', exponent: 2 }],
    })
    const cubic = createCompoundUnit(registry, {
      id: 'volume.test-cubic-centimeter',
      group: 'volume',
      quantityKind: 'volume',
      factors: [{ unit: 'length.centimeter', exponent: 3 }],
    })
    const pace = createCompoundUnit(registry, {
      id: 'speed.test-kilometer-per-hour',
      group: 'speed',
      quantityKind: 'speed',
      factors: [
        { unit: 'length.kilometer', exponent: 1 },
        { unit: 'duration.hour', exponent: -1 },
      ],
    })
    const derived = registry.extend({ units: [square, cubic, pace] })
    expect(convert(1, square.id, 'm²', { registry: derived }).value).toEqual(
      parseNumber(1000000),
    )
    expect(convert(1, cubic.id, 'm³', { registry: derived }).value).toEqual(
      parseNumber('0.000001'),
    )
    expect(convert(1, pace.id, 'm/s', { registry: derived }).value).toEqual(
      parseNumber('5/18'),
    )
  })
})

it('preserves exact round trips and transitive results across 128 seeded physical values', () => {
  let state = 0x10b4cfe7
  for (let index = 0; index < 128; index++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const input = parseNumber(`${(state % 2099) + 1}/${(state % 71) + 1}`)
    const original = convert(input, 'mpg (US)', 'L/100 km', { registry })
    expect(
      convert(original.value, 'L/100 km', 'mpg (US)', { registry }).value,
    ).toEqual(input)
    const inCentimeters = convert(input, 'yd', 'cm', { registry }).value
    const inMeters = convert(input, 'yd', 'm', { registry }).value
    expect(convert(inCentimeters, 'cm', 'm', { registry }).value).toEqual(
      inMeters,
    )
    expect(convert(inMeters, 'm', 'yd', { registry }).value).toEqual(input)
  }
})
