import { checkIntermediate } from './limits.js'
import { QuantityKitNumericError } from './numeric-error.js'
import { readNumericInput } from './parse.js'
import { absBigInt, gcd, normalizeRational, toExactValue } from './rational.js'
import type { ExactValue, NumericInput } from './types.js'

export function addExact(left: NumericInput, right: NumericInput): ExactValue {
  return combine(left, right, false)
}

export function subtractExact(
  left: NumericInput,
  right: NumericInput,
): ExactValue {
  return combine(left, right, true)
}

function combine(
  left: NumericInput,
  right: NumericInput,
  subtract: boolean,
): ExactValue {
  const a = readNumericInput(left)
  const b = readNumericInput(right)
  const sharedDenominator = gcd(a.denominator, b.denominator)
  const leftScale = b.denominator / sharedDenominator
  const rightScale = a.denominator / sharedDenominator
  const leftNumerator = a.numerator * leftScale
  const rightNumerator = b.numerator * rightScale
  const numerator = subtract
    ? leftNumerator - rightNumerator
    : leftNumerator + rightNumerator

  // The shared factor keeps the common denominator at the least common multiple.
  return toExactValue(normalizeRational(numerator, a.denominator * leftScale))
}

export function multiplyExact(
  left: NumericInput,
  right: NumericInput,
): ExactValue {
  const a = readNumericInput(left)
  const b = readNumericInput(right)
  const leftCancellation = gcd(a.numerator, b.denominator)
  const rightCancellation = gcd(b.numerator, a.denominator)
  const numerator =
    (a.numerator / leftCancellation) * (b.numerator / rightCancellation)
  const denominator =
    (a.denominator / rightCancellation) * (b.denominator / leftCancellation)

  return toExactValue(normalizeRational(numerator, denominator))
}

export function divideExact(
  left: NumericInput,
  right: NumericInput,
): ExactValue {
  const a = readNumericInput(left)
  const b = readNumericInput(right)
  if (b.numerator === 0n) {
    throw new QuantityKitNumericError(
      'DIVISION_BY_ZERO',
      'Cannot divide an exact value by zero.',
    )
  }

  const numeratorCancellation = gcd(a.numerator, b.numerator)
  const denominatorCancellation = gcd(a.denominator, b.denominator)
  const numerator =
    (a.numerator / numeratorCancellation) *
    (b.denominator / denominatorCancellation)
  const denominator =
    (a.denominator / denominatorCancellation) *
    (b.numerator / numeratorCancellation)

  return toExactValue(normalizeRational(numerator, denominator))
}

export function compareExact(
  left: NumericInput,
  right: NumericInput,
): -1 | 0 | 1 {
  const a = readNumericInput(left)
  const b = readNumericInput(right)
  const sharedDenominator = gcd(a.denominator, b.denominator)
  const leftNumerator = a.numerator * (b.denominator / sharedDenominator)
  const rightNumerator = b.numerator * (a.denominator / sharedDenominator)
  checkIntermediate(leftNumerator)
  checkIntermediate(rightNumerator)

  if (leftNumerator < rightNumerator) return -1
  if (leftNumerator > rightNumerator) return 1
  return 0
}

export function negateExact(input: NumericInput): ExactValue {
  const { numerator, denominator } = readNumericInput(input)
  return toExactValue({ numerator: -numerator, denominator })
}

export function absExact(input: NumericInput): ExactValue {
  const { numerator, denominator } = readNumericInput(input)
  return toExactValue({ numerator: absBigInt(numerator), denominator })
}
