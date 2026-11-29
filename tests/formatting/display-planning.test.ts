import { describe, expect, it } from 'vitest'
import { createStandardRegistry } from '../../src/catalog/all.js'
import {
  createQuantityFormatter,
  FORMATTING_LIMITS,
  STANDARD_DISPLAY_PREFERENCES,
  type QuantityDecomposition,
} from '../../src/formatting/index.js'
import {
  addExact,
  compareExact,
  createQuantityKit,
  multiplyExact,
  negateExact,
  parseNumber,
  roundExact,
  type ConversionDomain,
  type ExactValue,
  type NumericInput,
  type RoundingMode,
  type UnitDefinition,
} from '../../src/index.js'

const registry = createStandardRegistry()
const formatter = createQuantityFormatter({
  kit: createQuantityKit({ registry }),
})

describe('automatic display units', () => {
  it.each([
    ['1500', 'g', 'mass', 'mass.kilogram', '1.5'],
    ['1500000', 'g', 'mass', 'mass.tonne', '1.5'],
    ['1250', 'm', 'length', 'length.kilometer', '1.25'],
    ['2500', 'mL', 'volume', 'volume.liter', '2.5'],
    ['999.999', 'g', 'mass', 'mass.gram', '999.999'],
    ['1000', 'g', 'mass', 'mass.kilogram', '1'],
    ['1000.001', 'g', 'mass', 'mass.kilogram', '1.000001'],
    ['-1000.001', 'g', 'mass', 'mass.kilogram', '-1.000001'],
    ['0', 'kg', 'mass', 'mass.kilogram', '0'],
  ])(
    'selects a display unit for %s %s',
    (input, from, preference, to, expected) => {
      const result = formatter.formatQuantityDetailed(input, from, {
        mode: 'auto',
        preference,
      })
      expect(result.conversion.to).toBe(to)
      expect(result.displayed).toEqual(parseNumber(expected))
    },
  )

  it('sorts candidates by exact scale and obeys explicit threshold, bounds, and zero', () => {
    const options = { mode: 'auto', units: ['g', 't', 'mg', 'kg'] } as const
    const cases = [
      ['1999', { threshold: '2' }, 'mass.gram', '1999'],
      ['2000', { threshold: '2' }, 'mass.kilogram', '2'],
      ['0', { zeroUnit: 'mg' }, 'mass.milligram', '0'],
      ['0', { minimumUnit: 'kg' }, 'mass.kilogram', '0'],
      ['1', { minimumUnit: 'kg' }, 'mass.kilogram', '0.001'],
      ['1500000', { maximumUnit: 'kg' }, 'mass.kilogram', '1500'],
    ] as const
    for (const [input, restrictions, unit, displayed] of cases) {
      const result = formatter.formatQuantityDetailed(input, 'g', {
        ...options,
        ...restrictions,
      })
      expect(result.conversion.to).toBe(unit)
      expect(result.displayed).toEqual(parseNumber(displayed))
    }
    expect(() =>
      formatter.formatQuantity('1', 'g', {
        ...options,
        minimumUnit: 't',
        maximumUnit: 'kg',
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_DISPLAY_CHAIN' }))
    expect(() =>
      formatter.formatQuantity('0', 'g', {
        ...options,
        minimumUnit: 'kg',
        zeroUnit: 'g',
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_DISPLAY_CHAIN' }))
  })

  it.each([
    ['toward-zero', false, false],
    ['away-from-zero', true, true],
    ['floor', false, true],
    ['ceil', true, false],
    ['half-up', true, true],
    ['half-down', true, true],
    ['half-even', true, true],
  ] as const)(
    'applies %s to the signed exact conversion when testing carry',
    (roundingMode, positive, negative) => {
      for (const [input, promoted] of [
        ['999.999', positive],
        ['-999.999', negative],
      ] as const) {
        const result = formatter.formatQuantityDetailed(input, 'g', {
          mode: 'auto',
          units: ['kg', 'g'],
          decimalPlaces: 0,
          roundingMode,
        })
        expect(result.conversion.to).toBe(
          promoted ? 'mass.kilogram' : 'mass.gram',
        )
        const sign = input.startsWith('-') ? '-' : ''
        expect(result.conversion.value).toEqual(
          parseNumber(promoted ? `${sign}0.999999` : input),
        )
        expect(result.displayed).toEqual(
          parseNumber(`${sign}${promoted ? '1' : '999'}`),
        )
        expect(result.changedByRounding).toBe(true)
      }
    },
  )

  it('skips a domain-ineligible larger unit even after a rounding carry', () => {
    const extended = registry.extend({
      units: [
        {
          id: 'mass.limited-kilogram',
          group: 'mass',
          quantityKind: 'mass',
          model: { type: 'multiplicative', factor: 1 },
          exactness: 'exact',
          domain: { minimum: 1 },
        },
      ],
    })
    const local = createQuantityFormatter({ registry: extended })
    const options = {
      mode: 'auto',
      units: ['mass.limited-kilogram', 'g'],
      decimalPlaces: 0,
      roundingMode: 'half-up',
    } as const
    const result = local.formatQuantityDetailed('999.999', 'g', options)
    expect(result.conversion.to).toBe('mass.gram')
    expect(result.displayed).toEqual(parseNumber('1000'))
    expect(() =>
      local.formatQuantity('999.999', 'g', {
        ...options,
        units: ['mass.limited-kilogram'],
      }),
    ).toThrow(expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }))
  })

  it('keeps the smaller unit when the larger rounded value misses the threshold', () => {
    const result = formatter.formatQuantityDetailed('499.999', 'g', {
      mode: 'auto',
      units: ['kg', 'g'],
      threshold: '0.5',
      decimalPlaces: 0,
      roundingMode: 'half-up',
    })
    expect(result.conversion.to).toBe('mass.gram')
    expect(result.displayed).toEqual(parseNumber('500'))
  })
})

describe('mixed display chains', () => {
  it.each([
    ['g', ['g', 'kg'], 'INVALID_DISPLAY_CHAIN'],
    ['g', ['kg', 'mass.kilogram'], 'INVALID_DISPLAY_CHAIN'],
    ['L', ['L', 'volume.cubic-decimeter'], 'INVALID_DISPLAY_CHAIN'],
    ['cm', ['in', 'cm'], 'INVALID_DISPLAY_CHAIN'],
    ['g', ['kg', 'm'], 'INCOMPATIBLE_DISPLAY_UNITS'],
    ['USD', ['USD', 'EUR'], 'INCOMPATIBLE_DISPLAY_UNITS'],
    ['K', ['K', '°C'], 'INCOMPATIBLE_DISPLAY_UNITS'],
    ['deg', ['rad', 'deg'], 'INCOMPATIBLE_DISPLAY_UNITS'],
    [
      'g',
      Array.from({ length: FORMATTING_LIMITS.units + 1 }, () => 'g'),
      'FORMATTING_LIMIT_EXCEEDED',
    ],
  ] as const)('rejects an invalid chain for %s %j', (source, units, code) => {
    expect(() =>
      formatter.decomposeQuantity(1, source, { mode: 'mixed', units }),
    ).toThrow(expect.objectContaining({ code }))
  })

  it.each(Object.entries(STANDARD_DISPLAY_PREFERENCES))(
    'uses the immutable %s preference with the standard registry',
    (_name, units) => {
      expect(Object.isFrozen(STANDARD_DISPLAY_PREFERENCES)).toBe(true)
      expect(Object.isFrozen(units)).toBe(true)
      const result = formatter.decomposeQuantity(1, units[0]!, {
        mode: 'mixed',
        units,
      })
      expect(result.displayParts).toEqual([
        { unit: units[0]!, value: parseNumber(1) },
      ])
    },
  )

  it('omits zero positions by default and selects one unit for zero', () => {
    const options = { mode: 'mixed', units: ['t', 'kg', 'g', 'mg'] } as const
    const displayedUnits = (input: string, showZeroParts: boolean) =>
      formatter
        .decomposeQuantity(input, 'g', { ...options, showZeroParts })
        .displayParts.map(({ unit }) => unit)
    expect(displayedUnits('1005', false)).toEqual([
      'mass.kilogram',
      'mass.gram',
    ])
    expect(displayedUnits('1005', true)).toEqual([
      'mass.tonne',
      'mass.kilogram',
      'mass.gram',
      'mass.milligram',
    ])
    expect(displayedUnits('0', true)).toEqual(['mass.gram'])
  })

  it('retains an exact fractional remainder when the chain ends early', () => {
    const result = formatter.decomposeQuantity('3665', 's', {
      mode: 'mixed',
      units: ['h', 'min', 's'],
      minimumUnit: 'min',
    })
    expect(result.conversion.to).toBe('duration.minute')
    expect(result.displayParts).toEqual([
      { unit: 'duration.hour', value: parseNumber(1) },
      { unit: 'duration.minute', value: parseNumber('65/60') },
    ])
    expect(result.displayed).toEqual(parseNumber('3665/60'))
    expect(result.changedByRounding).toBe(false)
  })

  it('preserves no sign when signed rounding reduces the entire quantity to zero', () => {
    const result = formatter.decomposeQuantity('-0.1', 'g', {
      mode: 'mixed',
      units: ['kg', 'g'],
      decimalPlaces: 0,
      roundingMode: 'toward-zero',
      showZeroParts: true,
    })
    expect(result.displayParts).toEqual([
      { unit: 'mass.gram', value: parseNumber(0) },
    ])
    expect(result.displayed).toEqual(parseNumber(0))
    expect(result.sign).toBe(0)
    expect(result.changedByRounding).toBe(true)
  })
})

describe('mixed display unit domains', () => {
  const limited = 'mass.limited-kilogram'
  const capped = 'mass.capped-kilogram'
  const negative = 'mass.negative-kilogram'
  const nonzeroGram = 'mass.nonzero-gram'
  const cappedGram = 'mass.capped-gram'
  const local = createQuantityFormatter({
    registry: registry.extend({
      units: [
        boundedMassUnit(limited, 1, 'Lkg', { minimum: 2 }),
        boundedMassUnit(capped, 1, 'Ckg', { maximum: 2 }),
        boundedMassUnit(negative, 1, 'Nkg', { minimum: -2, maximum: -1 }),
        boundedMassUnit(nonzeroGram, '0.001', 'Ng', { minimum: 1 }),
        boundedMassUnit(cappedGram, '0.001', 'Cg', { maximum: '499.8' }),
      ],
    }),
  })
  const symbols = { mode: 'mixed', unitDisplay: 'symbol' } as const
  const limitedOptions = { ...symbols, units: [limited, 'g'] }
  const outside = expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' })

  it.each([
    ['1500', limited],
    ['3500', capped],
  ])(
    'rejects a component outside its local bounds for %s grams in %s',
    (input, unit) => {
      const options = { ...symbols, units: [unit, 'g'] }
      expect(() => local.formatQuantity(input, 'g', options)).toThrow(outside)
      expect(local.inspectQuantity(input, 'g', options)).toMatchObject({
        status: 'invalid',
        code: 'OUTSIDE_CONVERSION_DOMAIN',
        message: expect.stringContaining(unit),
      })
    },
  )

  it.each([
    [limited, '2 Lkg and 500 g'],
    [capped, '2 Ckg and 500 g'],
  ])('accepts a component on the inclusive bound of %s', (unit, text) => {
    const result = local.formatQuantityDetailed('2500', 'g', {
      ...symbols,
      units: [unit, 'g'],
    })
    expect(result.text).toBe(text)
    expect(result.displayed).toEqual(parseNumber('2500'))
  })

  it('validates the signed contribution while retaining unsigned part values', () => {
    const options = { ...symbols, units: [negative, 'g'] }
    const result = local.formatQuantityDetailed('-1500', 'g', options)
    expect(result.text).toBe('-1 Nkg and 500 g')
    expect(result.sign).toBe(-1)
    expect(result.displayParts.map(({ value }) => value)).toEqual([
      parseNumber(1),
      parseNumber(500),
    ])
    expect(() => local.decomposeQuantity('-3500', 'g', options)).toThrow(
      outside,
    )
    expect(() => local.decomposeQuantity('1500', 'g', options)).toThrow(outside)
  })

  it.each(['0', '-0.4'])(
    'validates a selected zero unit for %s grams',
    (input) => {
      expect(() =>
        local.formatQuantity(input, 'g', {
          ...limitedOptions,
          zeroUnit: limited,
          decimalPlaces: 0,
          roundingMode: 'half-up',
        }),
      ).toThrow(outside)
    },
  )

  it('validates zeros that are emitted at either end of the selected chain', () => {
    expect(local.formatQuantity('500', 'g', limitedOptions)).toBe('500 g')
    expect(() =>
      local.formatQuantity('500', 'g', {
        ...limitedOptions,
        showZeroParts: true,
      }),
    ).toThrow(outside)

    const finalOptions = { ...symbols, units: ['kg', nonzeroGram] }
    expect(local.formatQuantity('2000', 'g', finalOptions)).toBe('2 kg')
    expect(() =>
      local.formatQuantity('2000', 'g', {
        ...finalOptions,
        showZeroParts: true,
      }),
    ).toThrow(outside)
  })

  it('validates the normalized components after explicit rounding carries', () => {
    expect(() =>
      local.decomposeQuantity('1999.6', 'g', limitedOptions),
    ).toThrow(outside)
    const result = local.formatQuantityDetailed('1999.6', 'g', {
      ...limitedOptions,
      decimalPlaces: 0,
      roundingMode: 'half-up',
    })
    expect(result.text).toBe('2 Lkg')
    expect(result.conversion.value).toEqual(parseNumber('1999.6'))
    expect(result.displayed).toEqual(parseNumber('2000'))
    expect(result.changedByRounding).toBe(true)
  })

  it('retains exact source and destination validation before rounding', () => {
    expect(() =>
      local.decomposeQuantity('1.9996', limited, {
        ...limitedOptions,
        decimalPlaces: 0,
        roundingMode: 'half-up',
      }),
    ).toThrow(outside)
    expect(() =>
      local.decomposeQuantity('499.9', 'g', {
        ...symbols,
        units: [cappedGram],
        decimalPlaces: 0,
        roundingMode: 'toward-zero',
      }),
    ).toThrow(outside)
  })

  it('checks the rounded smallest component after a valid exact conversion', () => {
    const options = { ...symbols, units: [cappedGram] }
    expect(local.formatQuantity('499.8', 'g', options)).toBe('499.8 Cg')
    expect(() =>
      local.formatQuantity('499.8', 'g', {
        ...options,
        decimalPlaces: 0,
        roundingMode: 'half-up',
      }),
    ).toThrow(outside)
  })

  it('checks group bounds on the complete exact quantity', () => {
    const group = 'sample-mass'
    const gram = 'sample-mass.gram'
    const kilogram = 'sample-mass.kilogram'
    const grouped = createQuantityFormatter({
      registry: registry.extend({
        groups: [
          {
            id: group,
            quantityKind: 'mass',
            referenceUnit: gram,
            domain: { minimum: '1000.1' },
          },
        ],
        units: [
          {
            id: gram,
            group,
            quantityKind: 'mass',
            model: { type: 'multiplicative', factor: 1 },
            exactness: 'exact',
            symbol: 'g',
          },
          {
            id: kilogram,
            group,
            quantityKind: 'mass',
            model: { type: 'multiplicative', factor: 1000 },
            exactness: 'exact',
            symbol: 'kg',
          },
        ],
      }),
    })
    const options = { ...symbols, units: [kilogram, gram] }
    expect(grouped.formatQuantity('1500', gram, options)).toBe('1 kg and 500 g')
    expect(() => grouped.decomposeQuantity('1000', gram, options)).toThrow(
      outside,
    )

    const rounded = grouped.formatQuantityDetailed('1000.1', gram, {
      ...options,
      decimalPlaces: 0,
      roundingMode: 'floor',
    })
    expect(rounded.text).toBe('1 kg')
    expect(rounded.conversion.value).toEqual(parseNumber('1000.1'))
    expect(rounded.displayed).toEqual(parseNumber('1000'))
  })

  it.each([
    ['2505', 'g', ['kg', 'g'], '2 kilograms and 505 grams'],
    ['7265', 's', ['h', 'min', 's'], '2 hours, 1 minute, and 5 seconds'],
    ['1250', 'mL', ['L', 'mL'], '1 liter and 250 milliliters'],
    [
      '23.45',
      'USD',
      ['USD', 'currency.usd-cent'],
      '23 US dollars and 45 cents',
    ],
  ] as const)(
    'keeps the standard mixed display for %s %s',
    (input, source, units, text) => {
      expect(
        formatter.formatQuantity(input, source, { mode: 'mixed', units }),
      ).toBe(text)
    },
  )
})

function boundedMassUnit(
  id: string,
  factor: NumericInput,
  symbol: string,
  domain: ConversionDomain,
): UnitDefinition {
  return {
    id,
    group: 'mass',
    quantityKind: 'mass',
    model: { type: 'multiplicative', factor },
    exactness: 'exact',
    symbol,
    domain,
  }
}

const modes: readonly RoundingMode[] = [
  'toward-zero',
  'away-from-zero',
  'floor',
  'ceil',
  'half-up',
  'half-down',
  'half-even',
]

const chains = [
  [
    'mass',
    'mass.gram',
    [
      ['mass.tonne', 1_000_000],
      ['mass.kilogram', 1_000],
      ['mass.gram', 1],
    ],
  ],
  [
    'length',
    'length.centimeter',
    [
      ['length.kilometer', 100_000],
      ['length.meter', 100],
      ['length.centimeter', 1],
    ],
  ],
  [
    'volume',
    'volume.milliliter',
    [
      ['volume.cubic-meter', 1_000_000],
      ['volume.liter', 1_000],
      ['volume.milliliter', 1],
    ],
  ],
  [
    'duration',
    'duration.second',
    [
      ['duration.hour', 3_600],
      ['duration.minute', 60],
      ['duration.second', 1],
    ],
  ],
] as const

// 4 chains × 2 boundaries × 5 offsets × 2 signs × 8 precision policies.
it.each(chains)(
  'reconstructs every generated %s composition and normalizes carries',
  (_name, from, scales) => {
    const units = scales.map(([unit]) => unit)
    const scaleFor = new Map<string, number>(scales)
    for (const boundary of [scales[0][1], scales[1][1]]) {
      for (const fraction of ['-0.6', '-0.5', '-0.4', '0', '0.5']) {
        const magnitude = addExact(boundary, fraction)
        for (const input of [magnitude, negateExact(magnitude)]) {
          const exact = formatter.decomposeQuantity(input, from, {
            mode: 'mixed',
            units,
            showZeroParts: true,
          })
          assertReconstruction(exact, scaleFor, input)
          for (const roundingMode of modes) {
            const rounded = roundExact(input, {
              decimalPlaces: 0,
              mode: roundingMode,
            })
            const result = formatter.decomposeQuantity(input, from, {
              mode: 'mixed',
              units,
              showZeroParts: true,
              decimalPlaces: 0,
              roundingMode,
            })
            assertReconstruction(
              result,
              scaleFor,
              rounded.value,
              rounded.changed,
            )
          }
        }
      }
    }
  },
)

function assertReconstruction(
  result: QuantityDecomposition,
  scales: ReadonlyMap<string, number>,
  expected: ExactValue,
  changed = false,
) {
  let magnitude = parseNumber(0)
  let larger: number | undefined
  for (const [index, { unit, value }] of result.displayParts.entries()) {
    const scale = scales.get(unit)!
    expect(compareExact(value, 0)).toBeGreaterThanOrEqual(0)
    if (index < result.displayParts.length - 1)
      expect(value.denominator).toBe('1')
    if (larger !== undefined)
      expect(compareExact(multiplyExact(value, scale), larger)).toBe(-1)
    magnitude = addExact(magnitude, multiplyExact(value, scale))
    larger = scale
  }
  expect(result.sign < 0 ? negateExact(magnitude) : magnitude).toEqual(expected)
  expect(result.displayed).toEqual(expected)
  expect(result.changedByRounding).toBe(changed)
}
