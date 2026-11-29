import { describe, expect, it } from 'vitest'
import {
  convert,
  createQuantityKit,
  createUnitRegistry,
  isCanonicalUnitId,
  parseNumber,
  toDecimalString,
} from '../src/index.js'
import {
  createCatalogRegistry,
  type UnitCatalog,
} from '../src/catalog/index.js'
import { createStandardRegistry, standardCatalogs } from '../src/catalog/all.js'
import { massCatalog } from '../src/catalog/mass.js'
import { lengthCatalog } from '../src/catalog/length.js'
import {
  createUnitLocalizer,
  getUnitLocalization,
  getUnitName,
  type UnitLocalizationDefinition,
} from '../src/catalog/localization.js'

const full = createStandardRegistry()
const locales = ['fa-IR', 'en-US', 'en-GB'] as const

describe('standard catalog integrity', () => {
  it.each(standardCatalogs.map((catalog) => [catalog.id, catalog] as const))(
    'builds the %s family independently',
    (_id, catalog) => {
      const registry = createCatalogRegistry({ catalogs: [catalog] })
      expect(registry.listUnits().length).toBeGreaterThan(0)
      for (const unit of registry.listUnits())
        expect(full.getUnit(unit.id)).toEqual(unit)
    },
  )

  it('validates every unit, reference, exact round trip, and name in the combined registry', () => {
    const identities = new Set<string>()
    const groups = new Set<string>()
    const codes = new Set<string>()
    for (const unit of full.listUnits()) {
      expect(isCanonicalUnitId(unit.id)).toBe(true)
      expect(identities.has(unit.id)).toBe(false)
      identities.add(unit.id)
      groups.add(unit.group)
      const group = full.getGroup(unit.group)!
      const kind = full.getQuantityKind(unit.quantityKind)!
      expect(kind.dimension).toBeDefined()
      expect(group.quantityKind).toBe(kind.id)
      const reference = full.getUnit(group.referenceUnit)!
      expect(reference.group).toBe(group.id)
      expect(reference.exactness).toBe('exact')
      expect(reference.model).toEqual({
        type: 'multiplicative',
        factor: parseNumber(1),
      })
      expect(unit.provenance?.source, unit.id).toBeTruthy()
      expect(Object.isFrozen(unit.model)).toBe(true)

      for (const code of unit.standardCodes ?? []) {
        const key = code.scheme + ':' + code.code
        expect(codes.has(key)).toBe(false)
        codes.add(key)
        expect(full.resolveUnit(code).id).toBe(unit.id)
      }
      for (const locale of locales) {
        const names = getUnitLocalization(unit.id, locale)
        expect(names?.long.other).toBeTruthy()
        expect(names?.long.one).toBeTruthy()
        expect(Object.isFrozen(names?.long)).toBe(true)
      }

      const converted = convert(1, unit.id, reference.id, { registry: full })
      expect(converted.exactness).toBe(unit.exactness)
      expect(
        convert(converted.value, reference.id, unit.id, { registry: full })
          .value,
      ).toEqual(parseNumber(1))
      expect(JSON.parse(JSON.stringify(converted)).value).toEqual(
        converted.value,
      )
    }
    expect(identities.size).toBe(full.listUnits().length)
    expect(groups.size).toBeGreaterThanOrEqual(20)
  })

  it('resolves every declared alias without accepting ambiguous regional names', () => {
    for (const catalog of standardCatalogs) {
      for (const [alias, id] of catalog.aliases ?? [])
        expect(full.resolveUnit(alias).id).toBe(id)
    }
    for (const alias of [
      'ton',
      'gallon',
      'oz',
      'cup',
      'dollar',
      '$',
      'کیلوگرم',
    ]) {
      expect(() => full.resolveUnit(alias)).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    }
    expect(full.resolveUnit('mg').id).toBe('mass.milligram')
    expect(full.resolveUnit('Mg').id).toBe('mass.megagram')
    expect(full.resolveUnit('b').id).not.toBe(full.resolveUnit('B').id)
  })

  it('preserves the exact unit reference or conservative approximation for angles', () => {
    expect(
      convert(1, 'angle.degree', 'angle.arcminute', { registry: full }),
    ).toMatchObject({
      exactness: 'exact',
      value: parseNumber(60),
    })
    const radians = convert(1, 'angle.turn', 'angle.radian', { registry: full })
    expect(radians.exactness).toBe('approximate')
    expect(
      toDecimalString(radians.value, { decimalPlaces: 7, mode: 'half-up' }),
    ).toBe('6.2831853')
  })

  it('keeps independently built catalog registries and the empty core separate', () => {
    const one = createCatalogRegistry({
      catalogs: [massCatalog],
      aliases: [[25, 'mass.kilogram']],
    })
    const two = createCatalogRegistry({
      catalogs: [massCatalog],
      aliases: [['25', 'mass.gram']],
    })
    expect(one.resolveUnit(25).id).toBe('mass.kilogram')
    expect(two.resolveUnit('25').id).toBe('mass.gram')
    expect(() => one.resolveUnit('25')).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
    expect(createUnitRegistry().listUnits()).toEqual([])
    expect(() => createQuantityKit().resolveUnit('g')).toThrow(
      expect.objectContaining({ code: 'REGISTRY_REQUIRED' }),
    )
    expect(Object.isFrozen(massCatalog.units)).toBe(true)
    expect(Object.isFrozen(massCatalog.units?.[0]?.provenance)).toBe(true)
  })

  it('checks 96 seeded signed mass round trips using an independent rational expectation', () => {
    let state = 0x63297abc
    for (let index = 0; index < 96; index++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      const numerator = BigInt((state % 2001) - 1000)
      const denominator = BigInt(index + 1)
      const input = {
        numerator: String(numerator),
        denominator: String(denominator),
      }
      const expected = parseNumber({
        numerator: String(numerator),
        denominator: String(denominator * 1000n),
      })
      const change = convert(input, 'g', 'kg', { registry: full })
      expect(change.value).toEqual(expected)
      expect(
        convert(change.value, 'kg', 'g', { registry: full }).value,
      ).toEqual(parseNumber(input))
    }
  })
})

describe('catalog composition', () => {
  it('orders repeated dependencies and catalog input consistently', () => {
    const first = createCatalogRegistry({
      catalogs: [massCatalog, lengthCatalog, massCatalog],
    })
    const second = createCatalogRegistry({
      catalogs: [lengthCatalog, massCatalog],
    })
    expect(first.listUnits()).toEqual(second.listUnits())
    expect(createCatalogRegistry().listUnits()).toEqual([])
  })

  it('rejects distinct definitions with colliding catalog identifiers', () => {
    expect(() =>
      createCatalogRegistry({ catalogs: [massCatalog, { ...massCatalog }] }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
  })

  it('deduplicates shared kind identities and rejects conflicting definitions', () => {
    const kind = { id: 'shared', dimension: { mass: 1 } }
    const first = { id: 'first', quantityKinds: [kind] }
    const second = { id: 'second', quantityKinds: [kind] }
    expect(
      createCatalogRegistry({ catalogs: [first, second] }).getQuantityKind(
        'shared',
      ),
    ).toEqual(kind)
    expect(() =>
      createCatalogRegistry({
        catalogs: [
          first,
          { ...second, quantityKinds: [{ ...kind, dimension: { length: 1 } }] },
        ],
      }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
  })

  it('rejects canonical, alias, and standard mapping conflicts through existing registry validation', () => {
    const gram = full.getUnit('mass.gram')!
    for (const fields of [
      { units: [gram] },
      { aliases: [['g', 'mass.kilogram']] as const },
      { units: [{ ...gram, id: 'mass.conflicting-gram' }] },
    ]) {
      expect(() =>
        createCatalogRegistry({
          catalogs: [massCatalog, { id: 'conflict', ...fields }],
        }),
      ).toThrow()
    }
  })

  it('rejects circular dependencies and malformed catalog options', () => {
    const cyclic: { id: string; dependencies: UnitCatalog[] } = {
      id: 'cycle',
      dependencies: [],
    }
    cyclic.dependencies.push(cyclic)
    expect(() => createCatalogRegistry({ catalogs: [cyclic] })).toThrow(
      expect.objectContaining({ code: 'INVALID_REGISTRY' }),
    )
    expect(() =>
      createCatalogRegistry({ catalogs: [{ id: 'wrong identity' }] }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_REGISTRY' }))
    expect(() =>
      createCatalogRegistry({
        get catalogs(): never {
          throw new Error('Never invoke getters.')
        },
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_REGISTRY' }))
  })
})

describe('unit localization', () => {
  it.each([
    ['length.meter', 'en-US', '1', 'meter'],
    ['length.meter', 'EN-gb', '2', 'metres'],
    ['length.foot', 'en-US', '2', 'feet'],
    ['length.inch', 'en-GB', '2', 'inches'],
    ['volume.liter', 'en-GB', '2', 'litres'],
    ['area.square-meter', 'en-GB', '1', 'square metre'],
    ['area.square-foot', 'en-US', '2', 'square feet'],
    ['speed.kilometer-per-hour', 'en-GB', '2', 'kilometres per hour'],
    ['frequency.hertz', 'en-US', '2', 'hertz'],
    ['mass.kilogram', 'en-US', '1.0', 'kilograms'],
    ['mass.gram', 'fa', '2', 'گرم'],
    ['mass.kilogram', 'fa-IR', '2', 'کیلوگرم'],
    ['volume.milliliter', 'fa-IR', '2', 'میلی‌لیتر'],
    ['area.square-meter', 'fa-IR', '2', 'متر مربع'],
    ['currency.gbp-penny', 'en-GB', '2', 'pence'],
    ['currency.rial', 'fa-IR', '2', 'ریال'],
    ['currency.toman', 'fa-IR', '2', 'تومان'],
  ])('localizes %s to %s with value %s', (id, locale, value, expected) => {
    expect(getUnitName(id, { locale, value })).toBe(expected)
  })

  it('uses explicit fallbacks and keeps symbols separate from names', () => {
    expect(getUnitLocalization('inventory.carton', 'fa-IR')).toBeUndefined()
    expect(() => getUnitName('inventory.carton', { locale: 'fa-IR' })).toThrow(
      expect.objectContaining({ code: 'MISSING_UNIT_LOCALIZATION' }),
    )
    expect(getUnitName('inventory.carton', { fallback: 'id' })).toBe(
      'inventory.carton',
    )
    expect(
      getUnitName('inventory.carton', { fallback: 'symbol', symbol: 'ctn' }),
    ).toBe('ctn')
    expect(getUnitName('mass.kilogram', { display: 'symbol' })).toBe('kg')
    expect(() =>
      getUnitName('mass.kilogram', { value: '2', category: 'one' }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_UNIT_NAME_OPTIONS' }))
  })

  it('copies custom data and keeps custom locales isolated from the default localizer', () => {
    const names = { one: 'box', other: 'boxes' }
    const definition: UnitLocalizationDefinition = {
      unit: 'inventory.box',
      locale: 'en-gb',
      long: names,
      short: { other: 'bx' },
      symbol: 'BX',
    }
    const local = createUnitLocalizer([
      definition,
      {
        unit: 'inventory.box',
        locale: 'fr-CA',
        long: { one: 'boîte', other: 'boîtes' },
      },
    ])
    names.other = 'changed'
    expect(
      local.getUnitName('inventory.box', { locale: 'en-GB', value: 2 }),
    ).toBe('boxes')
    expect(
      local.getUnitName('inventory.box', { locale: 'en-gb', display: 'short' }),
    ).toBe('bx')
    expect(
      local.getUnitName('inventory.box', {
        locale: 'fr-ca',
        category: 'other',
      }),
    ).toBe('boîtes')
    expect(getUnitLocalization('inventory.box', 'en-GB')).toBeUndefined()
    expect(() => createUnitLocalizer([definition, definition])).toThrow(
      expect.objectContaining({ code: 'INVALID_UNIT_LOCALIZATION' }),
    )
  })
})
