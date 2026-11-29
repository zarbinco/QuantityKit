import { describe, expect, it, vi } from 'vitest'
import {
  createQuantityPlugin,
  QuantityKitAlpineError,
  type QuantityMagic,
  type QuantityPluginOptions,
} from '../src/adapters/alpine/index.js'
import { createStandardRegistry } from '../src/catalog/all.js'
import { createPackagingCatalog } from '../src/catalog/count.js'
import {
  createCurrencyExchangeRelationship,
  createIranianRialTomanCatalog,
} from '../src/catalog/currency.js'
import { createUnitLocalizer } from '../src/catalog/localization.js'
import { createQuantityFormatter } from '../src/formatting/index.js'
import type { QuantityFormatOptions } from '../src/formatting/types.js'
import {
  createPrefixedUnit,
  createQuantityKit,
  parseNumber,
  type LocaleDefinition,
  type RoundingMode,
  type UnitReference,
} from '../src/index.js'

function host() {
  const names = new Map<string, () => QuantityMagic>()
  return {
    names,
    magic: vi.fn((name: string, resolve: () => QuantityMagic) =>
      names.set(name, resolve),
    ),
    start: vi.fn(),
  }
}

function install(options: QuantityPluginOptions): QuantityMagic {
  const alpine = host()
  createQuantityPlugin(options)(alpine)
  return alpine.names.get(options.magicName ?? 'quantity')!()
}

const sourceRegistry = createStandardRegistry()
const kit = createQuantityKit({
  registry: sourceRegistry,
  unitAliases: [
    [25, 'mass.kilogram'],
    ['25', 'mass.gram'],
    ['KG01', 'mass.kilogram'],
  ],
})
const formatter = createQuantityFormatter({ kit })
const quantity = install({ kit, formatter })

describe('Alpine quantity registration', () => {
  it('registers only the public magic on the supplied host and returns one frozen API', () => {
    const alpine = host()
    const plugin = createQuantityPlugin({ kit, formatter })
    expect(alpine.magic).not.toHaveBeenCalled()
    plugin(alpine)
    expect(alpine.start).not.toHaveBeenCalled()
    expect(alpine.magic).toHaveBeenCalledTimes(1)
    expect(alpine.magic).toHaveBeenCalledWith('quantity', expect.any(Function))
    expect(alpine.names.get('quantity')!()).toBe(
      alpine.names.get('quantity')!(),
    )
    expect(Object.isFrozen(alpine.names.get('quantity')!())).toBe(true)
    expect('document' in globalThis).toBe(false)
  })

  it('is idempotent for equal registrations and isolates hosts and custom names', () => {
    const alpines = [host(), host()]
    const english = createQuantityKit()
    const persian = createQuantityKit({ locale: 'fa-IR' })
    const plugin = createQuantityPlugin({ kit: english })
    plugin(alpines[0]!)
    plugin(alpines[0]!)
    createQuantityPlugin({ kit: english })(alpines[0]!)
    expect(alpines[0]!.magic).toHaveBeenCalledTimes(1)
    expect(() => createQuantityPlugin({ kit: persian })(alpines[0]!)).toThrow(
      expect.objectContaining({ code: 'DUPLICATE_MAGIC_NAME' }),
    )
    createQuantityPlugin({ kit: persian, magicName: 'invoiceQuantity' })(
      alpines[0]!,
    )
    createQuantityPlugin({ kit: persian })(alpines[1]!)
    expect(alpines[0]!.names.get('quantity')!().spell(2)).toBe('two')
    expect(alpines[0]!.names.get('invoiceQuantity')!().spell(2)).toBe('دو')
    expect(alpines[1]!.names.get('quantity')!().spell(2)).toBe('دو')
  })

  it.each([
    null,
    [],
    {},
    { kit: { ...kit } },
    { kit, formatter: {} },
    { kit, unknown: true },
  ])('rejects malformed plugin configuration', (input) => {
    expect(() => createQuantityPlugin(input as QuantityPluginOptions)).toThrow(
      expect.objectContaining({ code: 'INVALID_PLUGIN_OPTIONS' }),
    )
  })

  it('checks configuration data properties, formatter methods, and the host', () => {
    const getKit = vi.fn(() => kit)
    const getInspect = vi.fn(() => formatter.inspectQuantity)
    expect(() =>
      createQuantityPlugin(
        Object.defineProperty({}, 'kit', {
          get: getKit,
        }) as QuantityPluginOptions,
      ),
    ).toThrow(expect.objectContaining({ code: 'INVALID_PLUGIN_OPTIONS' }))
    expect(() =>
      createQuantityPlugin({
        kit,
        formatter: Object.defineProperty({ ...formatter }, 'inspectQuantity', {
          get: getInspect,
        }),
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_PLUGIN_OPTIONS' }))
    expect(getKit).not.toHaveBeenCalled()
    expect(getInspect).not.toHaveBeenCalled()
    expect(() =>
      createQuantityPlugin({ kit })({} as ReturnType<typeof host>),
    ).toThrow(expect.objectContaining({ code: 'INVALID_ALPINE_HOST' }))
  })

  it.each([
    '$quantity',
    'a.b',
    'constructor',
    'focus',
    'persist',
    'watch',
    'wire',
    '',
    'a'.repeat(65),
  ])('rejects unsafe or reserved magic name %s', (magicName) => {
    expect(() => createQuantityPlugin({ kit, magicName })).toThrow(
      expect.objectContaining({ code: 'INVALID_MAGIC_NAME' }),
    )
  })

  it('supports number-only spelling with a clear error for formatter operations', () => {
    const words = install({ kit: createQuantityKit({ locale: 'fa-IR' }) })
    expect(words.spell('1250000')).toBe('یک میلیون و دویست و پنجاه هزار')
    expect(words.spell('1250000', { locale: 'en' })).toBe(
      'one million two hundred fifty thousand',
    )
    expect(
      words.spell('۱٬۲۵۰٫۷۵', { inputLocale: 'fa-IR', locale: 'en-US' }),
    ).toBe('one thousand two hundred fifty point seven five')
    expect(() => words.words(1, 'g')).toThrow(
      expect.objectContaining({ code: 'FORMATTER_REQUIRED' }),
    )
    expect(() => words.inspect(1, 'g')).toThrow(QuantityKitAlpineError)
    expect(() => words.convert(1, 'g', 'kg')).toThrow(
      expect.objectContaining({ code: 'REGISTRY_REQUIRED' }),
    )
  })
})

describe('Alpine quantity operations', () => {
  it.each([
    ['', 'empty'],
    [' ', 'empty'],
    ['-', 'incomplete'],
    ['12.', 'incomplete'],
    ['bad', 'invalid'],
    [0.25, 'invalid'],
    [9007199254740992, 'invalid'],
  ] as const)(
    'leaves interactive text empty for %j while exposing %s',
    (input, status) => {
      expect(quantity.format(input, 'g')).toBe('')
      expect(quantity.spell(input)).toBe('')
      expect(quantity.inspect(input, 'g').status).toBe(status)
      expect(quantity.inspectNumber(input).status).toBe(status)
      expect(quantity.isValid(input, 'g')).toBe(false)
    },
  )

  it('uses inspection for text methods and preserves strict and expected error behavior', () => {
    const inspected = vi.fn(formatter.inspectQuantity)
    const strict = vi.fn(formatter.formatQuantityDetailed)
    const operations = install({
      kit,
      formatter: {
        ...formatter,
        inspectQuantity: inspected,
        formatQuantityDetailed: strict,
      },
    })
    expect(operations.words(0, 'g')).toBe('zero grams')
    expect(operations.spell(0)).toBe('zero')
    expect(inspected).toHaveBeenCalledOnce()
    expect(strict).not.toHaveBeenCalled()
    expect(operations.isValid(0, 'g')).toBe(true)
    expect(operations.format(1, 'missing')).toBe('')
    expect(operations.inspect(1, 'missing')).toMatchObject({
      status: 'invalid',
      code: 'UNKNOWN_UNIT',
    })
    expect(() => operations.formatDetailed('bad', 'g')).toThrow(
      expect.objectContaining({ code: 'INVALID_NUMERIC_INPUT' }),
    )
    expect(strict).toHaveBeenCalledOnce()
    expect(() => operations.format(1, 'g', { mode: 'target' })).toThrow(
      expect.objectContaining({ code: 'TARGET_UNIT_REQUIRED' }),
    )
    const failure = new Error('Application localizer failed')
    inspected.mockImplementationOnce(() => {
      throw failure
    })
    expect(() => operations.words(1, 'g')).toThrow(failure)
  })

  it('selects the advertised style or mode without changing the caller’s options', () => {
    const options = Object.freeze({
      locale: 'fa-IR',
      mode: 'target',
      to: 'kg',
    } as const)
    expect(
      quantity.words(1500, 'g', { ...options, numberStyle: 'words' }),
    ).toBe('یک ممیز پنج کیلوگرم')
    expect(quantity.digits(1500, 'g', options)).toBe('۱٫۵ کیلوگرم')
    expect(quantity.both(1500, 'g', options)).toBe(
      '۱٫۵ کیلوگرم (یک ممیز پنج کیلوگرم)',
    )
    expect(quantity.compact(1_000_000, 'g')).toBe('1 million grams')
    expect(quantity.auto(1500, 'g', { mode: 'auto', units: ['kg', 'g'] })).toBe(
      '1.5 kilograms',
    )
    expect(quantity.mixed(1500, 'g', { units: ['kg', 'g'] })).toBe(
      '1 kilogram and 500 grams',
    )
    expect(options).toEqual({ locale: 'fa-IR', mode: 'target', to: 'kg' })
    expect(() =>
      quantity.words(1, 'g', { numberStyle: 'digits' } as never),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_FORMAT_COMBINATION' }),
    )
    expect(() => quantity.mixed(1, 'g', { mode: 'preserve' } as never)).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_FORMAT_COMBINATION' }),
    )
    expect(() =>
      quantity.compact(1, 'g', { mode: 'mixed', units: ['g'] }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_FORMAT_COMBINATION' }),
    )
  })

  it('forwards the supplied formatter defaults and distinct source identifiers', () => {
    const local = install({
      kit,
      formatter: createQuantityFormatter({
        kit,
        defaults: { locale: 'en-GB', numberStyle: 'words' },
      }),
    })
    expect(local.format(2, 'm')).toBe('two metres')
    expect(local.format(2, 'm', { locale: 'en-US' })).toBe('two meters')
    expect(local.format(2, 25)).toBe('two kilograms')
    expect(local.format(2, '25')).toBe('two grams')
    expect(local.format(2, 'KG01')).toBe('two kilograms')
    expect(local.format(2, { scheme: 'ucum', code: 'g' })).toBe('two grams')
    expect(local.convert('1500', 'g', 'kg')).toEqual(
      kit.convert('1500', 'g', 'kg'),
    )
    const mode = { units: ['kg', 'g'] } as const
    expect(local.decompose('1500', 'g', mode)).toEqual(
      formatter.decomposeQuantity('1500', 'g', mode),
    )
  })

  it('reads nested supported data but never invokes accessor properties', () => {
    const read = vi.fn()
    const track = <T extends object>(value: T) =>
      new Proxy(value, {
        get(target, key, receiver) {
          read(key)
          return Reflect.get(target, key, receiver)
        },
      })
    const rational = track({ numerator: '3000', denominator: '2' })
    const unit = track({ scheme: 'ucum', code: 'g' } as const)
    const options = track({
      mode: 'mixed',
      units: track(['kg', unit]),
      locale: 'en-US',
    } as const)
    expect(quantity.format(rational, unit, options)).toBe(
      '1 kilogram and 500 grams',
    )
    for (const key of [
      'numerator',
      'denominator',
      'scheme',
      'code',
      'mode',
      'units',
      'length',
      '0',
      '1',
      'locale',
    ]) {
      expect(read).toHaveBeenCalledWith(key)
    }

    const getter = vi.fn(() => '1')
    const badNumber = Object.defineProperty({ denominator: '1' }, 'numerator', {
      get: getter,
    })
    expect(quantity.inspectNumber(badNumber)).toMatchObject({
      status: 'invalid',
      code: 'INVALID_RATIONAL',
    })
    const badOptions = Object.defineProperty({}, 'locale', { get: getter })
    expect(() => quantity.words(1, 'g', badOptions)).toThrow(
      expect.objectContaining({ code: 'INVALID_FORMAT_OPTIONS' }),
    )
    const unexpected = Object.defineProperty({}, 'arbitrary', { get: getter })
    expect(() => quantity.words(1, 'g', unexpected)).toThrow(
      expect.objectContaining({ code: 'INVALID_FORMAT_OPTIONS' }),
    )
    const guarded = Object.defineProperty(
      { numerator: '2', denominator: '1' },
      'ignored',
      { get: getter },
    )
    expect(quantity.spell(guarded)).toBe('two')
    expect(getter).not.toHaveBeenCalled()
  })

  it('leaves bounds, sparse arrays, and malformed object validation to the engines', () => {
    const outOfRange = new Array<UnitReference>(1_000_000)
    const getter = vi.fn(() => 'g')
    Object.defineProperty(outOfRange, '0', { get: getter })
    expect(() =>
      quantity.format(1, 'g', { mode: 'mixed', units: outOfRange }),
    ).toThrow(expect.objectContaining({ code: 'FORMATTING_LIMIT_EXCEEDED' }))
    expect(() =>
      quantity.format(1, 'g', {
        mode: 'mixed',
        units: new Array<UnitReference>(1),
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_FORMAT_OPTIONS' }))
    expect(
      quantity.inspectNumber(
        Object.assign(new Date(0), { numerator: '2', denominator: '1' }),
      ),
    ).toMatchObject({ status: 'invalid', code: 'INVALID_RATIONAL' })
    expect(getter).not.toHaveBeenCalled()
  })
})

describe('exact Alpine quantity results', () => {
  const modes: readonly QuantityFormatOptions[] = [
    { mode: 'preserve' },
    { mode: 'target', to: 'kg' },
    { mode: 'auto', units: ['kg', 'g'] },
    { mode: 'mixed', units: ['kg', 'g'] },
  ]

  it.each(['en-US', 'en-GB', 'fa-IR'])(
    'matches all compatible mode and style combinations in %s',
    (locale) => {
      for (const mode of modes) {
        for (const numberStyle of [
          'digits',
          'words',
          'compact',
          'both',
        ] as const) {
          if (mode.mode === 'mixed' && numberStyle === 'compact') continue
          const options = { ...mode, numberStyle, locale }
          const result = quantity.formatDetailed('1500.125', 'g', options)
          expect(result).toEqual(
            formatter.formatQuantityDetailed('1500.125', 'g', options),
          )
          expect(quantity.format('1500.125', 'g', options)).toBe(result.text)
          expect(JSON.parse(JSON.stringify(result))).toEqual(result)
        }
      }
    },
  )

  const roundingModes: readonly RoundingMode[] = [
    'toward-zero',
    'away-from-zero',
    'floor',
    'ceil',
    'half-up',
    'half-down',
    'half-even',
  ]

  it.each(roundingModes)(
    'agrees with the formatter for signed mixed carries using %s',
    (roundingMode) => {
      for (const input of ['1999.6', '-1999.6']) {
        const options = {
          mode: 'mixed',
          units: ['kg', 'g'],
          decimalPlaces: 0,
          roundingMode,
        } as const
        const result = quantity.formatDetailed(input, 'g', options)
        expect(result).toEqual(
          formatter.formatQuantityDetailed(input, 'g', options),
        )
        expect(quantity.decompose(input, 'g', options)).toEqual(
          formatter.decomposeQuantity(input, 'g', options),
        )
        expect(result.conversion.original).toEqual(parseNumber(input))
      }
    },
  )

  it.each([
    ['9007199254740993', {}, 'g'],
    [123456789012345678901234567890n, {}, 'g'],
    ['1.005', { decimalPlaces: 2, roundingMode: 'half-up' }, 'g'],
    ['1.500', { trailingZeros: 'preserve' }, 'g'],
    [
      '1/3',
      {
        numberStyle: 'both',
        decimalStyle: 'natural',
        fractionDisplay: 'ratio',
      },
      'kg',
    ],
    [
      { numerator: '1', denominator: '2' },
      { numberStyle: 'words', decimalStyle: 'natural' },
      'kg',
    ],
    [
      '12.34',
      {
        mode: 'mixed',
        units: ['USD', 'currency.usd-cent'],
        numberStyle: 'words',
      },
      'USD',
    ],
  ] as const)(
    'preserves the exact representation for %s',
    (input, options, unit) => {
      expect(quantity.formatDetailed(input, unit, options)).toEqual(
        formatter.formatQuantityDetailed(input, unit, options),
      )
      expect(
        quantity.formatDetailed(input, unit, options).conversion.original,
      ).toEqual(parseNumber(input))
    },
  )

  it('preserves contextual values, quote metadata, and nonlinear package conversion', () => {
    const cartons = createPackagingCatalog({
      product: 'stock',
      unitId: 'packaging.stock-carton',
    })
    const exchange = createCurrencyExchangeRelationship({
      sourceCurrency: 'USD',
      targetCurrency: 'EUR',
    })
    const registry = createStandardRegistry({
      catalogs: [cartons],
      relationships: [exchange],
    })
    const configured = createQuantityKit({ registry })
    const formatting = createQuantityFormatter({ kit: configured })
    const magic = install({ kit: configured, formatter: formatting })
    const toEur = {
      mode: 'target',
      to: 'EUR',
      context: {
        relationship: exchange.id,
        parameters: [
          {
            name: 'rate',
            value: { numerator: '919', denominator: '1000' },
            exactness: 'approximate',
            provenance: { source: 'Application quote' },
          },
        ],
      },
    } as const
    const result = magic.formatDetailed('10', 'USD', toEur)
    expect(result).toEqual(
      formatting.formatQuantityDetailed('10', 'USD', toEur),
    )
    expect(result.conversion.value).toEqual(parseNumber('9.19'))
    expect(result.conversion.exactness).toBe('approximate')
    expect(
      magic.convert('10', 'USD', 'EUR', { context: toEur.context }),
    ).toEqual(result.conversion)

    const packing = {
      mode: 'target',
      to: 'piece',
      context: {
        relationship: cartons.id,
        parameters: [
          { name: 'pieces-per-package', value: 24n, exactness: 'exact' },
        ],
      },
    } as const
    expect(
      magic.formatDetailed('3', 'packaging.stock-carton', packing),
    ).toEqual(
      formatting.formatQuantityDetailed('3', 'packaging.stock-carton', packing),
    )
  })

  it('keeps independent legacy rial and toman profiles exact', () => {
    for (const ratio of [10, 20]) {
      const profile = createIranianRialTomanCatalog({
        aliases: true,
        legacyIrrAlias: true,
        rialsPerToman: ratio,
        version: `record-${ratio}`,
      })
      const configured = createQuantityKit({
        registry: createStandardRegistry({ catalogs: [profile] }),
        locale: 'fa-IR',
      })
      const formatting = createQuantityFormatter({ kit: configured })
      const magic = install({ kit: configured, formatter: formatting })
      const options = {
        mode: 'mixed',
        units: ['TOMAN', 'IRR'],
        numberStyle: 'words',
      } as const
      expect(magic.formatDetailed('25', 'IRR', options)).toEqual(
        formatting.formatQuantityDetailed('25', 'IRR', options),
      )
      expect(magic.convert('1', 'TOMAN', 'IRR').value).toEqual(
        parseNumber(ratio),
      )
      expect(
        magic.inspect('1', { scheme: 'iso-4217', code: 'IRR' }),
      ).toMatchObject({
        status: 'valid',
        result: { conversion: { from: 'currency.irr' } },
      })
    }
  })

  it('uses the same exact unit domain and extreme standard prefix as the formatter', () => {
    const extreme = createPrefixedUnit(
      sourceRegistry,
      'mass.gram',
      { system: 'si', symbol: 'Q' },
      { id: 'mass.quettagram' },
    )
    const limited = 'mass.limited-kilogram'
    const extended = sourceRegistry.extend({
      units: [
        extreme,
        {
          id: limited,
          group: 'mass',
          quantityKind: 'mass',
          model: { type: 'multiplicative', factor: 1 },
          exactness: 'exact',
          domain: { minimum: 2 },
          symbol: 'Lkg',
        },
      ],
    })
    const configured = createQuantityKit({ registry: extended })
    const formatting = createQuantityFormatter({ kit: configured })
    const magic = install({ kit: configured, formatter: formatting })
    const mixed = {
      mode: 'mixed',
      units: [limited, 'g'],
      unitDisplay: 'symbol',
    } as const
    expect(magic.inspect('1500', 'g', mixed)).toEqual(
      formatting.inspectQuantity('1500', 'g', mixed),
    )
    expect(magic.inspect('1500', 'g', mixed)).toMatchObject({
      status: 'invalid',
      code: 'OUTSIDE_CONVERSION_DOMAIN',
    })
    const target = { mode: 'target', to: extreme.id } as const
    expect(magic.formatDetailed('1e30', 'g', target)).toEqual(
      formatting.formatQuantityDetailed('1e30', 'g', target),
    )
    expect(magic.format('1e30', 'g', target)).toBe('1 quettagram')
  })

  it('retains custom locale fraction categories and direction', () => {
    const locale: LocaleDefinition = {
      locale: 'ar-XB',
      direction: 'rtl',
      maximumIntegerDigits: 24,
      negativeSign: 'neg',
      decimalSeparator: 'dot',
      mixedConjunction: 'plus',
      ratioSeparator: 'over',
      multiplication: 'times',
      tenToPower: 'ten-to',
      addition: 'plus',
      digitWords: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'],
      spellInteger: (digits) => `n${digits}`,
      spellFraction: () => undefined,
      selectPluralCategory: ({ fractionalDigits }) =>
        fractionalDigits === '' ? 'one' : 'few',
    }
    const custom = createQuantityKit({
      registry: sourceRegistry,
      locale: locale.locale,
      locales: [locale],
    })
    const formatting = createQuantityFormatter({
      kit: custom,
      unitLocalizer: createUnitLocalizer([
        {
          unit: 'mass.gram',
          locale: locale.locale,
          long: { one: 'grain', few: 'graina', other: 'grains' },
        },
      ]),
    })
    const magic = install({ kit: custom, formatter: formatting })
    const options = { numberStyle: 'words', decimalStyle: 'natural' } as const
    for (const input of ['0.5', '1.5', '1/3']) {
      expect(magic.formatDetailed(input, 'g', options)).toEqual(
        formatting.formatQuantityDetailed(input, 'g', options),
      )
    }
    expect(magic.formatDetailed('0.5', 'g', options)).toMatchObject({
      direction: 'rtl',
      displayParts: [{ unitText: 'graina' }],
    })
  })
})
