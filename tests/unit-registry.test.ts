import { describe, expect, it } from 'vitest'
import {
  combineDimensions,
  dimensionsEqual,
  normalizeDimension,
} from '../src/dimensions/dimensions.js'
import { UNIT_LIMITS } from '../src/registry/limits.js'
import {
  createUnitRegistry,
  normalizeUnitForRegistry,
  resolveRegistryUnit,
  resolveUnit,
} from '../src/registry/registry.js'
import type {
  ConversionRelationship,
  UnitDefinition,
  UnitRegistry,
  UnitRegistryOptions,
} from '../src/registry/types.js'

function definitions() {
  return {
    quantityKinds: [
      { id: 'mass', dimension: { mass: 1, time: 0 } },
      { id: 'length', dimension: { length: 1 } },
    ],
    groups: [
      {
        id: 'mass-metric',
        quantityKind: 'mass',
        referenceUnit: 'mass.gram',
        coherentFactor: '1/1000',
      },
      {
        id: 'length-metric',
        quantityKind: 'length',
        referenceUnit: 'length.meter',
        coherentFactor: '1',
      },
    ],
    units: [
      {
        id: 'mass.kilogram',
        quantityKind: 'mass',
        group: 'mass-metric',
        model: { type: 'multiplicative', factor: '1000' },
        exactness: 'exact',
        standardCodes: [{ scheme: 'ucum', code: 'kg' }],
      },
      {
        id: 'mass.gram',
        quantityKind: 'mass',
        group: 'mass-metric',
        model: { type: 'multiplicative', factor: '5/5' },
        exactness: 'exact',
        prefixes: ['si'],
        symbol: 'g',
      },
      {
        id: 'mass.milligram',
        quantityKind: 'mass',
        group: 'mass-metric',
        model: { type: 'multiplicative', factor: '0.001' },
        exactness: 'exact',
        standardCodes: [{ scheme: 'ucum', code: 'mg' }],
        prefixed: true,
      },
      {
        id: 'mass.megagram',
        quantityKind: 'mass',
        group: 'mass-metric',
        model: { type: 'multiplicative', factor: '1000000' },
        exactness: 'exact',
        standardCodes: [{ scheme: 'ucum', code: 'Mg' }],
        prefixed: true,
      },
      {
        id: 'length.meter',
        quantityKind: 'length',
        group: 'length-metric',
        model: { type: 'multiplicative', factor: 1 },
        exactness: 'exact',
      },
    ],
  } satisfies UnitRegistryOptions
}

const exactOne = { numerator: '1', denominator: '1' }

describe('immutable unit registries', () => {
  it('normalizes definitions independently of ordered reference-unit declarations', () => {
    const registry = createUnitRegistry(definitions())
    expect(registry.getQuantityKind('mass')?.dimension).toEqual({ mass: 1 })
    expect(registry.getGroup('mass-metric')).toMatchObject({
      referenceUnit: 'mass.gram',
      coherentFactor: { numerator: '1', denominator: '1000' },
    })
    expect(registry.getUnit('mass.gram')?.model).toEqual({
      type: 'multiplicative',
      factor: exactOne,
    })
    expect(registry.listUnits()).toHaveLength(5)
    expect(registry.areUnitsCompatible('mass.gram', 'mass.kilogram')).toBe(true)
    expect(registry.areUnitsCompatible('mass.gram', 'length.meter')).toBe(false)
    expect(registry.getQuantityKind('missing')).toBeUndefined()
    expect(registry.getGroup('missing')).toBeUndefined()
    expect(registry.getRelationship('missing')).toBeUndefined()
    expect(registry.getUnit('mass.unknown-unit')).toBeUndefined()
    expect(createUnitRegistry().listUnits()).toEqual([])
  })

  it('copies nested domain, metadata, standard-code, dimension, and prefix inputs', () => {
    const dimension = { length: 1 }
    const provenance = {
      source: 'Example physical definition',
      version: '1',
      effectiveAt: '2026-01-01',
      note: 'Fixture',
    }
    const factor = { numerator: '2', denominator: '2' }
    const minimum = { numerator: '-1', denominator: '2' }
    const standard = { scheme: 'ucum', code: 'm' } as const
    const prefixes: ('si' | 'binary')[] = ['si']
    const registry = createUnitRegistry({
      quantityKinds: [{ id: 'length', dimension }],
      groups: [
        {
          id: 'length',
          quantityKind: 'length',
          referenceUnit: 'length.meter',
          domain: { maximum: '100' },
          provenance,
        },
      ],
      units: [
        {
          id: 'length.meter',
          quantityKind: 'length',
          group: 'length',
          model: { type: 'multiplicative', factor },
          exactness: 'exact',
          domain: { minimum },
          standardCodes: [standard],
          provenance,
          prefixes,
        },
      ],
    })
    dimension.length = 3
    provenance.version = '2'
    factor.numerator = '9'
    minimum.numerator = '-100'
    prefixes.push('binary')
    Reflect.set(standard, 'code', 'changed')

    const unit = registry.getUnit('length.meter')!
    expect(unit).toMatchObject({
      model: { type: 'multiplicative', factor: exactOne },
      domain: { minimum: { numerator: '-1', denominator: '2' } },
      provenance: { version: '1', effectiveAt: '2026-01-01' },
      prefixes: ['si'],
      standardCodes: [{ scheme: 'ucum', code: 'm' }],
    })
    expect(registry.getQuantityKind('length')?.dimension).toEqual({ length: 1 })
    for (const snapshot of [
      registry,
      registry.listUnits(),
      registry.getGroup('length'),
      registry.getGroup('length')?.domain,
      registry.getQuantityKind('length'),
      registry.getQuantityKind('length')?.dimension,
      unit,
      unit.model,
      unit.domain,
      unit.domain?.minimum,
      unit.provenance,
      unit.prefixes,
      unit.standardCodes,
      unit.standardCodes?.[0],
    ]) {
      expect(Object.isFrozen(snapshot)).toBe(true)
    }
    expect(JSON.parse(JSON.stringify(unit))).toEqual(unit)
  })

  it('extends registry snapshots and preserves the original', () => {
    const registry = createUnitRegistry(definitions())
    const unit = {
      id: 'application.part-mass',
      quantityKind: 'mass',
      group: 'mass-metric',
      model: { type: 'multiplicative', factor: '10' },
      exactness: 'exact',
      derivedFrom: ['mass.gram'],
    } as const
    const extended = registry.extend({
      units: [unit],
      aliases: [['PART', unit.id]],
    })
    const normalized = normalizeUnitForRegistry(registry, unit)
    expect(normalized).toEqual(extended.resolveUnit('PART'))
    expect(Object.isFrozen(normalized.derivedFrom)).toBe(true)
    expect(registry.getUnit(unit.id)).toBeUndefined()
    expect(registry.getAlias('PART')).toBeUndefined()
    expect(createUnitRegistry(definitions()).getUnit(unit.id)).toBeUndefined()
    expect(() => extended.extend({ units: [unit] })).toThrow(
      expect.objectContaining({ code: 'DUPLICATE_UNIT' }),
    )
    expect(extended.listUnits()).toHaveLength(6)
  })

  it('enforces registry size limits before reading oversized arrays', () => {
    const units = new Array<UnitDefinition>(UNIT_LIMITS.units + 1)
    expect(() => createUnitRegistry({ units })).toThrow(
      expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }),
    )
    expect(() =>
      createUnitRegistry(definitions()).extend({
        units: new Array<UnitDefinition>(UNIT_LIMITS.units),
      }),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }))
  })

  it('bounds standards code mappings independently of context schemas', () => {
    const registry = createUnitRegistry(definitions())
    const standardCodes = Array.from(
      { length: UNIT_LIMITS.standardCodesPerUnit + 1 },
      (_, index) => ({ scheme: 'ucum', code: `custom${index}` }),
    )
    expect(() =>
      normalizeUnitForRegistry(registry, {
        id: 'mass.custom',
        quantityKind: 'mass',
        group: 'mass-metric',
        model: { type: 'multiplicative', factor: 1 },
        exactness: 'exact',
        standardCodes,
      }),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }))
  })
})

describe('registry-backed unit resolution', () => {
  it('keeps numeric, exact string, case, and leading-zero aliases distinct', () => {
    const registry = createUnitRegistry({
      ...definitions(),
      aliases: [
        [25, 'mass.kilogram'],
        ['25', 'mass.gram'],
        ['025', 'mass.milligram'],
        [' وزن ', 'mass.megagram'],
        ['KG01', 'mass.kilogram'],
        ['kg01', 'mass.gram'],
        ['__proto__', 'mass.kilogram'],
        ['constructor', 'mass.gram'],
        ['mass.gram', 'mass.gram'],
        ['unregistered', 'mass.planned'],
      ],
    })
    expect(registry.resolveUnit(25).id).toBe('mass.kilogram')
    expect(registry.resolveUnit('25').id).toBe('mass.gram')
    expect(registry.resolveUnit('025').id).toBe('mass.milligram')
    expect(registry.resolveUnit(' وزن ').id).toBe('mass.megagram')
    expect(registry.resolveUnit('KG01').id).toBe('mass.kilogram')
    expect(registry.resolveUnit('kg01').id).toBe('mass.gram')
    expect(registry.resolveUnit('__proto__').id).toBe('mass.kilogram')
    expect(registry.resolveUnit('constructor').id).toBe('mass.gram')
    expect(resolveUnit('mass.gram', { registry }).id).toBe('mass.gram')
    expect(registry.getAlias('unregistered')).toBe('mass.planned')
    expect(registry.getAlias('وزن')).toBeUndefined()
    for (const reference of [
      'وزن',
      'unregistered',
      'mass.planned',
      'g',
      'kg',
      'ton',
      'dollar',
      '$',
    ]) {
      expect(() => registry.resolveUnit(reference)).toThrow(
        expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
      )
    }
  })

  it('resolves standards only with an explicit scheme and retains case', () => {
    const registry = createUnitRegistry(definitions()).extend({
      quantityKinds: [{ id: 'currency', dimension: {} }],
      groups: [
        { id: 'usd', quantityKind: 'currency', referenceUnit: 'currency.usd' },
      ],
      units: [
        {
          id: 'currency.usd',
          quantityKind: 'currency',
          group: 'usd',
          model: { type: 'multiplicative', factor: 1 },
          exactness: 'exact',
          standardCodes: [{ scheme: 'iso-4217', code: 'USD' }],
        },
      ],
    })
    expect(registry.resolveUnit({ scheme: 'ucum', code: 'mg' }).id).toBe(
      'mass.milligram',
    )
    expect(registry.resolveUnit({ scheme: 'ucum', code: 'Mg' }).id).toBe(
      'mass.megagram',
    )
    expect(registry.resolveUnit({ scheme: 'iso-4217', code: 'USD' }).id).toBe(
      'currency.usd',
    )
    expect(() => registry.resolveUnit({ scheme: 'ucum', code: 'MG' })).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
    expect(() =>
      registry.resolveUnit({ scheme: 'iso-4217', code: 'usd' }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_STANDARD_CODE' }))
    expect(() => registry.resolveUnit('USD')).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_UNIT' }),
    )
  })

  it('rejects alias conflicts with canonical units and existing aliases', () => {
    const base = definitions()
    const registry = createUnitRegistry({
      ...base,
      aliases: [
        ['gram', 'mass.gram'],
        ['mass.new', 'mass.gram'],
      ],
    })
    const ambiguous = expect.objectContaining({ code: 'AMBIGUOUS_UNIT' })
    expect(() =>
      createUnitRegistry({
        ...base,
        aliases: [['mass.gram', 'mass.kilogram']],
      }),
    ).toThrow(ambiguous)
    expect(() =>
      registry.extend({ units: [{ ...base.units[0]!, id: 'mass.new' }] }),
    ).toThrow(ambiguous)
    expect(() =>
      resolveRegistryUnit(registry, 'gram', () => 'mass.kilogram'),
    ).toThrow(ambiguous)
    expect(() =>
      resolveRegistryUnit(registry, 'mass.gram', () => 'mass.kilogram'),
    ).toThrow(ambiguous)
    expect(resolveRegistryUnit(registry, 'local', () => 'mass.gram').id).toBe(
      'mass.gram',
    )
    expect(resolveRegistryUnit(registry, 'gram', () => 'mass.gram').id).toBe(
      'mass.gram',
    )
    expect(() => registry.extend({ aliases: [['gram', 'mass.gram']] })).toThrow(
      expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }),
    )
    expect(() =>
      createUnitRegistry({
        aliases: [
          [0, 'mass.gram'],
          [-0, 'mass.gram'],
        ],
      }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
  })

  it('rejects missing and structurally forged registries', () => {
    const registry = createUnitRegistry(definitions())
    expect(() =>
      resolveUnit('mass.gram', { registry: { ...registry } }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_REGISTRY' }))
    expect(() =>
      resolveUnit('mass.gram', {} as { registry: UnitRegistry }),
    ).toThrow(expect.objectContaining({ code: 'REGISTRY_REQUIRED' }))
    expect(() =>
      resolveUnit(
        'mass.gram',
        undefined as unknown as { registry: UnitRegistry },
      ),
    ).toThrow(expect.objectContaining({ code: 'REGISTRY_REQUIRED' }))
  })
})

describe('registry validation', () => {
  it('rejects invalid records and ignores inherited definition values', () => {
    const accessor = {
      get units(): UnitDefinition[] {
        throw new Error('A registry must never invoke this getter.')
      },
    }
    for (const value of [
      null,
      [],
      accessor,
      { units: 'mass.gram' },
      { aliases: [25] },
      { aliases: [[' ', 'mass.gram']] },
    ]) {
      expect(() => createUnitRegistry(value as UnitRegistryOptions)).toThrow(
        expect.objectContaining({ code: 'INVALID_REGISTRY' }),
      )
    }
    const registry = createUnitRegistry(
      Object.create({ units: definitions().units }) as UnitRegistryOptions,
    )
    expect(registry.listUnits()).toEqual([])
  })

  it('rejects duplicate identifiers, unknown kinds, and inconsistent groups', () => {
    const source = definitions()
    const unit = source.units[0]!
    const kind = source.quantityKinds[0]!
    const group = source.groups[0]!
    expect(() =>
      createUnitRegistry({ ...source, units: [...source.units, unit] }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_UNIT' }))
    expect(() =>
      createUnitRegistry({ ...source, groups: [...source.groups, group] }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
    expect(() =>
      createUnitRegistry({
        ...source,
        quantityKinds: [...source.quantityKinds, kind],
      }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
    expect(() =>
      createUnitRegistry({
        ...source,
        groups: [{ ...group, referenceUnit: 'mass.planned' }],
        units: [unit],
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_GROUP' }))
    expect(() =>
      createUnitRegistry(source).extend({
        units: [{ ...unit, id: 'other.mass', quantityKind: 'unknown' }],
      }),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_QUANTITY_KIND' }))
    expect(() =>
      createUnitRegistry(source).extend({
        units: [{ ...unit, id: 'other.mass', group: 'unknown-group' }],
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_GROUP' }))
    expect(() =>
      createUnitRegistry(source).extend({
        units: [{ ...unit, id: 'other.mass', quantityKind: 'length' }],
      }),
    ).toThrow(expect.objectContaining({ code: 'INCOMPATIBLE_QUANTITY_KINDS' }))
    expect(() =>
      createUnitRegistry({
        ...source,
        groups: [{ ...group, referenceUnit: 'mass.kilogram' }],
        units: [unit],
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_GROUP' }))
  })

  it('validates conversion factors, exactness, bounds, and model types', () => {
    const base = createUnitRegistry(definitions())
    const unit = {
      id: 'mass.calibration',
      group: 'mass-metric',
      quantityKind: 'mass',
      exactness: 'exact',
      model: { type: 'multiplicative', factor: '10' },
    } as const
    const invalidCases = [
      [
        { model: { type: 'multiplicative', factor: 0 } },
        'INVALID_CONVERSION_FACTOR',
      ],
      [
        { model: { type: 'affine', scale: '-1', offset: '0' } },
        'INVALID_CONVERSION_FACTOR',
      ],
      [{ model: { type: 'shift', factor: '1' } }, 'INVALID_CONVERSION_MODEL'],
      [
        { model: { type: 'affine', scale: '1', offset: '1/0' } },
        'DIVISION_BY_ZERO',
      ],
      [{ exactness: 'verified' }, 'INVALID_UNIT_DEFINITION'],
      [
        { domain: { minimum: '2/3', maximum: '1/3' } },
        'INVALID_UNIT_DEFINITION',
      ],
      [{ prefixes: ['si', 'si'] }, 'INVALID_UNIT_DEFINITION'],
      [{ prefixes: ['si'], prefixed: true }, 'INVALID_UNIT_DEFINITION'],
      [{ id: 'mass.Bad-ID' }, 'INVALID_UNIT_DEFINITION'],
    ] as const
    for (const [changes, code] of invalidCases) {
      expect(() =>
        normalizeUnitForRegistry(base, { ...unit, ...changes }),
      ).toThrow(expect.objectContaining({ code }))
    }
    expect(
      normalizeUnitForRegistry(base, {
        ...unit,
        model: { type: 'affine', scale: '5/9', offset: '1/2' },
      }).model,
    ).toEqual({
      type: 'affine',
      scale: { numerator: '5', denominator: '9' },
      offset: { numerator: '1', denominator: '2' },
    })
  })

  it('rejects malformed or repeated standards mappings even within a single unit', () => {
    const source = definitions()
    const registry = createUnitRegistry(source)
    const unit = { ...source.units[0]!, id: 'mass.extra' } as const
    for (const standard of [
      { scheme: 'ucum', code: ' kg' },
      { scheme: 'iso-4217', code: 'usd' },
      { scheme: 'unknown', code: 'kg' },
    ]) {
      expect(() =>
        normalizeUnitForRegistry(registry, {
          ...unit,
          standardCodes: [standard],
        }),
      ).toThrow(expect.objectContaining({ code: 'INVALID_STANDARD_CODE' }))
    }
    const code = { scheme: 'ucum', code: 'g' }
    expect(() => normalizeUnitForRegistry(registry, unit)).toThrow(
      expect.objectContaining({ code: 'AMBIGUOUS_UNIT' }),
    )
    expect(() =>
      normalizeUnitForRegistry(registry, {
        ...unit,
        standardCodes: [code, code],
      }),
    ).toThrow(expect.objectContaining({ code: 'AMBIGUOUS_UNIT' }))
  })
})

describe('registered conversion relationships', () => {
  const reciprocal = {
    id: 'reciprocal-fixture',
    sourceGroup: 'mass-metric',
    targetGroup: 'length-metric',
    type: 'reciprocal',
    factor: '6/2',
    exactness: 'exact',
    reversible: true,
  } as const satisfies ConversionRelationship

  it('indexes direct relationships from either endpoint and freezes numeric and context metadata', () => {
    const parameter = { name: 'density', unit: 'mass.gram', positive: true }
    const forward = () => '1/4'
    const reverse = () => '4'
    const registry = createUnitRegistry({
      ...definitions(),
      relationships: [
        reciprocal,
        {
          id: 'context-fixture',
          sourceGroup: 'length-metric',
          targetGroup: 'mass-metric',
          exactness: 'approximate',
          type: 'contextual',
          operation: 'multiply',
          parameter,
          sourceDomain: { minimum: '0' },
        },
        {
          id: 'callback-fixture',
          sourceGroup: 'mass-metric',
          targetGroup: 'length-metric',
          exactness: 'exact',
          type: 'nonlinear',
          parameters: [parameter],
          forward,
          reverse,
        },
      ],
    })
    parameter.name = 'changed'
    const across = registry.findRelationships('mass-metric', 'length-metric')
    expect(registry.findRelationships('length-metric', 'mass-metric')).toBe(
      across,
    )
    expect(registry.findRelationships('length-metric', 'unknown')).toEqual([])
    expect(Object.isFrozen(across)).toBe(true)
    expect(across.map(({ id }) => id)).toEqual([
      'reciprocal-fixture',
      'context-fixture',
      'callback-fixture',
    ])
    expect(registry.getRelationship('reciprocal-fixture')).toMatchObject({
      factor: { numerator: '3', denominator: '1' },
    })
    const contextual = registry.getRelationship('context-fixture')
    const nonlinear = registry.getRelationship('callback-fixture')
    expect(contextual).toMatchObject({
      parameter: { name: 'density' },
      sourceDomain: { minimum: { numerator: '0', denominator: '1' } },
    })
    expect(nonlinear).toMatchObject({
      parameters: [{ name: 'density' }],
      forward,
      reverse,
    })
    if (contextual?.type !== 'contextual' || nonlinear?.type !== 'nonlinear')
      throw new Error('Expected registered model definitions.')
    for (const value of [
      contextual,
      contextual.parameter,
      contextual.sourceDomain,
      nonlinear,
      nonlinear.parameters,
      nonlinear.parameters?.[0],
    ]) {
      expect(Object.isFrozen(value)).toBe(true)
    }
  })

  it('rejects invalid callback schemas, endpoint declarations, and duplicate relationships', () => {
    const base = createUnitRegistry(definitions())
    const invalid = [
      { ...reciprocal, targetGroup: 'unknown-group' },
      { ...reciprocal, targetGroup: 'mass-metric' },
      { ...reciprocal, reversible: 'true' },
      {
        ...reciprocal,
        type: 'contextual',
        operation: 'sum',
        parameter: { name: 'density' },
      },
      {
        ...reciprocal,
        type: 'contextual',
        operation: 'divide',
        parameter: { name: 'density', unit: 'density.not-registered' },
      },
      { ...reciprocal, type: 'nonlinear', forward: 'do not execute this' },
      {
        ...reciprocal,
        type: 'nonlinear',
        forward: () => 1,
        parameters: [{ name: 'same' }, { name: 'same' }],
      },
      { ...reciprocal, type: 'unknown' },
    ]
    for (const relationship of invalid) {
      expect(() =>
        base.extend({
          relationships: [relationship as ConversionRelationship],
        }),
      ).toThrow(
        expect.objectContaining({ code: 'INVALID_CONVERSION_RELATIONSHIP' }),
      )
    }
    expect(() =>
      base.extend({ relationships: [reciprocal, reciprocal] }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_DEFINITION' }))
  })
})

describe('normalized physical dimensions', () => {
  it('normalizes all seven SI axes to a stable order and removes zeros', () => {
    const dimension = normalizeDimension({
      luminousIntensity: 7,
      amountOfSubstance: -6,
      temperature: 5,
      electricCurrent: -4,
      time: 3,
      mass: -2,
      length: 1,
    })
    expect(Object.keys(dimension)).toEqual([
      'length',
      'mass',
      'time',
      'electricCurrent',
      'temperature',
      'amountOfSubstance',
      'luminousIntensity',
    ])
    expect(
      dimensionsEqual(normalizeDimension({ time: -2, length: 1, mass: -0 }), {
        length: 1,
        time: -2,
      }),
    ).toBe(true)
    expect(dimensionsEqual({ length: 1 }, { time: 1 })).toBe(false)
    expect(normalizeDimension({ time: 0 })).toEqual({})
  })

  it('rejects malformed axes, out-of-range values, and accessors', () => {
    const invalid = [
      null,
      [],
      { imaginary: 1 },
      { [Symbol('axis')]: 1 },
      { length: undefined },
      { time: NaN },
      { mass: Infinity },
      { time: -1.5 },
      { mass: Number.MAX_SAFE_INTEGER + 1 },
      { time: UNIT_LIMITS.dimensionExponent + 1 },
      {
        get length() {
          throw new Error('Dimension validation must not invoke getters.')
        },
      },
    ]
    for (const dimension of invalid) {
      expect(() => normalizeDimension(dimension)).toThrow(
        expect.objectContaining({ code: 'INVALID_DIMENSION' }),
      )
    }
  })

  it('combines powers while allowing opposing exponents to cancel', () => {
    expect(
      combineDimensions([
        { dimension: { mass: 1 }, exponent: 1 },
        { dimension: { length: 1 }, exponent: 1 },
        { dimension: { time: 1 }, exponent: -2 },
      ]),
    ).toEqual({ length: 1, mass: 1, time: -2 })
    expect(
      combineDimensions([
        { dimension: { length: 32 }, exponent: 2 },
        { dimension: { length: 32 }, exponent: -2 },
      ]),
    ).toEqual({})
    expect(() =>
      combineDimensions([{ dimension: { length: 32 }, exponent: 2 }]),
    ).toThrow(expect.objectContaining({ code: 'INVALID_DIMENSION' }))
  })
})
