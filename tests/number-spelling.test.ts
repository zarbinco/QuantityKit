import { describe, expect, it } from 'vitest'
import {
  createQuantityKit,
  inspectNumberSpelling,
  QuantityKitConfigurationError,
  QuantityKitNumericError,
  QuantityKitSpellingError,
  selectPluralCategory,
  spellNumber,
  spellNumberDetailed,
  type LocaleDefinition,
  type QuantityKitOptions,
  type SpellNumberOptions,
} from '../src/index.js'

function demoLocale(locale = 'en-NZ'): LocaleDefinition {
  return {
    locale,
    direction: 'ltr',
    maximumIntegerDigits: 4,
    negativeSign: 'minus',
    decimalSeparator: 'point',
    mixedConjunction: 'and',
    ratioSeparator: 'over',
    multiplication: 'times',
    tenToPower: 'ten to the power of',
    addition: 'plus',
    digitWords: [
      'nought',
      'one',
      'two',
      'three',
      'four',
      'five',
      'six',
      'seven',
      'eight',
      'nine',
    ],
    spellInteger: (digits) =>
      digits === '0'
        ? 'nought'
        : spellNumber(BigInt(digits), { locale: 'en-GB' }),
    spellFraction: () => undefined,
    selectPluralCategory: ({ integerDigits, fractionalDigits }) =>
      integerDigits === '1' && fractionalDigits === '' ? 'one' : 'other',
  }
}

describe('spelling locale selection', () => {
  it('canonicalizes output locales and resolves the explicit language aliases', () => {
    expect(spellNumber(101)).toBe('one hundred one')
    expect(spellNumberDetailed(101, { locale: 'EN-us' })).toMatchObject({
      locale: 'en-US',
      text: 'one hundred one',
    })
    expect(spellNumberDetailed(101, { locale: 'en' }).locale).toBe('en-US')
    expect(spellNumber(101, { locale: 'en-gb' })).toBe('one hundred and one')
    expect(spellNumberDetailed(101, { locale: 'fa' })).toMatchObject({
      locale: 'fa-IR',
      text: 'صد و یک',
    })
    expect(spellNumber(101, { locale: 'FA-ir' })).toBe('صد و یک')
  })

  it('keeps input locale independent from output and instance locales', () => {
    const kit = createQuantityKit({ locale: 'fa-ir' })
    expect(kit.spellNumber('1500')).toBe('هزار و پانصد')
    expect(kit.spellNumber('1,250', { inputLocale: 'en-US' })).toBe(
      'هزار و دویست و پنجاه',
    )
    expect(
      kit.spellNumber('۱٬٢5۰', { inputLocale: 'fa-IR', locale: 'en-US' }),
    ).toBe('one thousand two hundred fifty')
    expect(
      kit.spellNumberDetailed('۱۲٫۵', {
        inputLocale: 'fa-IR',
        locale: 'en-GB',
      }),
    ).toMatchObject({
      text: 'twelve point five',
      locale: 'en-GB',
      original: { numerator: '25', denominator: '2' },
    })
    expect(() => kit.spellNumber('1,250')).toThrow(
      expect.objectContaining({ code: 'INVALID_NUMERIC_INPUT' }),
    )
    expect(() => kit.spellNumber('۱٬۲۳', { inputLocale: 'fa-IR' })).toThrow(
      expect.objectContaining({ code: 'INVALID_GROUPING' }),
    )
    expect(() => kit.spellNumber('۱\u200f۲۵')).toThrow(
      expect.objectContaining({ code: 'INVALID_NUMERIC_INPUT' }),
    )
  })

  it('defers checking whether a valid instance locale can spell numbers', () => {
    const kit = createQuantityKit({
      locale: 'fr-fr',
      unitAliases: [[25, 'mass.kilogram']],
    })
    expect(kit.locale).toBe('fr-FR')
    expect(kit.getUnitAlias(25)).toBe('mass.kilogram')
    expect(() => kit.spellNumber(1)).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_OUTPUT_LOCALE' }),
    )
    expect(kit.spellNumber(1, { locale: 'en' })).toBe('one')
    for (const locale of [
      'fr-FR',
      'en_US',
      '',
      'a'.repeat(256),
      'en-US-u-nu-latn',
    ]) {
      expect(() => spellNumber(1, { locale })).toThrow(QuantityKitSpellingError)
      expect(inspectNumberSpelling(1, { locale })).toMatchObject({
        status: 'invalid',
        code: 'UNSUPPORTED_OUTPUT_LOCALE',
      })
    }
  })
})

describe('custom locale registration', () => {
  it('copies configuration, supports the custom policy and isolates independent instances', () => {
    const custom = {
      ...demoLocale('en-nz'),
      digitWords: [...demoLocale().digitWords],
    }
    const definitions = [custom]
    const kit = createQuantityKit({ locale: 'en-nz', locales: definitions })
    const other = createQuantityKit({ locales: [demoLocale('en-AU')] })
    custom.digitWords[0] = 'changed digit'
    custom.decimalSeparator = 'changed separator'
    custom.spellInteger = () => 'changed integer'
    definitions.length = 0

    expect(kit.spellNumber('0.05')).toBe('nought point nought five')
    expect(kit.spellNumber('-7/11', { decimalStyle: 'natural' })).toBe(
      'minus seven over eleven',
    )
    expect(kit.spellNumberDetailed(205).locale).toBe('en-NZ')
    expect(kit.inspectNumberSpelling(2)).toMatchObject({
      status: 'valid',
      result: { text: 'two' },
    })
    expect(kit.selectPluralCategory('1')).toBe('one')
    expect(kit.selectPluralCategory('1.00')).toBe('other')
    expect(other.spellNumber(0, { locale: 'en-AU' })).toBe('nought')
    expect(() => other.spellNumber(0, { locale: 'en-NZ' })).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_OUTPUT_LOCALE' }),
    )
    expect(() => spellNumber(0, { locale: 'en-NZ' })).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_OUTPUT_LOCALE' }),
    )
  })

  it.each(['en-US', 'EN-gb', 'en', 'fa', 'fa-IR'])(
    'rejects a collision with %s',
    (locale) => {
      expect(() =>
        createQuantityKit({ locales: [demoLocale(locale)] }),
      ).toThrow(expect.objectContaining({ code: 'DUPLICATE_LOCALE' }))
    },
  )

  it('rejects duplicate custom locales after canonicalization', () => {
    expect(() =>
      createQuantityKit({
        locales: [demoLocale('en-NZ'), demoLocale('en-nz')],
      }),
    ).toThrow(expect.objectContaining({ code: 'DUPLICATE_LOCALE' }))
  })

  it('rejects malformed locale definitions and configuration accessors', () => {
    const source = demoLocale()
    const badOptions: unknown[] = [
      1,
      Array(65).fill(source),
      Array(1),
      [null],
      [[]],
      [{ ...source, locale: 'en_NZ' }],
      [{ ...source, direction: 'vertical' }],
      [{ ...source, maximumIntegerDigits: 3 }],
      [{ ...source, maximumIntegerDigits: 2049 }],
      [{ ...source, maximumIntegerDigits: '66' }],
      [{ ...source, maximumIntegerDigits: 5.5 }],
      [{ ...source, digitWords: [] }],
      [{ ...source, digitWords: 'words' }],
      [{ ...source, digitWords: Array(10) }],
      [{ ...source, spellInteger: 'number' }],
      [{ ...source, spellFraction: null }],
      [{ ...source, selectPluralCategory: false }],
      [{ ...source, addition: '' }],
      [{ ...source, addition: ' plus' }],
      [{ ...source, addition: 'plus<word>' }],
      [{ ...source, addition: 'more\tmore' }],
      [{ ...source, addition: 'x'.repeat(129) }],
    ]
    for (const locales of badOptions) {
      expect(() =>
        createQuantityKit({ locales } as QuantityKitOptions),
      ).toThrow(expect.objectContaining({ code: 'INVALID_LOCALE_DEFINITION' }))
    }
    const options = {
      get locales(): never {
        throw new Error('Unexpected getter')
      },
    }
    expect(() => createQuantityKit(options)).toThrow(
      QuantityKitConfigurationError,
    )
  })

  it('propagates unexpected locale callback errors and rejects malformed callback results', () => {
    const failure = new RangeError('Unexpected callback failure.')
    const throwing = createQuantityKit({
      locale: 'en-NZ',
      locales: [
        {
          ...demoLocale(),
          spellInteger() {
            throw failure
          },
        },
      ],
    })
    expect(() => throwing.inspectNumberSpelling(1)).toThrow(failure)
    const malformed = createQuantityKit({
      locale: 'en-NZ',
      locales: [
        {
          ...demoLocale(),
          spellInteger: () => '<strong>one</strong>',
          selectPluralCategory: (() =>
            'invalid') as unknown as LocaleDefinition['selectPluralCategory'],
        },
      ],
    })
    expect(() => malformed.inspectNumberSpelling(1)).toThrow(
      expect.objectContaining({ code: 'INVALID_LOCALE_DEFINITION' }),
    )
    expect(() => malformed.selectPluralCategory(1)).toThrow(
      expect.objectContaining({ code: 'INVALID_LOCALE_DEFINITION' }),
    )
  })
})

describe('interactive spelling', () => {
  it('distinguishes empty, incomplete, invalid, and complete input', () => {
    for (const input of ['', ' \t '])
      expect(inspectNumberSpelling(input)).toEqual({ status: 'empty' })
    for (const input of ['-', '12.', '1e-'])
      expect(inspectNumberSpelling(input)).toEqual({ status: 'incomplete' })
    expect(inspectNumberSpelling('۱۲٫', { inputLocale: 'fa-IR' })).toEqual({
      status: 'incomplete',
    })
    for (const input of ['abc', {}, null, true])
      expect(inspectNumberSpelling(input)).toMatchObject({
        status: 'invalid',
        code: expect.any(String),
      })
    expect(inspectNumberSpelling(0, { locale: 'fa' })).toMatchObject({
      status: 'valid',
      result: { text: 'صفر' },
    })
    expect(inspectNumberSpelling('1500')).toMatchObject({
      status: 'valid',
      result: { text: 'one thousand five hundred' },
    })
    expect(inspectNumberSpelling('1.75')).toMatchObject({
      status: 'valid',
      result: { text: 'one point seven five' },
    })
    expect(
      inspectNumberSpelling('۱٬۲۵۰', { inputLocale: 'fa-IR' }),
    ).toMatchObject({
      status: 'valid',
      result: { text: 'one thousand two hundred fifty' },
    })
    expect(inspectNumberSpelling('1/3')).toMatchObject({
      status: 'invalid',
      code: 'NON_TERMINATING_DECIMAL',
    })
    expect(inspectNumberSpelling(10n ** 66n)).toMatchObject({
      status: 'invalid',
      code: 'UNSUPPORTED_SPELLING_RANGE',
    })
    expect(() => spellNumber('')).toThrow(
      expect.objectContaining({ code: 'EMPTY_INPUT' }),
    )
    expect(() => spellNumber('12.')).toThrow(
      expect.objectContaining({ code: 'INCOMPLETE_INPUT' }),
    )
  })

  it('validates programmer options before inspecting input', () => {
    const invalid: [unknown, string][] = [
      [null, 'INVALID_SPELLING_OPTIONS'],
      [[], 'INVALID_SPELLING_OPTIONS'],
      [{ locale: 3 }, 'INVALID_SPELLING_OPTIONS'],
      [{ trailingZeros: 'other' }, 'INVALID_SPELLING_OPTIONS'],
      [
        {
          get locale(): never {
            throw new Error('Unexpected getter')
          },
        },
        'INVALID_SPELLING_OPTIONS',
      ],
      [{ decimalStyle: null }, 'INVALID_DECIMAL_STYLE'],
      [{ largeNumberPolicy: 'digits' }, 'INVALID_LARGE_NUMBER_POLICY'],
      [{ inputLocale: 'en' }, 'UNSUPPORTED_INPUT_LOCALE'],
      [{ decimalPlaces: -1 }, 'INVALID_PRECISION'],
      [{ roundingMode: 'half-up' }, 'INVALID_PRECISION'],
      [{ decimalPlaces: 2, roundingMode: 'tie' }, 'INVALID_ROUNDING_MODE'],
    ]
    for (const [options, code] of invalid) {
      expect(() =>
        inspectNumberSpelling('', options as SpellNumberOptions),
      ).toThrow(expect.objectContaining({ code }))
    }
  })
})

describe('exact cardinal plural categories', () => {
  it.each([
    ['0', 'other', 'one'],
    ['1', 'one', 'one'],
    ['2', 'other', 'other'],
    ['-1', 'one', 'one'],
    ['1.0', 'other', 'one'],
    ['1.00', 'other', 'one'],
    ['0.1', 'other', 'one'],
    ['0.99', 'other', 'one'],
    ['1.5', 'other', 'other'],
    ['1.01', 'other', 'other'],
    ['1.000000000000000000001', 'other', 'other'],
    ['0.999999999999999999999', 'other', 'one'],
    ['1.00e0', 'one', 'one'],
  ] as const)('selects exact categories from %s', (value, english, persian) => {
    expect(selectPluralCategory(value)).toBe(english)
    expect(selectPluralCategory(value, { locale: 'en-GB' })).toBe(english)
    expect(selectPluralCategory(value, { locale: 'fa-IR' })).toBe(persian)
  })

  it('uses displayed precision, including when the value rounds to one', () => {
    expect(selectPluralCategory('1.00', { trailingZeros: 'trim' })).toBe('one')
    expect(
      selectPluralCategory('1.01', {
        decimalPlaces: 0,
        roundingMode: 'half-up',
      }),
    ).toBe('one')
    expect(
      selectPluralCategory('1.004', {
        decimalPlaces: 2,
        roundingMode: 'half-up',
      }),
    ).toBe('other')
    expect(
      selectPluralCategory('1.004', {
        locale: 'fa',
        decimalPlaces: 2,
        roundingMode: 'half-up',
      }),
    ).toBe('one')
    expect(
      selectPluralCategory('۱٫۰۰', { inputLocale: 'fa-IR', locale: 'en' }),
    ).toBe('other')
    expect(selectPluralCategory(10n ** 2047n)).toBe('other')
  })

  it('requires explicit rounded precision for repeating fractions', () => {
    expect(() => selectPluralCategory('1/3')).toThrow(QuantityKitNumericError)
    expect(() => selectPluralCategory('1/3', { decimalPlaces: 2 })).toThrow(
      expect.objectContaining({ code: 'ROUNDING_REQUIRED' }),
    )
    expect(
      selectPluralCategory('2/3', {
        decimalPlaces: 0,
        roundingMode: 'half-up',
      }),
    ).toBe('one')
  })
})
