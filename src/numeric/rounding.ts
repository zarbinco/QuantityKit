import { checkIntermediate, NUMERIC_LIMITS } from './limits.js'
import { QuantityKitNumericError } from './numeric-error.js'
import { checkNumericOptions, ownNumericOption } from './options.js'
import { readNumericInput } from './parse.js'
import { absBigInt, gcd, normalizeRational, toExactValue } from './rational.js'
import type { Rational } from './rational.js'
import type {
  NumericInput,
  RoundingMode,
  RoundingOptions,
  RoundingResult,
} from './types.js'

const roundingModes: readonly RoundingMode[] = [
  'toward-zero',
  'away-from-zero',
  'floor',
  'ceil',
  'half-up',
  'half-down',
  'half-even',
]

export function roundExact(
  input: NumericInput,
  options: RoundingOptions,
): RoundingResult {
  checkNumericOptions(options)
  const decimalPlaces = readDecimalPlaces(
    ownNumericOption(options, 'decimalPlaces'),
  )
  const mode = readRoundingMode(ownNumericOption(options, 'mode'))
  const rational = readNumericInput(input)
  const quantized = quantizeRational(rational, decimalPlaces, mode)
  const original = toExactValue(rational)
  const value = quantized.changed
    ? toExactValue(roundedRational(rational, quantized))
    : original
  return Object.freeze({ original, value, changed: quantized.changed })
}

export function readDecimalPlaces(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new QuantityKitNumericError(
      'INVALID_PRECISION',
      'Decimal places must be a non-negative safe integer.',
    )
  }
  if (value > NUMERIC_LIMITS.decimalPlaces) {
    throw new QuantityKitNumericError(
      'NUMERIC_LIMIT_EXCEEDED',
      `Decimal places must be at most ${NUMERIC_LIMITS.decimalPlaces}.`,
    )
  }
  return value
}

export function readRoundingMode(value: unknown): RoundingMode {
  const mode = roundingModes.find((candidate) => candidate === value)
  if (mode === undefined) {
    throw new QuantityKitNumericError(
      'INVALID_ROUNDING_MODE',
      'Choose a supported rounding mode.',
    )
  }
  return mode
}

interface QuantizedRational {
  readonly scaledInteger: bigint
  readonly scale: bigint
  readonly changed: boolean
}

export function roundedRational(
  original: Rational,
  result: QuantizedRational,
): Rational {
  return result.changed
    ? normalizeRational(result.scaledInteger, result.scale)
    : original
}

export function quantizeRational(
  rational: Rational,
  decimalPlaces: number,
  mode?: RoundingMode,
): QuantizedRational {
  const scale = 10n ** BigInt(decimalPlaces)
  // Cancel the shared factors before multiplying to keep the scaled numerator small.
  const common = gcd(rational.denominator, scale)
  const numerator = rational.numerator * (scale / common)
  checkIntermediate(numerator)
  const denominator = rational.denominator / common
  const truncated = numerator / denominator
  const remainder = absBigInt(numerator % denominator)
  if (remainder === 0n)
    return { scaledInteger: truncated, scale, changed: false }

  if (mode === undefined) {
    throw new QuantityKitNumericError(
      'ROUNDING_REQUIRED',
      'This value requires an explicit rounding mode at the requested precision.',
    )
  }

  const negative = numerator < 0n
  const increment = shouldIncrement(
    mode,
    negative,
    truncated,
    remainder,
    denominator,
  )
  const adjustment = increment ? (negative ? -1n : 1n) : 0n
  return { scaledInteger: truncated + adjustment, scale, changed: true }
}

function shouldIncrement(
  mode: RoundingMode,
  negative: boolean,
  quotient: bigint,
  remainder: bigint,
  denominator: bigint,
): boolean {
  switch (mode) {
    case 'toward-zero':
      return false
    case 'away-from-zero':
      return true
    case 'floor':
      return negative
    case 'ceil':
      return !negative
    case 'half-up':
      return remainder * 2n >= denominator
    case 'half-down':
      return remainder * 2n > denominator
    case 'half-even': {
      const doubled = remainder * 2n
      return (
        doubled > denominator ||
        (doubled === denominator && quotient % 2n !== 0n)
      )
    }
  }
}
