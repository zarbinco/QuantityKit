import { describe, expect, it } from 'vitest'
import { createStandardRegistry } from '../../src/catalog/all.js'
import {
  createUnitLocalizer,
  getUnitLocalization,
  getUnitName,
} from '../../src/catalog/localization.js'
import {
  BINARY_PREFIXES,
  convert,
  createCompoundUnit,
  createPrefixedUnit,
  parseNumber,
  SI_PREFIXES,
} from '../../src/index.js'
import type { RegisteredUnit } from '../../src/registry/types.js'

const registry = createStandardRegistry()

it('localizes a standard prefixed unit derived on demand', () => {
  const quettagram = createPrefixedUnit(
    registry,
    'mass.gram',
    {
      system: 'si',
      symbol: 'Q',
    },
    { id: 'mass.quettagram' },
  )
  const extended = registry.extend({ units: [quettagram] })

  expect(
    convert(1, quettagram.id, 'mass.gram', { registry: extended }).value,
  ).toEqual(parseNumber('1e30'))
  expect(getUnitName(quettagram.id)).toBe('quettagram')
  expect(getUnitName(quettagram.id, { locale: 'fa-IR' })).toBe('کوئتاگرم')
  expect(getUnitName(quettagram.id, { display: 'symbol' })).toBe('Qg')
})

describe('standard prefix names', () => {
  it.each([
    ['mass.quectogram', 'quectograms', 'quectograms', 'کوئکتوگرم', 'qg'],
    ['length.rontometer', 'rontometers', 'rontometres', 'رونتومتر', 'rm'],
    ['length.quettameter', 'quettameters', 'quettametres', 'کوئتامتر', 'Qm'],
    ['mass.milligram', 'milligrams', 'milligrams', 'میلی‌گرم', 'mg'],
    ['volume.nanoliter', 'nanoliters', 'nanolitres', 'نانولیتر', 'nL'],
    ['duration.attosecond', 'attoseconds', 'attoseconds', 'آتوثانیه', 'as'],
    [
      'energy.ronnawatt-hour',
      'ronnawatt-hours',
      'ronnawatt-hours',
      'روناوات‌ساعت',
      'RWh',
    ],
    ['pressure.quectobar', 'quectobars', 'quectobars', 'کوئکتوبار', 'qbar'],
    [
      'temperature-difference.quectokelvin',
      'quectokelvins of temperature difference',
      'quectokelvins of temperature difference',
      'کوئکتوکلوین اختلاف دما',
      'ΔqK',
    ],
    ['frequency.ronnahertz', 'ronnahertz', 'ronnahertz', 'روناهرتز', 'RHz'],
    ['electrical-resistance.kiloohm', 'kilohms', 'kilohms', 'کیلواهم', 'kΩ'],
    ['electrical-resistance.megaohm', 'megohms', 'megohms', 'مگااهم', 'MΩ'],
    [
      'digital-storage.quebibyte',
      'quebibytes',
      'quebibytes',
      'کوبی‌بایت',
      'QiB',
    ],
    [
      'data-transfer-rate.gibibit-per-second',
      'gibibits per second',
      'gibibits per second',
      'گیبی‌بیت بر ثانیه',
      'Gibit/s',
    ],
  ])(
    'uses the appropriate names and symbol for %s',
    (id, us, gb, fa, symbol) => {
      expect(getUnitName(id, { locale: 'en-US', value: 2 })).toBe(us)
      expect(getUnitName(id, { locale: 'en-GB', value: 2 })).toBe(gb)
      expect(getUnitName(id, { locale: 'fa-IR', value: 2 })).toBe(fa)
      expect(getUnitName(id, { display: 'symbol' })).toBe(symbol)
    },
  )

  it('retains the standard spellings of gram and kilogram', () => {
    expect(getUnitName('mass.gram')).toBe('gram')
    expect(getUnitName('mass.kilogram')).toBe('kilogram')
    expect(getUnitName('mass.kilogram', { display: 'symbol' })).toBe('kg')
    for (const id of ['mass.quettakilogram', 'mass.kilokilogram']) {
      expect(getUnitLocalization(id)).toBeUndefined()
    }
    expect(() =>
      createPrefixedUnit(
        registry,
        'mass.kilogram',
        { system: 'si', symbol: 'Q' },
        {
          id: 'mass.quettakilogram',
        },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_PREFIX' }))
  })

  it('limits synthesized names to documented standard identifiers and preserves custom overrides', () => {
    const proprietary = createPrefixedUnit(
      registry,
      'mass.gram',
      {
        system: 'si',
        symbol: 'Q',
      },
      { id: 'warehouse.quettagram' },
    )
    expect(getUnitLocalization(proprietary.id)).toBeUndefined()
    expect(() => getUnitName(proprietary.id)).toThrow(
      expect.objectContaining({ code: 'MISSING_UNIT_LOCALIZATION' }),
    )
    expect(
      getUnitName(proprietary.id, {
        fallback: 'symbol',
        symbol: proprietary.symbol!,
      }),
    ).toBe('Qg')
    expect(getUnitLocalization('temperature.quettacelsius')).toBeUndefined()
    expect(getUnitLocalization('area.square-quettayard')).toBeUndefined()
    expect(getUnitLocalization('length.kibimeter')).toBeUndefined()
    expect(getUnitLocalization('length.quettameter', 'fr-FR')).toBeUndefined()

    const localizer = createUnitLocalizer([
      {
        unit: proprietary.id,
        locale: 'en-US',
        long: { one: 'warehouse mass unit', other: 'warehouse mass units' },
      },
      {
        unit: 'mass.quettagram',
        locale: 'en-US',
        long: { other: 'company mass' },
      },
    ])
    expect(localizer.getUnitName(proprietary.id, { value: 2 })).toBe(
      'warehouse mass units',
    )
    expect(localizer.getUnitName('mass.quettagram')).toBe('company mass')
    expect(getUnitName('mass.quettagram')).toBe('quettagram')
    expect(localizer.getUnitName('mass.quettagram', { locale: 'fa-IR' })).toBe(
      'کوئتاگرم',
    )
  })
})

const linearCases = registry
  .listUnits()
  .filter(({ prefixes }) => prefixes?.includes('si'))
  .flatMap((base) => {
    const separator = base.id.indexOf('.') + 1
    const table = base.prefixes?.includes('binary')
      ? [...SI_PREFIXES, ...BINARY_PREFIXES]
      : SI_PREFIXES
    return table.map((prefix) => ({
      base,
      prefix,
      id: `${base.id.slice(0, separator)}${prefix.name}${base.id.slice(separator)}`,
    }))
  })

it('covers every declared standard base for 864 SI and 40 binary names and factors', () => {
  expect(
    linearCases.filter(({ prefix }) => prefix.system === 'si'),
  ).toHaveLength(864)
  expect(
    linearCases.filter(({ prefix }) => prefix.system === 'binary'),
  ).toHaveLength(40)

  const additions: RegisteredUnit[] = []
  for (const { id, base, prefix } of linearCases) {
    if (registry.getUnit(id) !== undefined) continue
    const identity =
      base.id === 'temperature-difference.kelvin'
        ? { id, symbol: `Δ${prefix.symbol}K` }
        : { id }
    additions.push(createPrefixedUnit(registry, base.id, prefix, identity))
  }
  const extended = registry.extend({ units: additions })
  for (const { id, base, prefix } of linearCases) {
    const expected =
      prefix.system === 'si'
        ? parseNumber(`1e${prefix.exponent}`)
        : parseNumber(2n ** BigInt(prefix.exponent))
    const result = convert(1, id, base.id, { registry: extended })
    expect(result.value, id).toEqual(expected)
    expect(result.exactness, id).toBe(base.exactness)
    expect(getUnitName(id, { display: 'symbol' }), id).toBe(
      extended.getUnit(id)?.symbol,
    )
    for (const locale of ['en-US', 'en-GB', 'fa-IR']) {
      const localized = getUnitLocalization(id, locale)
      expect(localized?.long.one, id).toBeTruthy()
      expect(localized?.long.other, id).toBeTruthy()
      expect(Object.isFrozen(localized?.long), id).toBe(true)
      if (locale === 'fa-IR')
        expect(localized?.long.one, id).toBe(localized?.long.other)
    }
  }
})

it('preserves exponent semantics and regional names for all 48 square and cubic prefixes', () => {
  const meterUnits = linearCases
    .filter(({ base }) => base.id === 'length.meter')
    .filter(({ id }) => registry.getUnit(id) === undefined)
    .map(({ id, prefix }) =>
      createPrefixedUnit(registry, 'length.meter', prefix, { id }),
    )
  const lengths = registry.extend({ units: meterUnits })
  const compounds = SI_PREFIXES.flatMap((prefix) => [
    {
      id: `area.square-${prefix.name}meter`,
      kind: 'area',
      power: 2,
      word: 'square',
      symbol: `${prefix.symbol}m²`,
      prefix,
    },
    {
      id: `volume.cubic-${prefix.name}meter`,
      kind: 'volume',
      power: 3,
      word: 'cubic',
      symbol: `${prefix.symbol}m³`,
      prefix,
    },
  ])
  expect(compounds).toHaveLength(48)
  const additions = compounds
    .filter(({ id }) => registry.getUnit(id) === undefined)
    .map(({ id, kind, power, symbol, prefix }) =>
      createCompoundUnit(lengths, {
        id,
        symbol,
        group: kind,
        quantityKind: kind,
        factors: [{ unit: `length.${prefix.name}meter`, exponent: power }],
      }),
    )
  const extended = lengths.extend({ units: additions })

  for (const { id, kind, power, word, symbol, prefix } of compounds) {
    const target = `${kind}.${word}-meter`
    expect(convert(1, id, target, { registry: extended }).value, id).toEqual(
      parseNumber(`1e${prefix.exponent * power}`),
    )
    expect(getUnitName(id, { locale: 'en-US', value: 1 }), id).toBe(
      `${word} ${prefix.name}meter`,
    )
    expect(getUnitName(id, { locale: 'en-GB', value: 2 }), id).toBe(
      `${word} ${prefix.name}metres`,
    )
    expect(getUnitName(id, { display: 'symbol' }), id).toBe(symbol)
  }
  expect(getUnitName('area.square-quectometer', { locale: 'fa-IR' })).toBe(
    'کوئکتومتر مربع',
  )
  expect(getUnitName('volume.cubic-quettameter', { locale: 'fa-IR' })).toBe(
    'کوئتامتر مکعب',
  )
})
