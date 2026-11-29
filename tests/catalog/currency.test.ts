import { describe, expect, it } from 'vitest'
import { createCatalogRegistry } from '../../src/catalog/index.js'
import {
  createCurrencyCatalog,
  createCurrencyExchangeRelationship,
  createIranianRialTomanCatalog,
  currencyCatalog,
  iranianRialTomanCatalog,
  type CurrencyExchangeOptions,
  type IranianRialTomanOptions,
} from '../../src/catalog/currency.js'
import {
  currencyMetadata,
  currencyMetadataSnapshot,
  getCurrencyMetadata,
} from '../../src/catalog/currency-metadata.js'
import { getUnitName } from '../../src/catalog/localization.js'
import { currencyUnitNames } from '../../src/catalog/names/currency.js'
import { createQuantityFormatter } from '../../src/formatting/index.js'
import {
  convert,
  createQuantityKit,
  parseNumber,
  toDecimalString,
  type ConversionContext,
} from '../../src/index.js'

const subdivisions = [
  ['AED', 'currency.aed-fils', 100],
  ['BHD', 'currency.bhd-fils', 1000],
  ['EUR', 'currency.eur-cent', 100],
  ['GBP', 'currency.gbp-penny', 100],
  ['KWD', 'currency.kwd-fils', 1000],
  ['USD', 'currency.usd-cent', 100],
] as const

describe('currency reference metadata', () => {
  it('reports the dated selected coverage and keeps numeric codes as three-character strings', () => {
    expect(currencyMetadataSnapshot).toMatchObject({
      source: 'Unicode CLDR 49 and Czech Statistical Office currency codebook',
      sourceUrl: 'https://cldr.unicode.org/downloads/cldr-49',
      publishedAt: '2026-09-17',
      cldrRelease: '49',
      coverage: 'selected',
    })
    expect(currencyMetadata).toHaveLength(161)
    expect(new Set(currencyMetadata.map(({ code }) => code)).size).toBe(161)
    expect(
      currencyMetadata.filter(
        ({ classification }) => classification === 'currency',
      ),
    ).toHaveLength(154)
    for (const entry of currencyMetadata) {
      expect(entry.numericCode).toMatch(/^\d{3}$/u)
      expect(entry.code).toMatch(/^[A-Z]{3}$/u)
      expect(entry.sourceDate).toBe(currencyMetadataSnapshot.publishedAt)
      expect(Object.isFrozen(entry)).toBe(true)
      expect(entry).not.toHaveProperty('minorUnitExponent')
    }
    expect(Object.isFrozen(currencyMetadata)).toBe(true)
    expect(Object.isFrozen(currencyMetadataSnapshot)).toBe(true)
    expect(JSON.parse(JSON.stringify(currencyMetadata))).toEqual(
      currencyMetadata,
    )
    expect(getCurrencyMetadata('AUD')?.numericCode).toBe('036')
    expect(getCurrencyMetadata('AMD')?.numericCode).toBe('051')
    expect(getCurrencyMetadata('usd')).toBeUndefined()
    for (const absent of ['ANG', 'BGN', 'BYR', 'SLL', 'VED', 'ZWL']) {
      expect(getCurrencyMetadata(absent)).toBeUndefined()
    }
  })

  it.each([
    ['JPY', 0, 'currency'],
    ['USD', 2, 'currency'],
    ['EUR', 2, 'currency'],
    ['GBP', 2, 'currency'],
    ['CHF', 2, 'currency'],
    ['KWD', 3, 'currency'],
    ['BHD', 3, 'currency'],
    ['TND', 3, 'currency'],
    ['CLF', null, 'accounting-unit'],
    ['USN', null, 'fund'],
    ['XAD', null, 'fund'],
    ['XAU', null, 'precious-metal'],
    ['XDR', null, 'special-purpose'],
    ['XTS', null, 'testing'],
    ['XXX', null, 'no-currency'],
  ] as const)(
    'reports the display precision and classification for %s',
    (code, displayDecimalPlaces, classification) => {
      expect(getCurrencyMetadata(code)).toMatchObject({
        code,
        displayDecimalPlaces,
        classification,
      })
    },
  )

  it.each([
    'AFN',
    'ALL',
    'COP',
    'HUF',
    'IDR',
    'IQD',
    'IRR',
    'KPW',
    'LAK',
    'LBP',
    'MGA',
    'MMK',
    'SOS',
    'SYP',
    'YER',
  ])('uses the CLDR display precision of zero for %s', (code) => {
    expect(getCurrencyMetadata(code)).toMatchObject({
      displayDecimalPlaces: 0,
      classification: 'currency',
    })
  })

  it.each([
    ['BYN', '933', 'currency'],
    ['SLE', '925', 'currency'],
    ['SVC', '222', 'currency'],
    ['XAD', '396', 'fund'],
    ['XCG', '532', 'currency'],
    ['ZWG', '924', 'currency'],
  ] as const)(
    'verifies the individually sourced numeric mapping for %s',
    (code, numericCode, classification) => {
      expect(getCurrencyMetadata(code)).toMatchObject({
        numericCode,
        classification,
      })
    },
  )
})

describe('ordinary currency definitions', () => {
  const registry = createCatalogRegistry({ catalogs: [currencyCatalog] })

  it('registers and localizes only the supported monetary conversion units', () => {
    expect(registry.listUnits()).toHaveLength(160)
    for (const unit of registry.listUnits()) {
      const names = currencyUnitNames[unit.id]
      expect(names?.fa).toBeTruthy()
      expect(names?.en[0]).toBeTruthy()
      expect(names?.en[1]).toBeTruthy()
      expect(names?.symbol).toBe(unit.symbol)
      expect(Object.isFrozen(names?.en)).toBe(true)
    }
    expect(currencyUnitNames['currency.gbp-penny']?.en).toEqual([
      'penny',
      'pence',
    ])
    expect(currencyUnitNames['currency.rub']?.gb).toEqual([
      'Russian rouble',
      'Russian roubles',
    ])
    expect(currencyUnitNames['currency.usd']?.fa).toBe('دلار آمریکا')
    expect(registry.resolveUnit({ scheme: 'iso-4217', code: 'USD' }).id).toBe(
      'currency.usd',
    )
    expect(registry.getAlias('USD')).toBe('currency.usd')
    expect(registry.getAlias('$')).toBeUndefined()
    expect(registry.getAlias('dollar')).toBeUndefined()
    expect(registry.getUnit('currency.jpy-sen')).toBeUndefined()
    for (const { code, classification } of currencyMetadata) {
      if (classification !== 'currency') continue
      const unit = registry.resolveUnit({ scheme: 'iso-4217', code })
      expect(unit.id).toBe(`currency.${code.toLowerCase()}`)
      expect(unit.group).toBe(`currency-${code.toLowerCase()}`)
      expect(registry.getAlias(code)).toBe(unit.id)
    }
  })

  it.each([
    ['AZN', '944', 2, 'Azerbaijani manat', 'منات جمهوری آذربایجان'],
    ['GEL', '981', 2, 'Georgian lari', 'لاری گرجستان'],
    ['PKR', '586', 2, 'Pakistani rupee', 'روپیهٔ پاکستان'],
    ['MXN', '484', 2, 'Mexican peso', 'پزوی مکزیک'],
    ['KZT', '398', 2, 'Kazakhstani tenge', 'تنگهٔ قزاقستان'],
    ['MYR', '458', 2, 'Malaysian ringgit', 'رینگیت مالزی'],
    ['VND', '704', 0, 'Vietnamese dong', 'دانگ ویتنام'],
    ['HUF', '348', 0, 'Hungarian forint', 'فورینت مجارستان'],
    ['RON', '946', 2, 'Romanian leu', 'لئوی رومانی'],
    ['RSD', '941', 2, 'Serbian dinar', 'دینار صربستان'],
  ] as const)(
    'registers and localizes the verified %s major unit',
    (code, numericCode, displayDecimalPlaces, en, fa) => {
      expect(getCurrencyMetadata(code)).toMatchObject({
        code,
        numericCode,
        displayDecimalPlaces,
        classification: 'currency',
      })
      const unit = registry.resolveUnit({ scheme: 'iso-4217', code })
      expect(getUnitName(unit.id, { locale: 'en-US', value: 1 })).toBe(en)
      expect(getUnitName(unit.id, { locale: 'en-GB', value: 1 })).toBe(en)
      expect(getUnitName(unit.id, { locale: 'fa-IR', value: 2 })).toBe(fa)
      expect(getUnitName(unit.id, { display: 'symbol' })).toBe(unit.symbol)
    },
  )

  it('formats exact monetary amounts without applying CLDR display precision automatically', () => {
    const formatter = createQuantityFormatter({
      kit: createQuantityKit({ registry, locale: 'en-US' }),
    })
    const exact = parseNumber('1.2345')
    for (const code of ['JPY', 'USD', 'BHD']) {
      const result = formatter.formatQuantityDetailed('1.2345', code, {
        numberStyle: 'digits',
      })
      expect(result.conversion.value).toEqual(exact)
      expect(result.displayed).toEqual(exact)
      expect(result.changedByRounding).toBe(false)
      expect(result.text).toContain('1.2345')
    }
  })

  it('keeps new plural forms and ordinary currency groups distinct', () => {
    expect(getUnitName('currency.ron', { locale: 'en-GB', value: 2 })).toBe(
      'Romanian lei',
    )
    expect(getUnitName('currency.svc', { locale: 'fa-IR' })).toBe(
      'کولون السالوادور',
    )
    expect(() => convert(1, 'MXN', 'USD', { registry })).toThrow(
      expect.objectContaining({ code: 'INCOMPATIBLE_CONVERSION_GROUPS' }),
    )
    expect(() =>
      registry.resolveUnit({ scheme: 'iso-4217', code: 'VED' }),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_UNIT' }))
    expect(registry.resolveUnit({ scheme: 'iso-4217', code: 'VES' }).id).toBe(
      'currency.ves',
    )
  })

  it.each(subdivisions)(
    'converts between %s and its verified subdivision without rounding',
    (major, minor, factor) => {
      expect(convert(1, major, minor, { registry }).value).toEqual(
        parseNumber(factor),
      )
      expect(convert(1, minor, major, { registry }).value).toEqual(
        parseNumber(`1/${factor}`),
      )
      expect(convert('1/3', major, minor, { registry }).value).toEqual(
        parseNumber(`${factor}/3`),
      )
      expect(registry.getUnit(minor)?.standardCodes).toBeUndefined()
    },
  )

  it('keeps selected registries independent and combines disjoint selections', () => {
    const usd = createCurrencyCatalog(['USD'])
    const eur = createCurrencyCatalog(['EUR'])
    expect(usd.id).not.toBe(eur.id)
    expect(createCurrencyCatalog(['EUR', 'USD', 'USD']).id).toBe(
      createCurrencyCatalog(['USD', 'EUR']).id,
    )
    const selected = createCatalogRegistry({ catalogs: [usd] })
    const combined = createCatalogRegistry({ catalogs: [usd, eur] })
    const overlapping = createCatalogRegistry({
      catalogs: [currencyCatalog, usd],
    })
    expect(
      selected
        .listUnits()
        .map(({ id }) => id)
        .sort(),
    ).toEqual(['currency.usd', 'currency.usd-cent'])
    expect(selected.getUnit('currency.eur')).toBeUndefined()
    expect(combined.getUnit('currency.eur')?.id).toBe('currency.eur')
    expect(overlapping.listUnits()).toHaveLength(160)
    expect(() => convert(1, 'USD', 'EUR', { registry: combined })).toThrow(
      expect.objectContaining({ code: 'INCOMPATIBLE_CONVERSION_GROUPS' }),
    )
    expect(
      createCatalogRegistry({
        catalogs: [createCurrencyCatalog([])],
      }).listUnits(),
    ).toHaveLength(0)
  })

  it.each(['CLF', 'USN', 'XAD', 'XAU', 'XDR', 'XTS', 'XXX'])(
    'keeps %s metadata-only',
    (code) => {
      expect(() => createCurrencyCatalog([code])).toThrow(
        expect.objectContaining({ code: 'CONVERSION_NOT_AVAILABLE' }),
      )
      expect(() => registry.resolveUnit({ scheme: 'iso-4217', code })).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    },
  )

  it('rejects invalid, unknown, accessor-backed, and oversized currency selections', () => {
    expect(() =>
      createCurrencyCatalog('USD' as unknown as readonly string[]),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }))
    expect(() => createCurrencyCatalog(['usd'])).toThrow(
      expect.objectContaining({ code: 'INVALID_STANDARD_CODE' }),
    )
    expect(() => createCurrencyCatalog(['ZZZ'])).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
    const accessor = ['USD']
    Object.defineProperty(accessor, '0', {
      get: () => {
        throw new Error('A currency accessor must stay unevaluated.')
      },
    })
    expect(() => createCurrencyCatalog(accessor)).toThrow(
      expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }),
    )
    expect(() =>
      createCurrencyCatalog(
        Array.from({ length: currencyMetadata.length + 1 }, () => 'USD'),
      ),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }))
  })

  it('checks 96 seeded major and minor round trips against independent exact ratios', () => {
    let state = 0x18651ce7
    for (const [major, minor, factor] of subdivisions) {
      for (let index = 0; index < 16; index++) {
        state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0
        const numerator = BigInt(state) - 0x80000000n
        const denominator = (BigInt(state) % 997n) + 1n
        const input = `${numerator}/${denominator}`
        const result = convert(input, major, minor, { registry })
        expect(result.value).toEqual(
          parseNumber(`${numerator * BigInt(factor)}/${denominator}`),
        )
        expect(convert(result.value, minor, major, { registry }).value).toEqual(
          parseNumber(input),
        )
        expect(JSON.parse(JSON.stringify(result))).toEqual(result)
      }
    }
  })
})

describe('explicit Iranian rial and toman profiles', () => {
  const registry = createCatalogRegistry({
    catalogs: [iranianRialTomanCatalog],
  })

  it.each([
    [1000, 'toman', 'rial', '10000'],
    [10000, 'rial', 'toman', '1000'],
    [15, 'rial', 'toman', '1.5'],
    [1, 'rial', 'toman', '0.1'],
  ] as const)(
    'converts %i %s under the ten-rial profile',
    (input, from, to, expected) => {
      const result = convert(input, `currency.${from}`, `currency.${to}`, {
        registry,
      })
      expect(toDecimalString(result.value)).toBe(expected)
      expect(
        result.provenance.some(
          ({ metadata }) => metadata?.version === 'legacy-10-rial-v1',
        ),
      ).toBe(true)
    },
  )

  it('keeps the legacy profile opt-in and distinct from ISO-backed IRR', () => {
    const ordinary = createCatalogRegistry({
      catalogs: [createCurrencyCatalog(['IRR'])],
    })
    const combined = createCatalogRegistry({
      catalogs: [createCurrencyCatalog(['IRR']), iranianRialTomanCatalog],
    })
    expect(ordinary.getUnit('currency.toman')).toBeUndefined()
    expect(combined.resolveUnit({ scheme: 'iso-4217', code: 'IRR' }).id).toBe(
      'currency.irr',
    )
    expect(combined.getUnit('currency.rial')?.standardCodes).toBeUndefined()
    expect(() =>
      convert(1, 'IRR', 'currency.toman', { registry: combined }),
    ).toThrow(
      expect.objectContaining({ code: 'INCOMPATIBLE_CONVERSION_GROUPS' }),
    )
    const kit = createQuantityKit({ locale: 'fa-IR', registry: ordinary })
    expect(() => kit.convert(1, 'IRR', 'currency.toman')).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
    expect(currencyUnitNames['currency.rial']?.fa).toBe('ریال')
    expect(currencyUnitNames['currency.toman']?.fa).toBe('تومان')
  })

  it('preserves exact conversions and Persian mixed formatting for the legacy IRR alias', () => {
    const legacy = createCatalogRegistry({
      catalogs: [
        createCurrencyCatalog(['IRR']),
        createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
      ],
    })
    const kit = createQuantityKit({ registry: legacy, locale: 'fa-IR' })
    expect(toDecimalString(kit.convert(10000, 'IRR', 'TOMAN').value)).toBe(
      '1000',
    )
    expect(toDecimalString(kit.convert(15, 'IRR', 'TOMAN').value)).toBe('1.5')
    expect(
      createQuantityFormatter({ kit }).formatQuantity(15, 'IRR', {
        mode: 'mixed',
        units: ['TOMAN', 'IRR'],
        numberStyle: 'words',
      }),
    ).toBe('یک تومان و پنج ریال')
  })

  it('enables informal aliases explicitly and isolates independently versioned ratios', () => {
    const alternate = createIranianRialTomanCatalog({
      aliases: true,
      rialsPerToman: 20,
      version: 'ledger-v2',
    })
    const other = createCatalogRegistry({ catalogs: [alternate] })
    for (const alias of ['IRT', 'TOMAN', 'toman', 'تومان']) {
      expect(registry.getAlias(alias)).toBeUndefined()
      expect(other.resolveUnit(alias).id).toBe('currency.toman')
    }
    expect(() =>
      other.resolveUnit({ scheme: 'iso-4217', code: 'IRT' }),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_UNIT' }))
    expect(
      convert(1, 'TOMAN', 'currency.rial', { registry: other }).value,
    ).toEqual(parseNumber(20))
    expect(
      convert(1, 'currency.toman', 'currency.rial', { registry }).value,
    ).toEqual(parseNumber(10))
    expect(() =>
      createCatalogRegistry({ catalogs: [iranianRialTomanCatalog, alternate] }),
    ).toThrow()
  })

  it('requires a version for custom exact ratios and rejects invalid profile options', () => {
    expect(() => createIranianRialTomanCatalog({ rialsPerToman: 20 })).toThrow(
      expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }),
    )
    expect(() =>
      createIranianRialTomanCatalog({ rialsPerToman: 0, version: 'invalid' }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_FACTOR' }))
    expect(() =>
      createIranianRialTomanCatalog(null as unknown as IranianRialTomanOptions),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }))
    expect(() =>
      createIranianRialTomanCatalog({
        aliases: 'yes',
      } as unknown as IranianRialTomanOptions),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }))
  })
})

describe('caller-provided currency exchange', () => {
  const catalog = createCurrencyCatalog(['USD', 'EUR'])
  const quote = createCurrencyExchangeRelationship({
    sourceCurrency: 'USD',
    targetCurrency: 'EUR',
    reversible: true,
  })
  const registry = createCatalogRegistry({
    catalogs: [catalog],
    relationships: [quote],
  })

  function exchangeContext(
    value: string,
    relationship = quote.id,
  ): ConversionContext {
    return {
      relationship,
      parameters: [
        {
          name: 'rate',
          value,
          exactness: 'approximate',
          provenance: {
            source: 'Quote example',
            effectiveAt: '2026-09-17T00:00:00Z',
          },
        },
      ],
    }
  }

  it('applies the stated direction and preserves quote provenance and exact reverse fractions', () => {
    const context = exchangeContext('0.92')
    const options = { registry, context }
    const result = convert('100', 'USD', 'EUR', options)
    expect(result.value).toEqual(parseNumber(92))
    expect(result.exactness).toBe('approximate')
    expect(result.relationship).toBe('exchange-usd-eur')
    expect(result.provenance).toContainEqual({
      type: 'context',
      id: 'rate',
      exactness: 'approximate',
      metadata: {
        source: 'Quote example',
        effectiveAt: '2026-09-17T00:00:00Z',
      },
    })
    expect(convert('92', 'EUR', 'USD', options).value).toEqual(parseNumber(100))
    expect(convert('1', 'EUR', 'USD', options).value).toEqual(
      parseNumber('25/23'),
    )
  })

  it('rejects missing, zero, negative, or inapplicable quote context', () => {
    expect(() => convert(100, 'USD', 'EUR', { registry })).toThrow(
      expect.objectContaining({ code: 'MISSING_CONVERSION_CONTEXT' }),
    )
    for (const context of [
      exchangeContext('0'),
      exchangeContext('-1'),
      exchangeContext('0.92', 'exchange-eur-usd'),
    ]) {
      expect(() => convert(100, 'USD', 'EUR', { registry, context })).toThrow(
        expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }),
      )
    }
  })

  it('requires reverse permission and explicit selection among competing quotes', () => {
    const oneWay = createCurrencyExchangeRelationship({
      id: 'one-way-quote',
      sourceCurrency: 'USD',
      targetCurrency: 'EUR',
    })
    const together = createCatalogRegistry({
      catalogs: [catalog],
      relationships: [quote, oneWay],
    })
    const context = exchangeContext('0.92', oneWay.id)
    expect(() =>
      convert(100, 'EUR', 'USD', {
        registry: together,
        relationship: oneWay.id,
        context,
      }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_REVERSE_CONVERSION' }),
    )
    expect(() =>
      convert(100, 'USD', 'EUR', { registry: together, context }),
    ).toThrow(expect.objectContaining({ code: 'AMBIGUOUS_CONVERSION' }))
    expect(
      convert(100, 'USD', 'EUR', {
        registry: together,
        relationship: oneWay.id,
        context,
      }).value,
    ).toEqual(parseNumber(92))
  })

  it('validates exchange declarations and excludes metadata-only codes', () => {
    expect(() =>
      createCurrencyExchangeRelationship({
        sourceCurrency: 'USD',
        targetCurrency: 'USD',
      }),
    ).toThrow(
      expect.objectContaining({ code: 'INVALID_CONVERSION_RELATIONSHIP' }),
    )
    expect(() =>
      createCurrencyExchangeRelationship({
        sourceCurrency: 'USD',
        targetCurrency: 'XAU',
      }),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_NOT_AVAILABLE' }))
    expect(() =>
      createCurrencyExchangeRelationship(
        null as unknown as CurrencyExchangeOptions,
      ),
    ).toThrow(
      expect.objectContaining({ code: 'INVALID_CONVERSION_RELATIONSHIP' }),
    )
  })
})
