import { describe, expect, it } from 'vitest'
import {
  BINARY_PREFIXES,
  SI_PREFIXES,
  UNIT_LIMITS,
  convert,
  createCompoundUnit,
  createPrefixedUnit,
  createUnitRegistry,
} from '../src/index.js'
import type {
  CompoundUnitDefinition,
  CompoundUnitFactor,
  ConversionGroup,
  PhysicalDimension,
  PrefixSystem,
  QuantityKindDefinition,
  RegisteredUnit,
  UnitDefinition,
} from '../src/index.js'
import type { NumericInput } from '../src/numeric/types.js'

const kindsAndGroups: readonly (readonly [
  id: string,
  dimension: PhysicalDimension,
  referenceUnit: string,
  coherentFactor?: NumericInput,
])[] = [
  ['length', { length: 1 }, 'length.meter', 1],
  ['mass', { mass: 1 }, 'mass.kilogram', 1],
  ['duration', { time: 1 }, 'duration.second', 1],
  ['area', { length: 2 }, 'area.square-meter', 1],
  ['volume', { length: 3 }, 'volume.liter', '0.001'],
  ['speed', { length: 1, time: -1 }, 'speed.meter-per-second', 1],
  [
    'acceleration',
    { length: 1, time: -2 },
    'acceleration.meter-per-second-squared',
    1,
  ],
  ['density', { mass: 1, length: -3 }, 'density.kilogram-per-cubic-meter', 1],
  ['force', { mass: 1, length: 1, time: -2 }, 'force.newton', 1],
  ['power', { mass: 1, length: 2, time: -3 }, 'power.watt', 1],
  ['energy', { mass: 1, length: 2, time: -2 }, 'energy.joule', 1],
  ['torque', { mass: 1, length: 2, time: -2 }, 'torque.newton-meter', 1],
  ['ratio', {}, 'ratio.one', 1],
  ['absolute-temperature', { temperature: 1 }, 'temperature.kelvin', 1],
  [
    'temperature-difference',
    { temperature: 1 },
    'temperature.kelvin-difference',
    1,
  ],
  ['digital-storage', {}, 'data.bit'],
  ['packaging', {}, 'packaging.piece'],
]

function multiplier(
  id: string,
  quantityKind: string,
  factor: NumericInput = 1,
  metadata: Pick<
    UnitDefinition,
    | 'symbol'
    | 'prefixes'
    | 'prefixed'
    | 'domain'
    | 'provenance'
    | 'standardCodes'
  > = {},
): UnitDefinition {
  return {
    id,
    group: quantityKind,
    quantityKind,
    model: { type: 'multiplicative', factor },
    exactness: 'exact',
    ...metadata,
  }
}

const registry = createUnitRegistry({
  quantityKinds: kindsAndGroups.map(
    ([id, dimension]): QuantityKindDefinition => ({ id, dimension }),
  ),
  groups: kindsAndGroups.map(
    ([id, , referenceUnit, coherentFactor]): ConversionGroup => ({
      id,
      quantityKind: id,
      referenceUnit,
      ...(coherentFactor === undefined ? {} : { coherentFactor }),
    }),
  ),
  units: [
    ...kindsAndGroups.map(([id, , referenceUnit]) => {
      if (id === 'length') {
        return multiplier(referenceUnit, id, 1, {
          symbol: 'm',
          prefixes: ['si'],
          standardCodes: [{ scheme: 'ucum', code: 'm' }],
        })
      }
      if (id === 'mass')
        return multiplier(referenceUnit, id, 1, {
          symbol: 'kg',
          prefixed: true,
        })
      if (id === 'volume')
        return multiplier(referenceUnit, id, 1, {
          symbol: 'L',
          prefixes: ['si'],
        })
      return multiplier(referenceUnit, id)
    }),
    multiplier('mass.gram', 'mass', '0.001', { symbol: 'g', prefixes: ['si'] }),
    multiplier('duration.hour', 'duration', 3600),
    multiplier('volume.cubic-meter', 'volume', 1000),
    multiplier('data.byte', 'digital-storage', 8, {
      symbol: 'B',
      prefixes: ['si', 'binary'],
    }),
    multiplier('length.bounded', 'length', 2, {
      prefixes: ['si'],
      domain: { minimum: 1, maximum: 5 },
    }),
    {
      ...multiplier('length.measured', 'length', '1.25', {
        prefixes: ['si'],
        provenance: { source: 'Measured test reference' },
      }),
      exactness: 'approximate',
    },
    {
      ...multiplier('temperature.celsius', 'absolute-temperature'),
      model: { type: 'affine', scale: 1, offset: '273.15' },
    },
  ],
})

function exactFactor(unit: RegisteredUnit) {
  if (unit.model.type !== 'multiplicative')
    throw new Error('Expected a multiplicative unit.')
  return unit.model.factor
}

function exactValue(
  numerator: bigint | string,
  denominator: bigint | string = '1',
) {
  return { numerator: String(numerator), denominator: String(denominator) }
}

describe('unit prefix definitions', () => {
  const siSymbols = [
    'q',
    'r',
    'y',
    'z',
    'a',
    'f',
    'p',
    'n',
    'μ',
    'm',
    'c',
    'd',
    'da',
    'h',
    'k',
    'M',
    'G',
    'T',
    'P',
    'E',
    'Z',
    'Y',
    'R',
    'Q',
  ]
  const siNames = [
    'quecto',
    'ronto',
    'yocto',
    'zepto',
    'atto',
    'femto',
    'pico',
    'nano',
    'micro',
    'milli',
    'centi',
    'deci',
    'deca',
    'hecto',
    'kilo',
    'mega',
    'giga',
    'tera',
    'peta',
    'exa',
    'zetta',
    'yotta',
    'ronna',
    'quetta',
  ]
  const siExponents = [
    -30, -27, -24, -21, -18, -15, -12, -9, -6, -3, -2, -1, 1, 2, 3, 6, 9, 12,
    15, 18, 21, 24, 27, 30,
  ]
  const binarySymbols = [
    'Ki',
    'Mi',
    'Gi',
    'Ti',
    'Pi',
    'Ei',
    'Zi',
    'Yi',
    'Ri',
    'Qi',
  ]
  const binaryNames = [
    'kibi',
    'mebi',
    'gibi',
    'tebi',
    'pebi',
    'exbi',
    'zebi',
    'yobi',
    'robi',
    'quebi',
  ]

  it('provides every SI prefix and its exact BIPM factor', () => {
    expect(SI_PREFIXES.map(({ symbol }) => symbol)).toEqual(siSymbols)
    expect(SI_PREFIXES.map(({ name }) => name)).toEqual(siNames)
    expect(SI_PREFIXES.map(({ exponent }) => exponent)).toEqual(siExponents)
    expect(SI_PREFIXES.map(({ factor }) => factor)).toEqual(
      siExponents.map((power) =>
        power < 0
          ? exactValue(1n, `1${'0'.repeat(-power)}`)
          : exactValue(`1${'0'.repeat(power)}`),
      ),
    )

    for (const [index, symbol] of siSymbols.entries()) {
      const unit = createPrefixedUnit(
        registry,
        'length.meter',
        { system: 'si', symbol },
        { id: 'length.derived' },
      )
      expect(unit.symbol).toBe(`${symbol}m`)
      expect(exactFactor(unit)).toEqual(SI_PREFIXES[index]?.factor)
    }
  })

  it('provides every IEC binary prefix from kibi through quebi', () => {
    expect(BINARY_PREFIXES.map(({ symbol }) => symbol)).toEqual(binarySymbols)
    expect(BINARY_PREFIXES.map(({ name }) => name)).toEqual(binaryNames)
    for (const [index, symbol] of binarySymbols.entries()) {
      const power = index + 1
      expect(BINARY_PREFIXES[index]).toMatchObject({
        system: 'binary',
        exponent: 10 * power,
        factor: exactValue(1024n ** BigInt(power)),
      })
      const unit = createPrefixedUnit(
        registry,
        'data.byte',
        { system: 'binary', symbol },
        { id: 'data.derived' },
      )
      expect(unit.symbol).toBe(`${symbol}B`)
      expect(exactFactor(unit)).toEqual(exactValue(8n * 1024n ** BigInt(power)))
    }
  })

  it('freezes both tables, their entries, and their exact factors', () => {
    for (const table of [SI_PREFIXES, BINARY_PREFIXES]) {
      expect(Object.isFrozen(table)).toBe(true)
      for (const entry of table) {
        expect(Object.isFrozen(entry)).toBe(true)
        expect(Object.isFrozen(entry.factor)).toBe(true)
      }
    }
  })
})

describe('prefixed unit construction', () => {
  it('uses gram as the mass prefix base and kilogram as the reference', () => {
    const units = [
      createPrefixedUnit(
        registry,
        'mass.gram',
        { system: 'si', symbol: 'm' },
        { id: 'mass.milligram' },
      ),
      createPrefixedUnit(
        registry,
        'mass.gram',
        { system: 'si', symbol: 'k' },
        { id: 'mass.metric-kilogram' },
      ),
      createPrefixedUnit(
        registry,
        'mass.gram',
        { system: 'si', symbol: 'M' },
        { id: 'mass.megagram' },
      ),
    ]
    const extended = registry.extend({ units })
    expect(
      convert(1, 'mass.milligram', 'mass.gram', { registry: extended }).value,
    ).toEqual(exactValue(1n, 1000n))
    expect(
      convert(1, 'mass.metric-kilogram', 'mass.gram', { registry: extended })
        .value,
    ).toEqual(exactValue(1000n))
    expect(
      convert(1, 'mass.megagram', 'mass.gram', { registry: extended }).value,
    ).toEqual(exactValue(1000000n))
    expect(registry.getUnit('mass.milligram')).toBeUndefined()
  })

  it.each([
    ['si', 'k', '1000'],
    ['binary', 'Ki', '1024'],
    ['si', 'M', '1000000'],
    ['binary', 'Mi', '1048576'],
  ] as const)(
    'applies the %s %s prefix independently of the other family',
    (system, symbol, bytes) => {
      const unit = createPrefixedUnit(
        registry,
        'data.byte',
        { system, symbol },
        { id: 'data.derived' },
      )
      const extended = registry.extend({ units: [unit] })
      expect(
        convert(1, 'data.derived', 'data.byte', { registry: extended }).value,
      ).toEqual(exactValue(bytes))
    },
  )

  it.each(['μ', 'µ'])(
    'accepts the explicit micro symbol %s and emits Greek mu by default',
    (symbol) => {
      const unit = createPrefixedUnit(
        registry,
        'volume.liter',
        { system: 'si', symbol },
        { id: 'volume.microliter' },
      )
      expect(unit.symbol).toBe('μL')
      expect(exactFactor(unit)).toEqual(exactValue(1n, 1000000n))
    },
  )

  it('translates local domain bounds and preserves their inclusive behavior', () => {
    const unit = createPrefixedUnit(
      registry,
      'length.bounded',
      { system: 'si', symbol: 'h' },
      { id: 'length.hectobounded' },
    )
    expect(unit.domain).toEqual({
      minimum: exactValue(1n, 100n),
      maximum: exactValue(1n, 20n),
    })
    const extended = registry.extend({ units: [unit] })
    expect(
      convert('0.05', unit.id, 'length.meter', { registry: extended }).value,
    ).toEqual(exactValue(10n))
    expect(() =>
      convert('0.051', unit.id, 'length.meter', { registry: extended }),
    ).toThrow(expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }))
  })

  it('keeps approximation and base lineage when adding an exact prefix', () => {
    const unit = createPrefixedUnit(
      registry,
      'length.measured',
      { system: 'si', symbol: 'c' },
      { id: 'length.centimeasured' },
    )
    expect(unit).toMatchObject({
      exactness: 'approximate',
      derivedFrom: ['length.measured'],
      provenance: { source: 'Measured test reference' },
    })
    expect(Object.isFrozen(unit)).toBe(true)
    expect(Object.isFrozen(unit.derivedFrom)).toBe(true)
    expect(exactFactor(unit)).toEqual(exactValue(1n, 80n))
  })

  it('validates and snapshots explicit derived metadata', () => {
    const input = {
      id: 'length.centimeter',
      symbol: 'cm (local)',
      standardCodes: [{ scheme: 'ucum' as const, code: 'cm' }],
      provenance: { source: 'Local definitions' },
    }
    const unit = createPrefixedUnit(
      registry,
      'length.meter',
      { system: 'si', symbol: 'c' },
      input,
    )
    input.standardCodes[0]!.code = 'changed'
    input.provenance.source = 'changed'
    expect(unit).toMatchObject({
      symbol: 'cm (local)',
      standardCodes: [{ scheme: 'ucum', code: 'cm' }],
      provenance: { source: 'Local definitions' },
    })
    expect(Object.isFrozen(unit.standardCodes?.[0])).toBe(true)
    expect(Object.isFrozen(unit.provenance)).toBe(true)
  })

  it.each([
    ['length.meter', 'si', 'unknown'],
    ['length.meter', 'si', 'u'],
    ['length.meter', 'si', 'K'],
    ['length.meter', 'si', ' k'],
    ['data.byte', 'binary', 'ki'],
    ['data.byte', 'binary', 'M'],
    ['length.meter', 'binary', 'Ki'],
    ['mass.kilogram', 'si', 'm'],
    ['temperature.celsius', 'si', 'm'],
    ['duration.second', 'si', 'm'],
  ] as const)('rejects %s with the %s symbol %s', (unit, system, symbol) => {
    expect(() =>
      createPrefixedUnit(
        registry,
        unit,
        { system, symbol },
        { id: 'test.derived' },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_PREFIX' }))
  })

  it('rejects prefixing a generated unit even when its identity is new', () => {
    const millimeter = createPrefixedUnit(
      registry,
      'length.meter',
      { system: 'si', symbol: 'm' },
      { id: 'length.millimeter' },
    )
    const extended = registry.extend({ units: [millimeter] })
    expect(() =>
      createPrefixedUnit(
        extended,
        'length.millimeter',
        { system: 'si', symbol: 'm' },
        { id: 'length.millimillimeter' },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_PREFIX' }))
  })

  it('rejects a conflicting canonical identity', () => {
    expect(() =>
      createPrefixedUnit(
        registry,
        'mass.gram',
        { system: 'si', symbol: 'k' },
        { id: 'mass.kilogram' },
      ),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_UNIT' }))
  })

  it('requires a registered canonical base and valid argument objects', () => {
    expect(() =>
      createPrefixedUnit(
        registry,
        'm',
        { system: 'si', symbol: 'k' },
        { id: 'length.kilometer' },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_UNIT' }))
    expect(() =>
      createPrefixedUnit(
        registry,
        'a'.repeat(UNIT_LIMITS.identifierLength + 1),
        { system: 'si', symbol: 'k' },
        { id: 'length.kilometer' },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_UNIT' }))
    expect(() =>
      createPrefixedUnit(registry, 'length.meter', null as never, {
        id: 'length.kilometer',
      }),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_PREFIX' }))
    expect(() =>
      createPrefixedUnit(
        registry,
        'length.meter',
        { system: 'unrecognized' as PrefixSystem, symbol: 'k' },
        { id: 'length.kilometer' },
      ),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_PREFIX' }))
    expect(() =>
      createPrefixedUnit(
        registry,
        'length.meter',
        { system: 'si', symbol: 'k' },
        [] as never,
      ),
    ).toThrow(expect.objectContaining({ code: 'INVALID_UNIT_DEFINITION' }))
  })
  it.each(['minimum', 'maximum'] as const)(
    'scales an isolated %s domain bound',
    (side) => {
      const bounded = registry.extend({
        units: [
          multiplier('length.one-bound', 'length', 1, {
            prefixes: ['si'],
            domain: { [side]: -5 },
          }),
        ],
      })
      const unit = createPrefixedUnit(
        bounded,
        'length.one-bound',
        { system: 'si', symbol: 'c' },
        { id: 'length.scaled' },
      )
      expect(unit.domain).toEqual({ [side]: exactValue(-500n) })
    },
  )
})

describe('compound unit construction', () => {
  const compoundRegistry = registry.extend({
    units: [
      createPrefixedUnit(
        registry,
        'length.meter',
        { system: 'si', symbol: 'c' },
        { id: 'length.centimeter' },
      ),
      createPrefixedUnit(
        registry,
        'length.meter',
        { system: 'si', symbol: 'm' },
        { id: 'length.millimeter' },
      ),
      createPrefixedUnit(
        registry,
        'length.meter',
        { system: 'si', symbol: 'k' },
        { id: 'length.kilometer' },
      ),
      createPrefixedUnit(
        registry,
        'volume.liter',
        { system: 'si', symbol: 'm' },
        { id: 'volume.milliliter' },
      ),
    ],
  })

  const cases: readonly (readonly [
    name: string,
    kind: string,
    components: readonly (readonly [unit: string, exponent: number])[],
    target: string,
    numerator: string,
    denominator: string,
  ])[] = [
    [
      'square kilometer',
      'area',
      [['length.kilometer', 2]],
      'area.square-meter',
      '1000000',
      '1',
    ],
    [
      'square centimeter',
      'area',
      [['length.centimeter', 2]],
      'area.square-meter',
      '1',
      '10000',
    ],
    [
      'cubic centimeter',
      'volume',
      [['length.centimeter', 3]],
      'volume.cubic-meter',
      '1',
      '1000000',
    ],
    [
      'cubic millimeter',
      'volume',
      [['length.millimeter', 3]],
      'volume.cubic-meter',
      '1',
      '1000000000',
    ],
    [
      'kilometer per hour',
      'speed',
      [
        ['length.kilometer', 1],
        ['duration.hour', -1],
      ],
      'speed.meter-per-second',
      '5',
      '18',
    ],
    [
      'kilometer per hour squared',
      'acceleration',
      [
        ['length.kilometer', 1],
        ['duration.hour', -2],
      ],
      'acceleration.meter-per-second-squared',
      '1',
      '12960',
    ],
    [
      'gram per milliliter',
      'density',
      [
        ['mass.gram', 1],
        ['volume.milliliter', -1],
      ],
      'density.kilogram-per-cubic-meter',
      '1000',
      '1',
    ],
    [
      'kilogram meter per second squared',
      'force',
      [
        ['mass.kilogram', 1],
        ['length.meter', 1],
        ['duration.second', -2],
      ],
      'force.newton',
      '1',
      '1',
    ],
    [
      'watt hour',
      'energy',
      [
        ['power.watt', 1],
        ['duration.hour', 1],
      ],
      'energy.joule',
      '3600',
      '1',
    ],
    [
      'newton kilometer as energy',
      'energy',
      [
        ['force.newton', 1],
        ['length.kilometer', 1],
      ],
      'energy.joule',
      '1000',
      '1',
    ],
    [
      'newton kilometer as torque',
      'torque',
      [
        ['force.newton', 1],
        ['length.kilometer', 1],
      ],
      'torque.newton-meter',
      '1000',
      '1',
    ],
    [
      'meter divided by meter',
      'ratio',
      [
        ['length.meter', 1],
        ['length.meter', -1],
      ],
      'ratio.one',
      '1',
      '1',
    ],
    [
      'kilometer divided by meter',
      'ratio',
      [
        ['length.kilometer', 1],
        ['length.meter', -1],
      ],
      'ratio.one',
      '1000',
      '1',
    ],
    [
      'repeated meter factors',
      'area',
      [
        ['length.meter', 1],
        ['length.meter', 1],
      ],
      'area.square-meter',
      '1',
      '1',
    ],
    [
      'kelvin difference',
      'temperature-difference',
      [['temperature.kelvin-difference', 1]],
      'temperature.kelvin-difference',
      '1',
      '1',
    ],
  ]

  it.each(cases)(
    'converts the %s through its declared reference basis',
    (_name, kind, entries, target, numerator, denominator) => {
      const unit = createCompoundUnit(compoundRegistry, {
        id: 'test.derived',
        group: kind,
        quantityKind: kind,
        factors: entries.map(([unit, exponent]) => ({ unit, exponent })),
      })
      const extended = compoundRegistry.extend({ units: [unit] })
      expect(convert(1, unit.id, target, { registry: extended }).value).toEqual(
        exactValue(numerator, denominator),
      )
      expect(
        convert(exactValue(numerator, denominator), target, unit.id, {
          registry: extended,
        }).value,
      ).toEqual(exactValue(1n))
    },
  )

  it.each([
    ['area', 'length.centimeter', 2, 'area.square-meter', 1, '10000'],
    ['volume', 'length.centimeter', 3, 'volume.cubic-meter', 1, '1000000'],
  ] as const)(
    'raises the prefix with its exponent in a %s conversion',
    (kind, component, exponent, reference, value, expected) => {
      const derived = createCompoundUnit(compoundRegistry, {
        id: 'test.derived',
        quantityKind: kind,
        group: kind,
        factors: [{ unit: component, exponent }],
      })
      const registry = compoundRegistry.extend({ units: [derived] })
      expect(convert(value, reference, derived.id, { registry }).value).toEqual(
        exactValue(expected),
      )
    },
  )

  it('converts 36 kilometers per hour to 10 meters per second', () => {
    const derived = createCompoundUnit(compoundRegistry, {
      id: 'speed.kilometer-per-hour',
      quantityKind: 'speed',
      group: 'speed',
      factors: [
        { unit: 'length.kilometer', exponent: 1 },
        { unit: 'duration.hour', exponent: -1 },
      ],
    })
    const registry = compoundRegistry.extend({ units: [derived] })
    expect(
      convert(36, derived.id, 'speed.meter-per-second', { registry }).value,
    ).toEqual(exactValue(10n))
  })

  it('keeps energy and torque distinct even when their compound dimensions match', () => {
    const factors = [
      { unit: 'force.newton', exponent: 1 },
      { unit: 'length.meter', exponent: 1 },
    ]
    const energy = createCompoundUnit(compoundRegistry, {
      id: 'energy.newton-meter',
      quantityKind: 'energy',
      group: 'energy',
      factors,
    })
    const torque = createCompoundUnit(compoundRegistry, {
      id: 'torque.derived',
      quantityKind: 'torque',
      group: 'torque',
      factors,
    })
    const extended = compoundRegistry.extend({ units: [energy, torque] })
    expect(extended.areUnitsCompatible(energy.id, torque.id)).toBe(false)
    expect(() =>
      convert(1, energy.id, torque.id, { registry: extended }),
    ).toThrow()
  })

  it('preserves provenance and approximation when combining measured units', () => {
    const factors = [{ unit: 'length.measured', exponent: 2 }]
    const provenance = { source: 'Square measured length' }
    const unit = createCompoundUnit(compoundRegistry, {
      id: 'area.measured',
      quantityKind: 'area',
      group: 'area',
      factors,
      provenance,
    })
    factors.length = 0
    provenance.source = 'changed'
    expect(unit).toMatchObject({
      exactness: 'approximate',
      derivedFrom: ['length.measured'],
      provenance: { source: 'Square measured length' },
    })
    expect(exactFactor(unit)).toEqual(exactValue(25n, 16n))
    expect(Object.isFrozen(unit)).toBe(true)
    expect(Object.isFrozen(unit.derivedFrom)).toBe(true)
    expect(compoundRegistry.getUnit('area.measured')).toBeUndefined()
  })

  it.each([
    [
      'a group from a different kind',
      'length',
      'volume',
      [{ unit: 'length.meter', exponent: 1 }],
      'INCOMPATIBLE_QUANTITY_KINDS',
    ],
    [
      'a mismatched dimensional vector',
      'length',
      'length',
      [{ unit: 'length.meter', exponent: 2 }],
      'INCOMPATIBLE_DIMENSIONS',
    ],
    [
      'a target group without a coherent factor',
      'packaging',
      'packaging',
      [{ unit: 'ratio.one', exponent: 1 }],
      'INVALID_COMPOUND_UNIT',
    ],
  ] as const)('rejects %s', (_description, kind, group, factors, code) => {
    expect(() =>
      createCompoundUnit(compoundRegistry, {
        id: 'test.derived',
        quantityKind: kind,
        group,
        factors,
      }),
    ).toThrow(expect.objectContaining({ code }))
  })

  it.each([
    ['temperature.celsius', 'absolute-temperature', 'INVALID_COMPOUND_UNIT'],
    ['length.bounded', 'length', 'INVALID_COMPOUND_UNIT'],
    ['packaging.piece', 'ratio', 'INVALID_COMPOUND_UNIT'],
    ['length.unknown', 'length', 'UNKNOWN_UNIT'],
  ] as const)(
    'rejects unsupported or unknown component %s',
    (unit, kind, code) => {
      expect(() =>
        createCompoundUnit(compoundRegistry, {
          id: 'test.derived',
          quantityKind: kind,
          group: kind,
          factors: [{ unit, exponent: 1 }],
        }),
      ).toThrow(expect.objectContaining({ code }))
    },
  )

  it('rejects groups with a reference domain restriction', () => {
    const restricted = compoundRegistry.extend({
      groups: [
        {
          id: 'positive-length',
          quantityKind: 'length',
          referenceUnit: 'length.positive-meter',
          coherentFactor: 1,
          domain: { minimum: 0 },
        },
      ],
      units: [
        {
          ...multiplier('length.positive-meter', 'length'),
          group: 'positive-length',
        },
      ],
    })
    for (const [group, source] of [
      ['positive-length', 'length.meter'],
      ['length', 'length.positive-meter'],
    ] as const) {
      expect(() =>
        createCompoundUnit(restricted, {
          id: 'length.derived',
          quantityKind: 'length',
          group,
          factors: [{ unit: source, exponent: 1 }],
        }),
      ).toThrow(expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }))
    }
  })

  it.each([
    0,
    -0,
    0.5,
    Number.POSITIVE_INFINITY,
    Number.NaN,
    Number.MAX_SAFE_INTEGER + 1,
  ])('rejects invalid exponent %s', (exponent) => {
    expect(() =>
      createCompoundUnit(compoundRegistry, {
        id: 'test.derived',
        quantityKind: 'length',
        group: 'length',
        factors: [{ unit: 'length.meter', exponent }],
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }))
  })

  it('bounds individual exponents, merged exponents, and the number of factors', () => {
    const { compoundFactors, arithmeticExponent } = UNIT_LIMITS
    const ratio = (factors: readonly CompoundUnitFactor[]) =>
      createCompoundUnit(compoundRegistry, {
        id: 'ratio.derived',
        group: 'ratio',
        quantityKind: 'ratio',
        factors,
      })
    expect(() =>
      ratio([{ unit: 'length.meter', exponent: arithmeticExponent + 1 }]),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }))
    expect(() =>
      ratio([
        { unit: 'length.meter', exponent: arithmeticExponent },
        { unit: 'length.meter', exponent: 1 },
        { unit: 'length.kilometer', exponent: -arithmeticExponent },
        { unit: 'length.kilometer', exponent: -1 },
      ]),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }))
    expect(() =>
      ratio(
        Array.from({ length: compoundFactors + 1 }, () => ({
          unit: 'ratio.one',
          exponent: 1,
        })),
      ),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_LIMIT_EXCEEDED' }))
    expect(
      exactFactor(
        ratio([
          { unit: 'length.kilometer', exponent: arithmeticExponent },
          { unit: 'length.meter', exponent: -arithmeticExponent },
        ]),
      ),
    ).toEqual(exactValue(1000n ** BigInt(arithmeticExponent)))
  })

  it('preserves numeric intermediate limits during exponentiation', () => {
    const huge = compoundRegistry.extend({
      units: [multiplier('ratio.large', 'ratio', '1e1024')],
    })
    expect(() =>
      createCompoundUnit(huge, {
        id: 'ratio.derived',
        quantityKind: 'ratio',
        group: 'ratio',
        factors: [{ unit: 'ratio.large', exponent: 16 }],
      }),
    ).toThrow(expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' }))
  })

  it('rejects missing factors, malformed entries, and accessors without evaluating them', () => {
    const def: CompoundUnitDefinition = {
      id: 'ratio.derived',
      quantityKind: 'ratio',
      group: 'ratio',
      factors: [],
    }
    expect(() => createCompoundUnit(compoundRegistry, def)).toThrow(
      expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }),
    )
    expect(() =>
      createCompoundUnit(compoundRegistry, {
        ...def,
        factors: [null as never],
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }))
    expect(() =>
      createCompoundUnit(compoundRegistry, {
        ...def,
        factors: [
          {
            get unit(): string {
              throw new Error('Compound factor getter must not run.')
            },
            exponent: 1,
          },
        ],
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }))
  })

  it('rejects malformed definitions and unregistered quantity kinds', () => {
    expect(() => createCompoundUnit(compoundRegistry, null as never)).toThrow(
      expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }),
    )
    expect(() =>
      createCompoundUnit(compoundRegistry, {
        id: 'test.derived',
        quantityKind: 'unregistered',
        group: 'ratio',
        factors: [{ unit: 'ratio.one', exponent: 1 }],
      }),
    ).toThrow(expect.objectContaining({ code: 'UNKNOWN_QUANTITY_KIND' }))
  })

  it('requires its own well-formed kind and group fields', () => {
    const ownFields = {
      id: 'ratio.derived',
      group: 'ratio',
      factors: [{ unit: 'ratio.one', exponent: 1 }],
    }
    const inheritedKind = Object.assign(
      Object.create({ quantityKind: 'ratio' }),
      ownFields,
    ) as CompoundUnitDefinition
    expect(() => createCompoundUnit(compoundRegistry, inheritedKind)).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_QUANTITY_KIND' }),
    )
    expect(() =>
      createCompoundUnit(compoundRegistry, {
        ...ownFields,
        quantityKind: 'ratio',
        group: null as never,
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_COMPOUND_UNIT' }))
  })

  it('matches an independent exact power-of-ten oracle for 96 generated compounds', () => {
    let state = 0x7d61fc3a
    const draw = () => {
      state ^= state << 13
      state ^= state >>> 17
      state ^= state << 5
      return 1 + ((state >>> 0) % 7)
    }
    for (let sample = 0; sample < 96; sample += 1) {
      const sign = sample % 2 === 0 ? 1 : -1
      const meters = sign * draw()
      const centimeters = sign * draw()
      const kilometers = -(meters + centimeters)
      const exactExponent = -2 * centimeters + 3 * kilometers
      const expected =
        exactExponent < 0
          ? exactValue(1n, 10n ** BigInt(-exactExponent))
          : exactValue(10n ** BigInt(exactExponent))
      const unit = createCompoundUnit(compoundRegistry, {
        id: 'ratio.derived',
        quantityKind: 'ratio',
        group: 'ratio',
        factors: [
          { unit: 'length.centimeter', exponent: centimeters },
          { unit: 'length.kilometer', exponent: kilometers },
          { unit: 'length.meter', exponent: meters },
        ],
      })
      expect(exactFactor(unit)).toEqual(expected)
    }
  })
})
