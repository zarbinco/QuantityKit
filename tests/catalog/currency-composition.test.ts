import { describe, expect, it } from 'vitest'
import { createStandardRegistry } from '../../src/catalog/all.js'
import {
  createCurrencyCatalog,
  createIranianRialTomanCatalog,
  currencyCatalog,
  type IranianRialTomanOptions,
} from '../../src/catalog/currency.js'
import { createCatalogRegistry } from '../../src/catalog/index.js'
import { convert, createQuantityKit, parseNumber } from '../../src/index.js'

const isoIrr = { scheme: 'iso-4217', code: 'IRR' } as const

describe('explicit legacy IRR alias', () => {
  const standard = createStandardRegistry({
    catalogs: [createIranianRialTomanCatalog({ aliases: true })],
  })
  const legacyProfile = createIranianRialTomanCatalog({
    aliases: true,
    legacyIrrAlias: true,
  })
  const legacy = createStandardRegistry({ catalogs: [legacyProfile] })

  it('preserves ISO-backed lookup in the default and legacy registries', () => {
    expect(standard.resolveUnit('IRR').id).toBe('currency.irr')
    expect(legacy.resolveUnit('IRR').id).toBe('currency.rial')
    for (const registry of [standard, legacy]) {
      expect(registry.resolveUnit(isoIrr).id).toBe('currency.irr')
      expect(registry.resolveUnit('currency.irr').id).toBe('currency.irr')
      expect(() => convert(1, isoIrr, 'TOMAN', { registry })).toThrow(
        expect.objectContaining({ code: 'INCOMPATIBLE_CONVERSION_GROUPS' }),
      )
    }
    expect(() => convert(1, 'IRR', 'TOMAN', { registry: standard })).toThrow(
      expect.objectContaining({ code: 'INCOMPATIBLE_CONVERSION_GROUPS' }),
    )
  })

  it.each([
    ['10000', 'IRR', 'TOMAN', '1000'],
    ['1000', 'TOMAN', 'IRR', '10000'],
    ['15', 'IRR', 'TOMAN', '1.5'],
    ['1', 'IRR', 'TOMAN', '0.1'],
  ])('converts %s %s to %s exactly', (input, from, to, expected) => {
    const kit = createQuantityKit({ registry: legacy })
    const result = convert(input, from, to, { registry: legacy })
    expect(result.value).toEqual(parseNumber(expected))
    expect(result.exactness).toBe('exact')
    expect(kit.convert(input, from, to)).toEqual(result)
  })

  it('keeps independently selected ratios and optional aliases local', () => {
    const alternate = createStandardRegistry({
      catalogs: [
        createIranianRialTomanCatalog({
          legacyIrrAlias: true,
          rialsPerToman: '20',
          version: 'regional-ledger-v2',
        }),
      ],
    })

    expect(alternate.resolveUnit(isoIrr).id).toBe('currency.irr')
    expect(alternate.getAlias('TOMAN')).toBeUndefined()
    expect(
      convert('10000', 'IRR', 'currency.toman', { registry: alternate }).value,
    ).toEqual(parseNumber('500'))
    expect(
      convert('10000', 'IRR', 'TOMAN', { registry: legacy }).value,
    ).toEqual(parseNumber('1000'))
  })

  it('continues to reject conflicting aliases outside the opted-in profile', () => {
    const ordinary = createCurrencyCatalog(['IRR'])
    expect(() =>
      createQuantityKit({
        registry: standard,
        unitAliases: [['IRR', 'currency.rial']],
      }),
    ).toThrow(expect.objectContaining({ code: 'AMBIGUOUS_UNIT' }))
    expect(() =>
      createCatalogRegistry({
        catalogs: [ordinary, legacyProfile],
        aliases: [ordinary.dependencies![0]!.aliases![0]!],
      }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
    expect(() =>
      createCatalogRegistry({ catalogs: [ordinary, { ...legacyProfile }] }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
  })

  it('validates the boolean opt-in without reading an accessor', () => {
    expect(() =>
      createIranianRialTomanCatalog({
        legacyIrrAlias: 'yes',
      } as unknown as IranianRialTomanOptions),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }))
    expect(() =>
      createIranianRialTomanCatalog({
        get legacyIrrAlias(): boolean {
          throw new Error('Unexpected accessor call')
        },
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }))
  })
})

describe('equivalent ordinary currency selections', () => {
  const usdEur = createCurrencyCatalog(['USD', 'EUR'])
  const eurUsd = createCurrencyCatalog(['EUR', 'USD', 'EUR'])
  const eurGbp = createCurrencyCatalog(['EUR', 'GBP'])

  it('deduplicates independent selections irrespective of order and repeats', () => {
    expect(usdEur).not.toBe(eurUsd)
    const expected = createCatalogRegistry({ catalogs: [usdEur] }).listUnits()
    for (const catalogs of [
      [usdEur, eurUsd],
      [eurUsd, usdEur],
    ]) {
      const registry = createCatalogRegistry({ catalogs })
      expect(registry.listUnits()).toEqual(expected)
      expect(Object.isFrozen(registry)).toBe(true)
      expect(Object.isFrozen(registry.getUnit('currency.eur'))).toBe(true)
    }
    expect(
      createCatalogRegistry({
        catalogs: [createCurrencyCatalog([]), createCurrencyCatalog([])],
      }).listUnits(),
    ).toEqual([])
  })

  it('combines overlapping selections and the full catalog with subsets', () => {
    expect(
      createCatalogRegistry({ catalogs: [usdEur, eurGbp, eurUsd] }).listUnits(),
    ).toEqual(
      createCatalogRegistry({
        catalogs: [createCurrencyCatalog(['EUR', 'USD', 'GBP'])],
      }).listUnits(),
    )
    expect(
      createCatalogRegistry({
        catalogs: [usdEur, currencyCatalog, eurUsd, eurGbp],
      }).listUnits(),
    ).toEqual(
      createCatalogRegistry({ catalogs: [currencyCatalog] }).listUnits(),
    )
  })

  it('still rejects unmarked catalogs and conflicting monetary profiles', () => {
    const duplicate = expect.objectContaining({ code: 'DUPLICATE_DEFINITION' })
    expect(() =>
      createCatalogRegistry({ catalogs: [usdEur, { ...eurUsd }] }),
    ).toThrow(duplicate)
    expect(() =>
      createCatalogRegistry({
        catalogs: [
          createIranianRialTomanCatalog({ legacyIrrAlias: true }),
          createIranianRialTomanCatalog({
            legacyIrrAlias: true,
            rialsPerToman: '20',
            version: 'separate-policy',
          }),
        ],
      }),
    ).toThrow(duplicate)
  })
})
