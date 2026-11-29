import { describe, expect, it } from 'vitest'
import { createStandardRegistry } from '../../src/catalog/all.js'
import {
  createCurrencyExchangeRelationship,
  createIranianRialTomanCatalog,
} from '../../src/catalog/currency.js'
import { createUnitLocalizer } from '../../src/catalog/localization.js'
import {
  createCustomQuantityFormatter,
  createQuantityFormatter,
} from '../../src/formatting/index.js'
import {
  createQuantityKit,
  createUnitRegistry,
  multiplyExact,
  parseNumber,
} from '../../src/index.js'

const exchange = createCurrencyExchangeRelationship({
  sourceCurrency: 'USD',
  targetCurrency: 'EUR',
})
const registry = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
  ],
  relationships: [exchange],
})
const formatter = createQuantityFormatter({ registry })

describe('formatting integration', () => {
  it('preserves the distinction between instance identifiers and explicit standard codes', () => {
    const kit = createQuantityKit({
      locale: 'fa-IR',
      registry,
      unitAliases: [
        [25, 'mass.kilogram'],
        ['25', 'mass.gram'],
        ['KG01', 'mass.kilogram'],
      ],
    })
    const custom = createQuantityFormatter({
      kit,
      defaults: { numberStyle: 'words' },
    })
    expect(custom.formatQuantity(2, 25)).toBe('دو کیلوگرم')
    expect(custom.formatQuantity(2, '25')).toBe('دو گرم')
    expect(custom.formatQuantity(2, 'KG01')).toBe('دو کیلوگرم')
    expect(custom.formatQuantity(2, { scheme: 'ucum', code: 'g' })).toBe(
      'دو گرم',
    )
    expect(() => formatter.formatQuantity(2, 'KG01')).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
  })

  it('formats custom units in isolation and follows the selected missing-name fallback', () => {
    const customRegistry = createUnitRegistry({
      quantityKinds: [{ id: 'inventory', dimension: {} }],
      groups: [
        {
          id: 'inventory',
          quantityKind: 'inventory',
          referenceUnit: 'inventory.carton',
        },
      ],
      units: [
        {
          id: 'inventory.carton',
          quantityKind: 'inventory',
          group: 'inventory',
          model: { type: 'multiplicative', factor: '1' },
          exactness: 'exact',
          symbol: 'ctn',
        },
      ],
    })
    const unitLocalizer = createUnitLocalizer([
      {
        unit: 'inventory.carton',
        locale: 'en-US',
        long: { one: 'carton', other: 'cartons' },
      },
      { unit: 'inventory.carton', locale: 'fa-IR', long: { other: 'کارتن' } },
    ])
    const custom = createCustomQuantityFormatter({
      registry: customRegistry,
      unitLocalizer,
    })
    expect(custom.formatQuantity(2, 'inventory.carton')).toBe('2 cartons')
    expect(
      custom.formatQuantity(2, 'inventory.carton', {
        locale: 'fa-IR',
        numberStyle: 'words',
      }),
    ).toBe('دو کارتن')
    expect(() =>
      custom.formatQuantity(2, 'inventory.carton', { locale: 'en-GB' }),
    ).toThrow(expect.objectContaining({ code: 'MISSING_UNIT_LOCALIZATION' }))
    expect(
      custom.formatQuantity(2, 'inventory.carton', {
        locale: 'en-GB',
        unitFallback: 'symbol',
      }),
    ).toBe('2 ctn')
    expect(
      custom.formatQuantity(2, 'inventory.carton', {
        locale: 'en-GB',
        unitFallback: 'id',
      }),
    ).toBe('2 inventory.carton')
  })

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['-', 'incomplete'],
    ['12.', 'incomplete'],
    ['abc', 'invalid'],
    ['0', 'valid'],
    ['1500', 'valid'],
  ])('returns an inspection status for %j', (input, status) => {
    const inspected = formatter.inspectQuantity(input, 'g')
    expect(inspected.status).toBe(status)
    if (inspected.status === 'valid') {
      expect(inspected.result).toEqual(
        formatter.formatQuantityDetailed(input, 'g'),
      )
    } else if (inspected.status === 'invalid') {
      expect(inspected).toMatchObject({ code: 'INVALID_NUMERIC_INPUT' })
    }
  })

  it('uses Persian separators during interactive inspection', () => {
    const options = {
      inputLocale: 'fa-IR',
      locale: 'fa-IR',
      numberStyle: 'both',
    } as const
    expect(formatter.inspectQuantity('۱۲٫', 'g', options)).toEqual({
      status: 'incomplete',
    })
    expect(formatter.inspectQuantity('۱٬۵۰۰', 'g', options)).toMatchObject({
      status: 'valid',
      result: { text: '۱٬۵۰۰ گرم (هزار و پانصد گرم)' },
    })
  })

  it('reports expected conversion failures and surfaces unexpected application errors', () => {
    expect(
      formatter.inspectQuantity('10', 'USD', { mode: 'target', to: 'EUR' }),
    ).toMatchObject({
      status: 'invalid',
      code: 'MISSING_CONVERSION_CONTEXT',
    })
    expect(() =>
      formatter.inspectQuantity('1500', 'g', { mode: 'target' }),
    ).toThrow(expect.objectContaining({ code: 'TARGET_UNIT_REQUIRED' }))
    const failure = new Error('Custom localizer unavailable')
    const custom = createCustomQuantityFormatter({
      registry,
      unitLocalizer: {
        getUnitLocalization: () => undefined,
        getUnitName: () => {
          throw failure
        },
      },
    })
    expect(() => custom.inspectQuantity('1500', 'g')).toThrow(failure)
  })
})

describe('monetary display integration', () => {
  it('carries across a real named minor while the canonical conversion remains exact', () => {
    const result = formatter.formatQuantityDetailed('1.995', 'USD', {
      mode: 'mixed',
      units: ['USD', 'currency.usd-cent'],
      numberStyle: 'words',
      decimalPlaces: 0,
      roundingMode: 'half-up',
    })
    expect(result.text).toBe('two US dollars')
    expect(result.conversion).toMatchObject({
      exactness: 'exact',
      original: parseNumber('1.995'),
    })
    expect(result.changedByRounding).toBe(true)
    expect(result.displayParts).toHaveLength(1)
    expect(result.displayParts[0]).toMatchObject({
      unit: 'currency.usd',
      value: parseNumber('2'),
    })
  })

  it('retains source values, quote provenance, and display rounding as distinct facts', () => {
    const result = formatter.formatQuantityDetailed(10, 'USD', {
      mode: 'target',
      to: 'EUR',
      context: {
        relationship: exchange.id,
        parameters: [
          {
            name: 'rate',
            value: '0.919',
            exactness: 'approximate',
            provenance: { source: 'test quote' },
          },
        ],
      },
      decimalPlaces: 1,
      roundingMode: 'half-up',
    })
    expect(result.text).toBe('9.2 euros')
    expect(result.conversion).toMatchObject({
      from: 'currency.usd',
      to: 'currency.eur',
      original: parseNumber('10'),
      value: parseNumber('9.19'),
      exactness: 'approximate',
      relationship: exchange.id,
    })
    expect(result.conversion.provenance).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'context',
          exactness: 'approximate',
          metadata: { source: 'test quote' },
        }),
      ]),
    )
    expect(result.displayed).toEqual(parseNumber('9.2'))
    expect(result.changedByRounding).toBe(true)
    expect(Object.isFrozen(result.conversion.provenance)).toBe(true)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })

  it('applies the explicit legacy rial profile without changing the unit used in preserve mode', () => {
    const options = { locale: 'fa-IR', numberStyle: 'words' } as const
    expect(formatter.formatQuantity(10000, 'IRR', options)).toBe('ده هزار ریال')
    expect(
      formatter.formatQuantity(10000, 'IRR', {
        ...options,
        mode: 'target',
        to: 'TOMAN',
      }),
    ).toBe('هزار تومان')
    expect(
      formatter.formatQuantity('1250000', 'TOMAN', {
        locale: 'fa-IR',
        numberStyle: 'compact',
      }),
    ).toBe('۱٫۲۵ میلیون تومان')
  })

  it('promotes rounded compact scales while preserving exact monetary values', () => {
    const options = { numberStyle: 'compact', roundingMode: 'half-up' } as const
    const result = formatter.formatQuantityDetailed('1234567', 'TOMAN', {
      ...options,
      decimalPlaces: 2,
    })
    expect(result.text).toBe('1.23 million tomans')
    expect(result.conversion.value).toEqual(parseNumber('1234567'))
    expect(result.displayed).toEqual(parseNumber('1230000'))
    expect(result.changedByRounding).toBe(true)
    const promoted = formatter.formatQuantityDetailed('999999', 'TOMAN', {
      ...options,
      decimalPlaces: 0,
    })
    expect(promoted.text).toBe('1 million tomans')
    expect(promoted.displayParts[0]?.compact).toMatchObject({
      power: 6,
      coefficient: parseNumber('1'),
    })
  })

  it('uses the compact scale on the chosen unit and validates overflow policies', () => {
    expect(
      formatter.formatQuantity('1500000', 'g', { numberStyle: 'compact' }),
    ).toBe('1.5 million grams')
    expect(
      formatter.formatQuantity('1500000', 'g', {
        mode: 'auto',
        units: ['t', 'kg', 'g'],
        numberStyle: 'compact',
        locale: 'en-GB',
      }),
    ).toBe('1.5 tonnes')
    expect(() =>
      formatter.formatQuantity('1500', 'g', {
        mode: 'mixed',
        units: ['kg', 'g'],
        numberStyle: 'compact',
      }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_FORMAT_COMBINATION' }),
    )
    const beyondNamedScales = `1${'0'.repeat(66)}`
    expect(() =>
      formatter.formatQuantity(beyondNamedScales, 'TOMAN', {
        numberStyle: 'compact',
      }),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_COMPACT_RANGE' }))
    expect(
      formatter.formatQuantity(beyondNamedScales, 'TOMAN', {
        numberStyle: 'compact',
        compactOverflow: 'standard',
      }),
    ).toBe(`1${',000'.repeat(22)} tomans`)
  })

  it.each(['en-US', 'en-GB', 'fa-IR'])(
    'reconstructs every compact display from its reported coefficient in %s',
    (locale) => {
      // 3 locales × 3 scales × 4 exact coefficients × 2 signs.
      for (const power of [3, 6, 9]) {
        const scale = 10n ** BigInt(power)
        for (const hundredths of [100n, 125n, 150n, 99_975n]) {
          const magnitude = (scale * hundredths) / 100n
          for (const sign of [-1, 1] as const) {
            const input = BigInt(sign) * magnitude
            const result = formatter.formatQuantityDetailed(input, 'TOMAN', {
              numberStyle: 'compact',
              locale,
            })
            expect(result.displayed).toEqual(parseNumber(input))
            expect(result.sign).toBe(sign)
            expect(result.changedByRounding).toBe(false)
            const part = result.displayParts[0]!
            expect(part.compact?.power).toBe(power)
            expect(multiplyExact(part.compact!.coefficient, scale)).toEqual(
              parseNumber(magnitude),
            )
          }
        }
      }
    },
  )
})
