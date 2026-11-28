import { describe, expect, it } from 'vitest'
import {
  NUMERIC_LIMITS,
  QuantityKitNumericError,
  inspectNumericInput,
  normalizeDigits,
  parseNumber,
  type NumericInput,
  type NumericParseOptions,
} from '../src/index.js'

describe('parseNumber', () => {
  it.each([
    [0, '0', '1'],
    [-0, '0', '1'],
    [-25, '-25', '1'],
    [Number.MAX_SAFE_INTEGER, '9007199254740991', '1'],
    [Number.MIN_SAFE_INTEGER, '-9007199254740991', '1'],
    [9007199254740993n, '9007199254740993', '1'],
    [-9007199254740993n, '-9007199254740993', '1'],
    ['9007199254740993', '9007199254740993', '1'],
    ['123456789012345678901234567890', '123456789012345678901234567890', '1'],
    ['9'.repeat(100), '9'.repeat(100), '1'],
    [
      '999999999999999999999999999999.5',
      '1999999999999999999999999999999',
      '2',
    ],
    ['00125', '125', '1'],
    ['+125', '125', '1'],
    ['-125', '-125', '1'],
    ['.5', '1', '2'],
    ['-.5', '-1', '2'],
    ['1.50', '3', '2'],
    ['0.000000001', '1', '1000000000'],
    ['-0.000', '0', '1'],
    ['\t\r 1.2500 \n', '5', '4'],
    ['1e3', '1000', '1'],
    ['1.5e3', '1500', '1'],
    ['1e-3', '1', '1000'],
    ['-2.5E+4', '-25000', '1'],
    ['2.5e1', '25', '1'],
    ['0e-9', '0', '1'],
    ['3/9', '1', '3'],
    ['+2/-4', '-1', '2'],
    ['−۲/−٤', '1', '2'],
    ['−۱٫۲۵', '-5', '4', { locale: 'fa-IR' }],
    ['١.٢۵e−٢', '1', '80'],
    ['۱۲۳.۴۵', '2469', '20'],
    ['1,250.75', '5003', '4', { locale: 'en-US' }],
    ['1,234,567.89', '123456789', '100', { locale: 'en-GB' }],
    ['۱٬۲۵۰٫۷۵', '5003', '4', { locale: 'fa-IR' }],
    ['۱٬۲۳۴٬۵۶۷٫۸۹', '123456789', '100', { locale: 'fa-IR' }],
    ['٫۵', '1', '2', { locale: 'fa-IR' }],
  ] satisfies [NumericInput, string, string, NumericParseOptions?][])(
    'represents %s exactly',
    (input, numerator, denominator, options?: NumericParseOptions) => {
      expect(parseNumber(input, options)).toEqual({ numerator, denominator })
    },
  )

  it.each([
    ['123abc', 'INVALID_NUMERIC_INPUT'],
    ['12.34.56', 'INVALID_NUMERIC_INPUT'],
    ['--12', 'INVALID_NUMERIC_INPUT'],
    ['1e2e3', 'INVALID_NUMERIC_INPUT'],
    ['1.e2', 'INVALID_NUMERIC_INPUT'],
    ['.e', 'INVALID_NUMERIC_INPUT'],
    ['e2', 'INVALID_NUMERIC_INPUT'],
    ['1e--', 'INVALID_NUMERIC_INPUT'],
    ['0xFF', 'INVALID_NUMERIC_INPUT'],
    ['0b101', 'INVALID_NUMERIC_INPUT'],
    ['Infinity', 'INVALID_NUMERIC_INPUT'],
    ['NaN', 'INVALID_NUMERIC_INPUT'],
    ['1,000', 'INVALID_NUMERIC_INPUT'],
    ['۱٫۲۵', 'INVALID_NUMERIC_INPUT'],
    ['۱.۲۵', 'INVALID_NUMERIC_INPUT', { locale: 'fa-IR' }],
    ['۱٬۲۵۰٫۷۵', 'INVALID_NUMERIC_INPUT', { locale: 'en-US' }],
    ['1e2', 'INVALID_NUMERIC_INPUT', { locale: 'en-GB' }],
    ['1/3', 'INVALID_NUMERIC_INPUT', { locale: 'en-US' }],
    ['12,34', 'INVALID_GROUPING', { locale: 'en-US' }],
    ['1,,234', 'INVALID_GROUPING', { locale: 'en-US' }],
    [',123', 'INVALID_GROUPING', { locale: 'en-US' }],
    ['123,', 'INVALID_GROUPING', { locale: 'en-GB' }],
    ['1,23,456', 'INVALID_GROUPING', { locale: 'en-GB' }],
    ['1234,567', 'INVALID_GROUPING', { locale: 'en-GB' }],
    ['1.234,56', 'INVALID_GROUPING', { locale: 'en-US' }],
    ['۱٬۲۳', 'INVALID_GROUPING', { locale: 'fa-IR' }],
    ['۱٬٬۲۳۴', 'INVALID_GROUPING', { locale: 'fa-IR' }],
    ['1/0', 'DIVISION_BY_ZERO'],
    ['1/2/3', 'INVALID_RATIONAL'],
    ['1 /', 'INVALID_RATIONAL'],
    ['/+', 'INVALID_RATIONAL'],
    ['1\u202e2', 'INVALID_NUMERIC_INPUT'],
    ['\u200f۱۲', 'INVALID_NUMERIC_INPUT'],
    ['\u00a012\u00a0', 'INVALID_NUMERIC_INPUT'],
    ['1 2', 'INVALID_NUMERIC_INPUT'],
    ['1\n2', 'INVALID_NUMERIC_INPUT'],
    ['—12', 'INVALID_NUMERIC_INPUT'],
    [0.1, 'FRACTIONAL_NUMBER_NOT_SUPPORTED'],
    [1.25, 'FRACTIONAL_NUMBER_NOT_SUPPORTED'],
    [Number.MAX_SAFE_INTEGER + 1, 'UNSAFE_INTEGER'],
    [Number.MIN_SAFE_INTEGER - 1, 'UNSAFE_INTEGER'],
    [NaN, 'NON_FINITE_NUMBER'],
    [Infinity, 'NON_FINITE_NUMBER'],
    [-Infinity, 'NON_FINITE_NUMBER'],
    [null, 'INVALID_NUMERIC_INPUT'],
    [undefined, 'INVALID_NUMERIC_INPUT'],
    [true, 'INVALID_NUMERIC_INPUT'],
    [false, 'INVALID_NUMERIC_INPUT'],
    [[], 'INVALID_NUMERIC_INPUT'],
  ] satisfies [unknown, string, NumericParseOptions?][])(
    'rejects %s with %s',
    (input, code, options?: NumericParseOptions) => {
      expect(() => parseNumber(input as NumericInput, options)).toThrow(
        expect.objectContaining({ name: 'QuantityKitNumericError', code }),
      )
      expect(inspectNumericInput(input, options)).toEqual({
        status: 'invalid',
        code,
        message: expect.any(String),
      })
    },
  )

  it('bounds raw length before trimming and counts leading zeroes', () => {
    const largestInput = ' '.repeat(NUMERIC_LIMITS.inputLength - 1) + '1'
    expect(parseNumber(largestInput).numerator).toBe('1')
    expect(inspectNumericInput(largestInput + ' ')).toMatchObject({
      status: 'invalid',
      code: 'NUMERIC_LIMIT_EXCEEDED',
    })

    const largestCoefficient = '9'.repeat(NUMERIC_LIMITS.decimalDigits)
    expect(parseNumber(largestCoefficient).numerator).toBe(largestCoefficient)
    for (const text of ['0' + largestCoefficient, largestCoefficient + '.']) {
      expect(inspectNumericInput(text)).toMatchObject({
        status: 'invalid',
        code: 'NUMERIC_LIMIT_EXCEEDED',
      })
    }
  })

  it('bounds scientific powers and the combined scale of a decimal coefficient', () => {
    const coefficient = '9'.repeat(NUMERIC_LIMITS.decimalDigits)
    expect(parseNumber(`${coefficient}e1024`).numerator).toBe(
      coefficient + '0'.repeat(1024),
    )
    expect(parseNumber('1e-1024').denominator).toBe('1' + '0'.repeat(1024))
    expect(parseNumber('1e00000000001024').numerator).toBe(
      '1' + '0'.repeat(1024),
    )
    const fractionalLeadingZeros = '0'.repeat(1023)
    expect(parseNumber(`.${fractionalLeadingZeros}2e-1024`).denominator).toBe(
      '5' + '0'.repeat(2047),
    )
    for (const text of [
      '0e1025',
      '1e-1025',
      `.${fractionalLeadingZeros}1e-1024`,
    ]) {
      expect(inspectNumericInput(text)).toMatchObject({
        code: 'NUMERIC_LIMIT_EXCEEDED',
      })
    }
  })

  it('rejects already-created oversized BigInts by magnitude', () => {
    const bound = 10n ** BigInt(NUMERIC_LIMITS.componentDigits)
    const largest = bound - 1n
    expect(parseNumber(largest).numerator).toBe(
      '9'.repeat(NUMERIC_LIMITS.componentDigits),
    )
    expect(parseNumber(-largest).numerator).toBe(
      '-' + '9'.repeat(NUMERIC_LIMITS.componentDigits),
    )
    for (const value of [bound, -bound, 10n ** 100_000n]) {
      expect(inspectNumericInput(value)).toMatchObject({
        code: 'NUMERIC_LIMIT_EXCEEDED',
      })
    }
  })
})

describe('inspectNumericInput', () => {
  it.each(['', '  ', '\t \r\n'])('distinguishes %j from zero', (input) => {
    expect(inspectNumericInput(input)).toEqual({ status: 'empty' })
    expect(() => parseNumber(input)).toThrow(
      expect.objectContaining({ code: 'EMPTY_INPUT' }),
    )
  })

  it.each([
    '-',
    '+',
    '.',
    '-.',
    '+.',
    '12.',
    '1e',
    '1e-',
    '1E+',
    '2/',
    '2/-',
    '2/+',
  ])('recognizes the unfinished input %j', (input) => {
    expect(inspectNumericInput(input)).toEqual({ status: 'incomplete' })
    expect(() => parseNumber(input)).toThrow(
      expect.objectContaining({ code: 'INCOMPLETE_INPUT' }),
    )
  })

  it('recognizes the selected locale’s unfinished decimal form', () => {
    expect(inspectNumericInput('۱۲٫', { locale: 'fa-IR' })).toEqual({
      status: 'incomplete',
    })
    expect(inspectNumericInput('۱٬۲۵۰٫', { locale: 'fa-IR' })).toEqual({
      status: 'incomplete',
    })
    expect(inspectNumericInput('۱۲.', { locale: 'fa-IR' })).toMatchObject({
      status: 'invalid',
    })
    expect(
      inspectNumericInput(`${'0'.repeat(NUMERIC_LIMITS.componentDigits + 1)}/`),
    ).toMatchObject({ code: 'NUMERIC_LIMIT_EXCEEDED' })
  })

  it('preserves fractional digits separately from the exact numeric value', () => {
    expect(inspectNumericInput('12.50')).toEqual({
      status: 'valid',
      value: { numerator: '25', denominator: '2' },
      metadata: { notation: 'decimal', fractionalDigits: 2 },
    })
    expect(inspectNumericInput('-1.500E1')).toEqual({
      status: 'valid',
      value: { numerator: '-15', denominator: '1' },
      metadata: { notation: 'scientific', fractionalDigits: 3 },
    })
    expect(inspectNumericInput('1/2')).toEqual({
      status: 'valid',
      value: { numerator: '1', denominator: '2' },
    })
    for (const input of ['0', '-0', '0.00']) {
      expect(inspectNumericInput(input)).toMatchObject({
        status: 'valid',
        value: { numerator: '0', denominator: '1' },
      })
    }
  })

  it('reports invalid options as programming errors without invoking getters', () => {
    const unsafeOptions = {
      get locale(): never {
        throw new Error('Getter was invoked.')
      },
    }
    for (const options of [null, [], 7, unsafeOptions]) {
      expect(() =>
        inspectNumericInput('', options as NumericParseOptions),
      ).toThrow(expect.objectContaining({ code: 'INVALID_NUMERIC_OPTIONS' }))
    }
    expect(() =>
      parseNumber('1', { locale: 'fr-FR' } as unknown as NumericParseOptions),
    ).toThrow(expect.objectContaining({ code: 'UNSUPPORTED_INPUT_LOCALE' }))
    expect(
      parseNumber(
        '1.5',
        Object.create({ locale: 'fa-IR' }) as NumericParseOptions,
      ),
    ).toEqual({ numerator: '3', denominator: '2' })
  })

  it('lets unexpected exceptions propagate', () => {
    const error = new Error('Input inspection failed.')
    const input = new Proxy(
      {},
      {
        getPrototypeOf() {
          throw error
        },
      },
    )
    expect(() => inspectNumericInput(input)).toThrow(error)
  })
})

describe('normalizeDigits', () => {
  it('maps every Persian and Arabic-Indic digit and preserves other characters', () => {
    expect(normalizeDigits('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩')).toBe('01234567890123456789')
    expect(normalizeDigits('−۱٬٢۵۰٫۷٥ kg\u200f')).toBe('−1٬250٫75 kg\u200f')
    expect(() => normalizeDigits(1 as unknown as string)).toThrow(
      QuantityKitNumericError,
    )
  })
})
