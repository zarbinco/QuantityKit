import { describe, expect, it, vi } from 'vitest'
import {
  createQuantityKit,
  QuantityKitConfigurationError,
  type ExternalUnitId,
  type QuantityKitConfigurationErrorCode,
  type QuantityKitOptions,
} from '../src/index.js'

describe('createQuantityKit', () => {
  it('uses American English as its default locale and starts without aliases', () => {
    const kit = createQuantityKit()

    expect(kit.locale).toBe('en-US')
    expect(kit.getUnitAlias('mass.gram')).toBeUndefined()
  })

  it('canonicalizes language tags independently of aliases', () => {
    const kit = createQuantityKit({
      locale: 'fa-ir',
      unitAliases: [['KG01', 'mass.kilogram']],
    })

    expect(kit.locale).toBe('fa-IR')
    expect(kit.getUnitAlias('KG01')).toBe('mass.kilogram')
  })

  it('keeps configuration isolated between instances', () => {
    const american = createQuantityKit({ unitAliases: [[25, 'mass.kilogram']] })
    const british = createQuantityKit({
      locale: 'en-gb',
      unitAliases: [[25, 'mass.gram']],
    })

    expect(american.locale).toBe('en-US')
    expect(british.locale).toBe('en-GB')
    expect(american.getUnitAlias(25)).toBe('mass.kilogram')
    expect(british.getUnitAlias(25)).toBe('mass.gram')
    expect(createQuantityKit().getUnitAlias(25)).toBeUndefined()
  })

  it('copies caller configuration and freezes the public instance', () => {
    const alias: [ExternalUnitId, string] = ['KG01', 'mass.kilogram']
    const options = { locale: 'en-US', unitAliases: [alias] }
    const kit = createQuantityKit(options)

    options.locale = 'fa-IR'
    alias[1] = 'mass.gram'
    options.unitAliases.push(['L01', 'volume.liter'])

    expect(Object.isFrozen(kit)).toBe(true)
    expect(Reflect.set(kit, 'locale', 'fa-IR')).toBe(false)
    expect(kit.locale).toBe('en-US')
    expect(kit.getUnitAlias('KG01')).toBe('mass.kilogram')
    expect(kit.getUnitAlias('L01')).toBeUndefined()
  })

  it('keeps numeric, string, and case-sensitive identifiers distinct', () => {
    const kit = createQuantityKit({
      unitAliases: [
        [25, 'mass.kilogram'],
        ['25', 'mass.gram'],
        ['mg', 'mass.milligram'],
        ['Mg', 'mass.megagram'],
        [' KG01 ', 'mass.kilogram'],
        [0, 'length.meter'],
        [-25, 'volume.liter'],
      ],
    })

    expect(kit.getUnitAlias(25)).toBe('mass.kilogram')
    expect(kit.getUnitAlias('25')).toBe('mass.gram')
    expect(kit.getUnitAlias('mg')).toBe('mass.milligram')
    expect(kit.getUnitAlias('Mg')).toBe('mass.megagram')
    expect(kit.getUnitAlias('MG')).toBeUndefined()
    expect(kit.getUnitAlias(' KG01 ')).toBe('mass.kilogram')
    expect(kit.getUnitAlias('KG01')).toBeUndefined()
    expect(kit.getUnitAlias(-0)).toBe('length.meter')
    expect(kit.getUnitAlias(-25)).toBe('volume.liter')
  })

  it('ignores inherited options and supports aliases named like object properties', () => {
    const inherited = Object.create({
      locale: 'fa-IR',
      unitAliases: [['foo', 'mass.gram']],
    }) as QuantityKitOptions
    const defaults = createQuantityKit(inherited)
    const configured = createQuantityKit({
      unitAliases: [
        ['__proto__', 'custom.proto'],
        ['constructor', 'custom.constructor'],
        ['toString', 'custom.string'],
      ],
    })

    expect(defaults.locale).toBe('en-US')
    expect(defaults.getUnitAlias('foo')).toBeUndefined()
    expect(defaults.getUnitAlias('__proto__')).toBeUndefined()
    expect(configured.getUnitAlias('__proto__')).toBe('custom.proto')
    expect(configured.getUnitAlias('constructor')).toBe('custom.constructor')
    expect(configured.getUnitAlias('toString')).toBe('custom.string')
    expect(configured.getUnitAlias('hasOwnProperty')).toBeUndefined()
  })

  it.each(['locale', 'unitAliases', 'locales'])(
    'rejects the %s accessor without evaluating it',
    (key) => {
      const get = vi.fn()
      const options = Object.defineProperty({}, key, { get })
      expect(() => createQuantityKit(options)).toThrow(
        expect.objectContaining({ code: 'INVALID_OPTIONS' }),
      )
      expect(get).not.toHaveBeenCalled()
    },
  )

  it('reads alias arrays and pairs through their own data entries', () => {
    const alias = ['g', 'mass.gram'] as const
    const aliases = [alias]
    const get = vi.fn()
    Object.defineProperty(aliases, 'entries', { get })
    Object.defineProperty(alias, Symbol.iterator, { get })
    expect(createQuantityKit({ unitAliases: aliases }).getUnitAlias('g')).toBe(
      'mass.gram',
    )
    expect(get).not.toHaveBeenCalled()
  })

  it('rejects alias entry and tuple accessors without evaluating them', () => {
    const get = vi.fn()
    const entry = Object.defineProperty([['g', 'mass.gram']] as const, '0', {
      get,
    })
    const pair = [
      Object.defineProperty(['g', 'mass.gram'] as const, '1', { get }),
    ]
    for (const unitAliases of [entry, pair]) {
      expect(() => createQuantityKit({ unitAliases })).toThrow(
        expect.objectContaining({ code: 'INVALID_UNIT_ALIAS' }),
      )
    }
    expect(get).not.toHaveBeenCalled()
  })

  it('reports configuration failures through the public error class', () => {
    expect(() => createQuantityKit({ locale: 'en_US' })).toThrow(
      QuantityKitConfigurationError,
    )
    expect(() => createQuantityKit({ locale: 'en_US' })).toThrow(
      expect.objectContaining({
        name: 'QuantityKitConfigurationError',
        code: 'INVALID_LOCALE',
        message: 'Locale must be a valid Unicode locale identifier.',
      }),
    )
  })

  it('propagates unexpected locale canonicalization failures', () => {
    const failure = new Error('Locale canonicalization failed.')
    const getCanonicalLocales = vi
      .spyOn(Intl, 'getCanonicalLocales')
      .mockImplementationOnce(() => {
        throw failure
      })

    try {
      expect(() => createQuantityKit({ locale: 'en-US' })).toThrow(failure)
    } finally {
      getCanonicalLocales.mockRestore()
    }
  })

  const invalidConfigurations: [
    string,
    unknown,
    QuantityKitConfigurationErrorCode,
  ][] = [
    ['null options', null, 'INVALID_OPTIONS'],
    ['an array in place of options', [], 'INVALID_OPTIONS'],
    ['a primitive in place of options', 'en-US', 'INVALID_OPTIONS'],
    ['a non-string locale', { locale: 42 }, 'INVALID_LOCALE'],
    ['an invalid language tag', { locale: 'en_US' }, 'INVALID_LOCALE'],
    [
      'an alias dictionary',
      { unitAliases: { kg: 'mass.kilogram' } },
      'INVALID_UNIT_ALIASES',
    ],
    ['a non-pair alias', { unitAliases: ['kg'] }, 'INVALID_UNIT_ALIAS'],
    [
      'a pair missing its target',
      { unitAliases: [['kg']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'a blank string alias key',
      { unitAliases: [['   ', 'mass.kilogram']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'an object alias key',
      { unitAliases: [[{}, 'mass.kilogram']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'a fractional alias key',
      { unitAliases: [[1.5, 'mass.kilogram']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'an infinite alias key',
      { unitAliases: [[Infinity, 'mass.kilogram']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'an unsafe integer alias key',
      { unitAliases: [[Number.MAX_SAFE_INTEGER + 1, 'mass.kilogram']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'a number as alias target',
      { unitAliases: [['kg', 25]] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'a unit symbol as an alias target',
      { unitAliases: [['kilograms', 'kg']] },
      'INVALID_UNIT_ALIAS',
    ],
    [
      'a repeated external ID for different targets',
      {
        unitAliases: [
          [25, 'mass.kilogram'],
          [25, 'mass.gram'],
        ],
      },
      'DUPLICATE_UNIT_ALIAS',
    ],
    [
      'a repeated external ID for the same target',
      {
        unitAliases: [
          ['kg', 'mass.kilogram'],
          ['kg', 'mass.kilogram'],
        ],
      },
      'DUPLICATE_UNIT_ALIAS',
    ],
    [
      'signed zeros as separate external IDs',
      {
        unitAliases: [
          [0, 'mass.gram'],
          [-0, 'mass.kilogram'],
        ],
      },
      'DUPLICATE_UNIT_ALIAS',
    ],
  ]

  it.each(invalidConfigurations)(
    'rejects %s',
    (_description, options, code) => {
      expect(() => createQuantityKit(options as QuantityKitOptions)).toThrow(
        expect.objectContaining({ code }),
      )
    },
  )
})
