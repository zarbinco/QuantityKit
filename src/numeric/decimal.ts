import { NUMERIC_LIMITS } from './limits.js'
import { QuantityKitNumericError } from './numeric-error.js'
import { checkNumericOptions, ownNumericOption } from './options.js'
import { readNumericInput } from './parse.js'
import { absBigInt, type Rational } from './rational.js'
import {
  quantizeRational,
  readDecimalPlaces,
  readRoundingMode,
} from './rounding.js'
import type { DecimalStringOptions, NumericInput } from './types.js'

export function toDecimalString(
  input: NumericInput,
  options: DecimalStringOptions = {},
): string {
  checkNumericOptions(options)
  const requestedPrecision = ownNumericOption(options, 'decimalPlaces')
  const requestedMode = ownNumericOption(options, 'mode')
  if (requestedPrecision !== undefined) {
    const decimalPlaces = readDecimalPlaces(requestedPrecision)
    const mode =
      requestedMode === undefined ? undefined : readRoundingMode(requestedMode)
    const { scaledInteger } = quantizeRational(
      readNumericInput(input),
      decimalPlaces,
      mode,
    )
    return writeDecimal(scaledInteger, decimalPlaces)
  }
  if (requestedMode !== undefined) {
    throw new QuantityKitNumericError(
      'INVALID_PRECISION',
      'A rounding mode requires explicit decimal places.',
    )
  }

  return serializeExactRational(readNumericInput(input))
}

export function serializeExactRational(rational: Rational): string {
  const decimalPlaces = exactDecimalPlaces(rational.denominator)
  // Exact terminating expansions can need more places than callers can request for rounding.
  // Check their full length before constructing a power of ten for the fractional part.
  const integerDigits = (
    absBigInt(rational.numerator) / rational.denominator
  ).toString().length
  checkDecimalLength(integerDigits, decimalPlaces, rational.numerator < 0n)
  const { scaledInteger } = quantizeRational(rational, decimalPlaces)
  return writeDecimal(scaledInteger, decimalPlaces)
}

function exactDecimalPlaces(denominator: bigint): number {
  // A reduced denominator divides a power of ten only if its prime factors are 2 and 5.
  let rest = denominator
  let twos = 0
  let fives = 0
  while (rest % 2n === 0n) {
    rest /= 2n
    twos += 1
  }
  while (rest % 5n === 0n) {
    rest /= 5n
    fives += 1
  }
  if (rest !== 1n) {
    throw new QuantityKitNumericError(
      'NON_TERMINATING_DECIMAL',
      'This value has no terminating decimal form. Specify decimal places and a rounding mode.',
    )
  }
  return twos > fives ? twos : fives
}

function checkDecimalLength(
  integerDigits: number,
  decimalPlaces: number,
  negative: boolean,
): void {
  const fractionLength = decimalPlaces === 0 ? 0 : decimalPlaces + 1
  const signLength = negative ? 1 : 0
  if (
    integerDigits + fractionLength + signLength >
    NUMERIC_LIMITS.outputLength
  ) {
    throw new QuantityKitNumericError(
      'NUMERIC_LIMIT_EXCEEDED',
      `Decimal output exceeds ${NUMERIC_LIMITS.outputLength} characters.`,
    )
  }
}

export function writeDecimal(
  scaledInteger: bigint,
  decimalPlaces: number,
): string {
  const magnitude = absBigInt(scaledInteger).toString()
  const negative = scaledInteger < 0n
  const integerDigits = Math.max(1, magnitude.length - decimalPlaces)
  checkDecimalLength(integerDigits, decimalPlaces, negative)

  const sign = negative ? '-' : ''
  if (decimalPlaces === 0) return `${sign}${magnitude}`

  const digits = magnitude.padStart(integerDigits + decimalPlaces, '0')
  return `${sign}${digits.slice(0, integerDigits)}.${digits.slice(integerDigits)}`
}
