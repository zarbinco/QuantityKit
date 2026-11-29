import { describe, expect, it } from 'vitest'
import { angleCatalog } from '../src/catalog/angle.js'
import { additionalSiCatalog } from '../src/catalog/additional-si.js'
import { countCatalog, createPackagingCatalog } from '../src/catalog/count.js'
import { createCatalogRegistry } from '../src/catalog/create-catalog-registry.js'
import { dataTransferRateCatalog } from '../src/catalog/data-transfer-rate.js'
import { digitalStorageCatalog } from '../src/catalog/digital-storage.js'
import { energyCatalog } from '../src/catalog/energy.js'
import { forceCatalog } from '../src/catalog/force.js'
import { frequencyCatalog } from '../src/catalog/frequency.js'
import { engineeringUnitNames } from '../src/catalog/names/engineering.js'
import { powerCatalog } from '../src/catalog/power.js'
import { pressureCatalog } from '../src/catalog/pressure.js'
import { convert } from '../src/conversion/convert.js'
import { compareExact } from '../src/numeric/arithmetic.js'
import { parseNumber } from '../src/numeric/parse.js'

const registry = createCatalogRegistry({
  catalogs: [
    pressureCatalog,
    energyCatalog,
    powerCatalog,
    forceCatalog,
    digitalStorageCatalog,
    dataTransferRateCatalog,
    angleCatalog,
    frequencyCatalog,
    countCatalog,
    additionalSiCatalog,
  ],
})

describe('verified engineering and information units', () => {
  // Independent anchors from the SI Brochure, NIST SP 811, and IEC 80000-13.
  it.each([
    [1, 'bar', 'Pa', '100000'],
    [1, 'hPa', 'Pa', '100'],
    [1, 'mbar', 'Pa', '100'],
    [1, 'atm', 'Pa', '101325'],
    [1, 'at', 'Pa', '98066.5'],
    [760, 'Torr', 'atm', '1'],
    [1, 'Torr', 'Pa', '101325/760'],
    [1, 'cmH₂O', 'Pa', '98.0665'],
    [1, 'inH₂O', 'Pa', '249.08891'],
    [1, 'Wh', 'J', '3600'],
    [1, 'kWh', 'J', '3600000'],
    [1, 'MWh', 'J', '3600000000'],
    [1, 'cal_th', 'J', '4.184'],
    [1, 'kcal_th', 'J', '4184'],
    [1, 'cal_IT', 'J', '4.1868'],
    [1, 'Btu_IT', 'J', '1055.05585262'],
    [1, 'erg', 'J', '0.0000001'],
    [1, 'eV', 'J', '1.602176634e-19'],
    [1, 'ft·lbf', 'J', '1.3558179483314004'],
    [1, 'hp (mechanical)', 'W', '745.69987158227022'],
    [1, 'PS', 'W', '735.49875'],
    [1, 'hp (electric)', 'W', '746'],
    [1, 'dyn', 'N', '0.00001'],
    [1, 'kgf', 'N', '9.80665'],
    [1, 'lbf', 'N', '4.4482216152605'],
    [16, 'ozf', 'lbf', '1'],
    [1, 'kip', 'lbf', '1000'],
    [1, 'B', 'b', '8'],
    [1, 'kB', 'B', '1000'],
    [1, 'KiB', 'B', '1024'],
    [1, 'MB', 'B', '1000000'],
    [1, 'MiB', 'B', '1048576'],
    [1, 'QB', 'B', '1e30'],
    [1, 'QiB', 'B', '1267650600228229401496703205376'],
    [8, 'Mbps', 'MB/s', '1'],
    [1, 'MiB/s', 'B/s', '1048576'],
    [1, 'deg', 'arcmin', '60'],
    [1, 'arcmin', 'arcsec', '60'],
    [1, 'turn', '°', '360'],
    [400, 'gon', 'turn', '1'],
    [1, 'GHz', 'Hz', '1000000000'],
    [60, 'cycles/min', 'Hz', '1'],
    [1, 'pair', 'piece', '2'],
    [1, 'dozen', 'piece', '12'],
    [1, 'score', 'piece', '20'],
    [1, 'gross', 'piece', '144'],
    [1, 'great gross', 'piece', '1728'],
    [1, 'kΩ', 'Ω', '1000'],
    [1, 'μGy', 'Gy', '1e-6'],
    [1, 'GBq', 'Bq', '1e9'],
  ] as const)(
    'converts %s %s to %s without rounding',
    (input, from, to, expected) => {
      const result = convert(input, from, to, { registry })
      expect(result.value).toEqual(parseNumber(expected))
      expect(result.exactness).toBe('exact')
    },
  )

  it('keeps rounded mercury-column factors distinct from the rational definition of torr', () => {
    const mercury = convert(1, 'mmHg', 'Pa', { registry })
    const torr = convert(1, 'Torr', 'Pa', { registry })
    expect(mercury.value).toEqual(parseNumber('133.3224'))
    expect(mercury.exactness).toBe('approximate')
    expect(torr.exactness).toBe('exact')
    expect(torr.value).not.toEqual(mercury.value)
    expect(() =>
      registry.resolveUnit({ scheme: 'ucum', code: 'mm[Hg]' }),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_UNIT' }))
  })

  it('derives psi from the international inch and exact pound-force', () => {
    const pressure = convert(1, { scheme: 'ucum', code: '[psi]' }, 'Pa', {
      registry,
    })
    expect(pressure.value).toEqual({
      numerator: '8896443230521',
      denominator: '1290320000',
    })
    expect(pressure.exactness).toBe('exact')
  })

  it.each([
    ['kPa', 'pressure.kilopascal'],
    ['uPa', 'pressure.micropascal'],
    ['mbar', 'pressure.millibar'],
    ['kW.h', 'energy.kilowatt-hour'],
    ['KiBy', 'digital-storage.kibibyte'],
    ['Mbit/s', 'data-transfer-rate.megabit-per-second'],
    ['TiBy/s', 'data-transfer-rate.tebibyte-per-second'],
    ['GHz', 'frequency.gigahertz'],
    ['kOhm', 'electrical-resistance.kiloohm'],
  ])('maps the verified UCUM expression %s to %s', (code, id) => {
    expect(registry.resolveUnit({ scheme: 'ucum', code: code! }).id).toBe(id)
  })

  it.each(['QPa', 'rHz', 'EiBy', 'QiBy'])(
    'omits %s from the UCUM 2.2 mappings',
    (code) => {
      expect(() => registry.resolveUnit({ scheme: 'ucum', code })).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    },
  )

  it('marks the published rounded boiler horsepower factor as approximate', () => {
    const boiler = convert(1, 'hp (boiler)', 'W', { registry })
    expect(boiler.value).toEqual(parseNumber('9809.50'))
    expect(boiler.exactness).toBe('approximate')
    for (const ambiguous of ['hp', 'Btu', 'calorie', 'dB', 'cpm']) {
      expect(() => registry.resolveUnit(ambiguous)).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    }
  })

  it('classifies only angle conversions requiring the rational π approximation as approximate', () => {
    const angle = convert(1, 'turn', 'rad', { registry })
    expect(compareExact(angle.value, '6.28318530717958647691')).toBe(1)
    expect(compareExact(angle.value, '6.28318530717958647693')).toBe(-1)
    expect(angle.exactness).toBe('approximate')
    expect(convert(1, 'turn', 'arcsec', { registry }).exactness).toBe('exact')
  })

  it.each([
    ['J', 'torque.newton-meter'],
    ['Hz', 'Bq'],
    ['Gy', 'Sv'],
    ['rad', 'piece'],
    ['B', 'B/s'],
  ])('keeps %s and %s in separate conversion families', (from, to) => {
    expect(registry.areUnitsCompatible(from, to)).toBe(false)
    expect(() => convert(1, from, to, { registry })).toThrow()
  })

  it('provides exactly one Persian and English name record for every registered engineering unit', () => {
    expect(Object.keys(engineeringUnitNames).sort()).toEqual(
      registry
        .listUnits()
        .map(({ id }) => id)
        .sort(),
    )
    for (const { id, symbol } of registry.listUnits()) {
      const names = engineeringUnitNames[id]
      expect(names?.fa).toMatch(/[\u0600-\u06ff]/u)
      expect(names?.fa).not.toMatch(/[يك]/u)
      expect(names?.en).toEqual([expect.any(String), expect.any(String)])
      expect(names?.symbol).toBe(symbol)
    }
    expect(engineeringUnitNames['frequency.gigahertz']?.en).toEqual([
      'gigahertz',
      'gigahertz',
    ])
    expect(
      engineeringUnitNames['data-transfer-rate.kibibyte-per-second']?.en,
    ).toEqual(['kibibyte per second', 'kibibytes per second'])
    expect(
      engineeringUnitNames['pressure.millimeter-of-mercury']?.gb?.[1],
    ).toBe('millimetres of mercury')
    expect(engineeringUnitNames['inductance.henry']?.en).toEqual([
      'henry',
      'henries',
    ])
  })
})

describe('product-specific packaging', () => {
  const packageA = createPackagingCatalog({
    product: 'product-a',
    unitId: 'packaging.product-a-carton',
  })
  const packageB = createPackagingCatalog({
    product: 'product-b',
    unitId: 'packaging.product-b-carton',
  })
  const registry = createCatalogRegistry({ catalogs: [packageA, packageB] })

  function context(relationship: string, pieces: string) {
    return {
      relationship,
      parameters: [
        {
          name: 'pieces-per-package',
          value: pieces,
          exactness: 'exact' as const,
        },
      ],
    }
  }

  it('keeps independent carton sizes and preserves fractional carton conversions', () => {
    const sizingA = context('packaging-product-a', '24')
    const sizingB = context('packaging-product-b', '12')
    expect(
      convert(3, 'packaging.product-a-carton', 'piece', {
        registry,
        context: sizingA,
      }).value,
    ).toEqual(parseNumber('72'))
    expect(
      convert(3, 'packaging.product-b-carton', 'piece', {
        registry,
        context: sizingB,
      }).value,
    ).toEqual(parseNumber('36'))
    expect(
      convert(72, 'piece', 'packaging.product-a-carton', {
        registry,
        context: sizingA,
      }).value,
    ).toEqual(parseNumber('3'))
    expect(
      convert(1, 'piece', 'packaging.product-a-carton', {
        registry,
        context: sizingA,
      }).value,
    ).toEqual(parseNumber('1/24'))
    expect(() =>
      convert(1, 'packaging.product-a-carton', 'packaging.product-b-carton', {
        registry,
      }),
    ).toThrow()
  })

  it('requires context for the correct product and a positive whole number of pieces', () => {
    expect(() =>
      convert(1, 'packaging.product-a-carton', 'piece', { registry }),
    ).toThrow(expect.objectContaining({ code: 'MISSING_CONVERSION_CONTEXT' }))
    for (const supplied of [
      context('packaging-product-b', '24'),
      context('packaging-product-a', '0'),
      context('packaging-product-a', '2.5'),
    ]) {
      expect(() =>
        convert(1, 'packaging.product-a-carton', 'piece', {
          registry,
          context: supplied,
        }),
      ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
    }
  })
})
