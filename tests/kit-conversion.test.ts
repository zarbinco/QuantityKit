import { describe, expect, it } from 'vitest'
import {
  createQuantityKit,
  createUnitRegistry,
  QuantityKitConversionError,
  toDecimalString,
  type UnitRegistry,
} from '../src/index.js'

const registry = createUnitRegistry({
  quantityKinds: [{ id: 'mass', dimension: { mass: 1 } }],
  groups: [
    { id: 'mass', quantityKind: 'mass', referenceUnit: 'mass.kilogram' },
  ],
  units: [
    {
      id: 'mass.gram',
      quantityKind: 'mass',
      group: 'mass',
      exactness: 'exact',
      model: { type: 'multiplicative', factor: '0.001' },
    },
    {
      id: 'mass.kilogram',
      quantityKind: 'mass',
      group: 'mass',
      exactness: 'exact',
      model: { type: 'multiplicative', factor: '1' },
    },
  ],
  aliases: [['G01', 'mass.gram']],
})

describe('registry-aware QuantityKit instances', () => {
  it('keeps existing aliases independent of membership and preserves exact key types', () => {
    const kit = createQuantityKit({
      registry,
      locale: 'fa-IR',
      unitAliases: [
        [25, 'mass.kilogram'],
        ['25', 'mass.gram'],
        ['025', 'mass.gram'],
        ['کیلو', 'mass.kilogram'],
        [' KG01 ', 'mass.kilogram'],
        ['pending', 'mass.unknown-unit'],
      ],
    })

    expect(kit.getUnitAlias('G01')).toBeUndefined()
    expect(kit.resolveUnit('G01').id).toBe('mass.gram')
    expect(kit.resolveUnit(25).id).toBe('mass.kilogram')
    expect(kit.resolveUnit('25').id).toBe('mass.gram')
    expect(kit.resolveUnit('025').id).toBe('mass.gram')
    expect(kit.resolveUnit('کیلو').id).toBe('mass.kilogram')
    expect(kit.resolveUnit(' KG01 ').id).toBe('mass.kilogram')
    expect(kit.getUnitAlias('pending')).toBe('mass.unknown-unit')
    for (const key of ['KG01', 'g01', 'pending']) {
      expect(() => kit.resolveUnit(key)).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    }
    expect(
      toDecimalString(
        kit.convert('۱٬۵۰۰', '25', 25, { inputLocale: 'fa-IR' }).value,
      ),
    ).toBe('1.5')
    expect(() => kit.convert('۱٬۵۰۰', '25', 25)).toThrow(
      expect.objectContaining({ code: 'INVALID_NUMERIC_INPUT' }),
    )
    expect(kit.spellNumber(2)).toBe('دو')
  })

  it('rejects attempts to shadow canonical and registry assignments with different targets', () => {
    for (const alias of ['mass.gram', 'G01']) {
      expect(() =>
        createQuantityKit({
          registry,
          unitAliases: [[alias, 'mass.kilogram']],
        }),
      ).toThrow(expect.objectContaining({ code: 'AMBIGUOUS_UNIT' }))
    }
    const same = createQuantityKit({
      registry,
      unitAliases: [
        ['G01', 'mass.gram'],
        ['mass.gram', 'mass.gram'],
      ],
    })
    expect(same.resolveUnit('G01').id).toBe('mass.gram')
  })

  it('can share one registry across isolated alias maps', () => {
    const first = createQuantityKit({
      registry,
      unitAliases: [[100, 'mass.gram']],
    })
    const second = createQuantityKit({
      registry,
      unitAliases: [[100, 'mass.kilogram']],
    })
    expect(first.resolveUnit(100).id).toBe('mass.gram')
    expect(second.resolveUnit(100).id).toBe('mass.kilogram')
    expect(registry.getAlias(100)).toBeUndefined()
  })

  it('keeps registry-free functionality and requires a registry only for unit operations', () => {
    const kit = createQuantityKit({
      locale: 'en-GB',
      unitAliases: [[25, 'mass.kilogram']],
    })
    expect(kit.spellNumber(101)).toBe('one hundred and one')
    expect(kit.getUnitAlias(25)).toBe('mass.kilogram')
    expect(() => kit.resolveUnit(25)).toThrow(
      expect.objectContaining({ code: 'REGISTRY_REQUIRED' }),
    )
    expect(() => kit.convert(1, 25, 25)).toThrow(
      expect.objectContaining({ code: 'REGISTRY_REQUIRED' }),
    )
  })

  it('authenticates supplied registries and does not invoke a registry option getter', () => {
    expect(() => createQuantityKit({ registry: {} as UnitRegistry })).toThrow(
      QuantityKitConversionError,
    )
    const options = {
      get registry(): never {
        throw new Error('The option getter must stay unevaluated.')
      },
    }
    expect(() => createQuantityKit(options)).toThrow(
      expect.objectContaining({ code: 'INVALID_REGISTRY' }),
    )
  })
})
