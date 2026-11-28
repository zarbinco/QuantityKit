import { normalizeDigits } from './digits.js'
import { checkComponent, NUMERIC_LIMITS } from './limits.js'
import {
  QuantityKitNumericError,
  type NumericErrorCode,
} from './numeric-error.js'
import { checkNumericOptions, ownNumericOption } from './options.js'
import {
  normalizeRational,
  readFraction,
  readRationalObject,
  toExactValue,
  type Rational,
} from './rational.js'
import type {
  ExactValue,
  NumericInput,
  NumericInputLocale,
  NumericInputMetadata,
  NumericInspectionResult,
  NumericParseOptions,
} from './types.js'

type InvalidInput = Extract<NumericInspectionResult, { status: 'invalid' }>
type ParsedInput =
  | { status: 'valid'; value: Rational; metadata?: NumericInputMetadata }
  | Exclude<NumericInspectionResult, { status: 'valid' }>

const digits = /^[0-9]*$/u
const signedInteger = /^[+-]?[0-9]+$/u

export function parseNumber(
  input: NumericInput,
  options?: NumericParseOptions,
): ExactValue {
  return toExactValue(readNumericInput(input, options))
}

export function inspectNumericInput(
  input: unknown,
  options?: NumericParseOptions,
): NumericInspectionResult {
  const result = inspectRationalInput(input, options)
  if (result.status !== 'valid') return result

  return { ...result, value: toExactValue(result.value) }
}

export function readNumericInput(
  input: unknown,
  options?: NumericParseOptions,
): Rational {
  return requireCompleteNumericInput(inspectRationalInput(input, options)).value
}

export function requireCompleteNumericInput<Valid extends { status: 'valid' }>(
  result: Valid | Exclude<NumericInspectionResult, { status: 'valid' }>,
): Valid {
  switch (result.status) {
    case 'valid':
      return result
    case 'empty':
      throw new QuantityKitNumericError(
        'EMPTY_INPUT',
        'A numeric value is required.',
      )
    case 'incomplete':
      throw new QuantityKitNumericError(
        'INCOMPLETE_INPUT',
        'Finish entering the numeric value.',
      )
    case 'invalid':
      throw new QuantityKitNumericError(result.code, result.message)
  }
}

export function inspectRationalInput(
  input: unknown,
  options?: NumericParseOptions,
): ParsedInput {
  const locale = readInputLocale(options)

  try {
    if (typeof input === 'string') return readNumericText(input, locale)
    if (typeof input === 'number') return readNumber(input)
    if (typeof input === 'bigint') {
      checkComponent(input)
      return { status: 'valid', value: { numerator: input, denominator: 1n } }
    }
    if (typeof input === 'object' && input !== null && !Array.isArray(input)) {
      return { status: 'valid', value: readRationalObject(input) }
    }
    return invalid(
      'INVALID_NUMERIC_INPUT',
      'Use numeric text, a safe integer, a BigInt, or a rational object.',
    )
  } catch (error) {
    if (!(error instanceof QuantityKitNumericError)) throw error
    return invalid(error.code, error.message)
  }
}

export function readInputLocale(
  options: unknown,
): NumericInputLocale | undefined {
  if (options === undefined) return undefined

  checkNumericOptions(options)
  const locale = ownNumericOption(options, 'locale')
  if (
    locale === undefined ||
    locale === 'en-US' ||
    locale === 'en-GB' ||
    locale === 'fa-IR'
  )
    return locale

  throw new QuantityKitNumericError(
    'UNSUPPORTED_INPUT_LOCALE',
    'Numeric input locale must be en-US, en-GB, or fa-IR.',
  )
}

function readNumber(input: number): ParsedInput {
  if (!Number.isFinite(input))
    return invalid('NON_FINITE_NUMBER', 'A JavaScript number must be finite.')
  if (!Number.isInteger(input))
    return invalid(
      'FRACTIONAL_NUMBER_NOT_SUPPORTED',
      'Use a decimal string or fraction for an exact fractional value.',
    )
  if (!Number.isSafeInteger(input))
    return invalid(
      'UNSAFE_INTEGER',
      'Use an integer string or BigInt outside the safe integer range.',
    )

  return {
    status: 'valid',
    value: { numerator: BigInt(input), denominator: 1n },
  }
}

function readNumericText(
  raw: string,
  locale: NumericInputLocale | undefined,
): ParsedInput {
  if (raw.length > NUMERIC_LIMITS.inputLength) {
    return invalid(
      'NUMERIC_LIMIT_EXCEEDED',
      `Numeric text exceeds ${NUMERIC_LIMITS.inputLength} characters.`,
    )
  }

  const text = normalizeDigits(trimNumericText(raw)).replace(/\u2212/gu, '-')
  if (text === '') return { status: 'empty' }

  const slash = text.indexOf('/')
  if (slash >= 0) {
    if (locale !== undefined) return invalidSyntax()
    return readFractionText(text.slice(0, slash), text.slice(slash + 1))
  }

  return readDecimalText(text, locale)
}

function readFractionText(numerator: string, denominator: string): ParsedInput {
  if (denominator === '' || denominator === '+' || denominator === '-') {
    if (!signedInteger.test(numerator)) {
      return invalid(
        'INVALID_RATIONAL',
        'A fraction requires signed or unsigned integer components.',
      )
    }
    if (withoutSign(numerator).length > NUMERIC_LIMITS.componentDigits) {
      return invalid(
        'NUMERIC_LIMIT_EXCEEDED',
        `A rational component exceeds ${NUMERIC_LIMITS.componentDigits} digits.`,
      )
    }
    return { status: 'incomplete' }
  }

  return { status: 'valid', value: readFraction(numerator, denominator) }
}

function readDecimalText(
  text: string,
  locale: NumericInputLocale | undefined,
): ParsedInput {
  const exponentIndex = locale === undefined ? text.search(/[eE]/u) : -1
  const coefficient = exponentIndex < 0 ? text : text.slice(0, exponentIndex)
  const unsigned = withoutSign(coefficient)
  const decimalSeparator = locale === 'fa-IR' ? '٫' : '.'
  const groupingSeparator =
    locale === undefined ? undefined : locale === 'fa-IR' ? '٬' : ','
  const decimalIndex = unsigned.indexOf(decimalSeparator)
  let integer = decimalIndex < 0 ? unsigned : unsigned.slice(0, decimalIndex)
  const fraction = decimalIndex < 0 ? '' : unsigned.slice(decimalIndex + 1)

  if (groupingSeparator !== undefined) {
    if (fraction.includes(groupingSeparator)) return invalidGrouping()
    if (integer.includes(groupingSeparator)) {
      const groups = integer.split(groupingSeparator)
      if (
        !groups.every(
          (group, index) =>
            digits.test(group) &&
            (index === 0
              ? group.length >= 1 && group.length <= 3
              : group.length === 3),
        )
      ) {
        return invalidGrouping()
      }
      integer = groups.join('')
    }
  }

  if (!digits.test(integer) || !digits.test(fraction)) return invalidSyntax()

  const digitCount = integer.length + fraction.length
  const endsWithDecimal = decimalIndex >= 0 && fraction === ''
  if (
    digitCount > NUMERIC_LIMITS.decimalDigits ||
    (endsWithDecimal && digitCount === NUMERIC_LIMITS.decimalDigits)
  ) {
    return invalid(
      'NUMERIC_LIMIT_EXCEEDED',
      `A decimal coefficient exceeds ${NUMERIC_LIMITS.decimalDigits} digits.`,
    )
  }
  if (digitCount === 0 || endsWithDecimal) {
    return exponentIndex < 0 ? { status: 'incomplete' } : invalidSyntax()
  }

  let exponent = 0
  if (exponentIndex >= 0) {
    const exponentText = text.slice(exponentIndex + 1)
    const magnitude = withoutSign(exponentText)
    if (!digits.test(magnitude)) return invalidSyntax()
    if (magnitude === '') return { status: 'incomplete' }

    for (const character of magnitude) {
      exponent = exponent * 10 + character.charCodeAt(0) - 48
      if (exponent > NUMERIC_LIMITS.exponent) {
        return invalid(
          'NUMERIC_LIMIT_EXCEEDED',
          `An exponent must have magnitude at most ${NUMERIC_LIMITS.exponent}.`,
        )
      }
    }
    if (exponentText.startsWith('-')) exponent = -exponent
  }

  const numerator = BigInt(
    `${coefficient.startsWith('-') ? '-' : ''}${integer}${fraction}`,
  )
  // The validated digit count and exponent bound the combined scale before exponentiation.
  const shift = exponent - fraction.length
  const value =
    numerator === 0n || shift === 0
      ? { numerator, denominator: 1n }
      : shift > 0
        ? normalizeRational(numerator * 10n ** BigInt(shift), 1n)
        : normalizeRational(numerator, 10n ** BigInt(-shift))

  return {
    status: 'valid',
    value,
    metadata: {
      notation: exponentIndex < 0 ? 'decimal' : 'scientific',
      fractionalDigits: fraction.length,
    },
  }
}

function withoutSign(text: string): string {
  return text.startsWith('-') || text.startsWith('+') ? text.slice(1) : text
}

function trimNumericText(text: string): string {
  let start = 0
  let end = text.length
  while (start < end && isAsciiWhitespace(text.charCodeAt(start))) start++
  while (end > start && isAsciiWhitespace(text.charCodeAt(end - 1))) end--
  return text.slice(start, end)
}

function isAsciiWhitespace(code: number): boolean {
  return code === 32 || code === 9 || code === 10 || code === 13
}

function invalid(code: NumericErrorCode, message: string): InvalidInput {
  return { status: 'invalid', code, message }
}

function invalidSyntax(): InvalidInput {
  return invalid(
    'INVALID_NUMERIC_INPUT',
    'The text does not match the selected numeric syntax.',
  )
}

function invalidGrouping(): InvalidInput {
  return invalid(
    'INVALID_GROUPING',
    'Grouping requires one to three initial digits followed by groups of three.',
  )
}
