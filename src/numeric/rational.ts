import { checkComponent, checkIntermediate, NUMERIC_LIMITS } from './limits.js'
import { QuantityKitNumericError } from './numeric-error.js'
import type { ExactValue } from './types.js'

export interface Rational {
  readonly numerator: bigint
  readonly denominator: bigint
}

const integerComponent = /^[+-]?[0-9]+$/u

export function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value
}

export function gcd(left: bigint, right: bigint): bigint {
  let a = absBigInt(left)
  let b = absBigInt(right)

  while (b !== 0n) {
    const remainder = a % b
    a = b
    b = remainder
  }

  return a
}

export function normalizeRational(
  numerator: bigint,
  denominator: bigint,
): Rational {
  if (denominator === 0n) {
    throw new QuantityKitNumericError(
      'DIVISION_BY_ZERO',
      'A rational denominator cannot be zero.',
    )
  }

  checkIntermediate(numerator)
  checkIntermediate(denominator)

  if (numerator === 0n) return { numerator: 0n, denominator: 1n }

  const gcdMagnitude = gcd(numerator, denominator)
  const divisor = denominator < 0n ? -gcdMagnitude : gcdMagnitude
  const reducedNumerator = numerator / divisor
  const reducedDenominator = denominator / divisor
  checkComponent(reducedNumerator)
  checkComponent(reducedDenominator)

  return { numerator: reducedNumerator, denominator: reducedDenominator }
}

export function toExactValue(value: Rational): ExactValue {
  return Object.freeze({
    numerator: value.numerator.toString(),
    denominator: value.denominator.toString(),
  })
}

export function readFraction(numerator: string, denominator: string): Rational {
  return normalizeRational(
    readIntegerComponent(numerator),
    readIntegerComponent(denominator),
  )
}

export function readRationalObject(input: object): Rational {
  const prototype: object | null = Object.getPrototypeOf(input)
  if (prototype !== null && Object.getPrototypeOf(prototype) !== null) {
    throw new QuantityKitNumericError(
      'INVALID_RATIONAL',
      'A rational value must be a plain object.',
    )
  }

  // Read property descriptors to validate input data without invoking getters.
  const numerator = readOwnComponent(input, 'numerator')
  const denominator = readOwnComponent(input, 'denominator')
  if (numerator === undefined || denominator === undefined) {
    throw new QuantityKitNumericError(
      'INVALID_RATIONAL',
      'A rational value must have its own numerator and denominator properties containing integer strings.',
    )
  }

  return readFraction(numerator, denominator)
}

function readOwnComponent(
  input: object,
  key: keyof Rational,
): string | undefined {
  const property = Object.getOwnPropertyDescriptor(input, key)
  if (
    property === undefined ||
    !Object.prototype.hasOwnProperty.call(property, 'value')
  ) {
    return undefined
  }
  return typeof property.value === 'string' ? property.value : undefined
}

function readIntegerComponent(text: string): bigint {
  const signLength = text.startsWith('+') || text.startsWith('-') ? 1 : 0
  if (text.length - signLength > NUMERIC_LIMITS.componentDigits) {
    throw new QuantityKitNumericError(
      'NUMERIC_LIMIT_EXCEEDED',
      `A rational component must contain at most ${NUMERIC_LIMITS.componentDigits} digits.`,
    )
  }

  if (!integerComponent.test(text)) {
    throw new QuantityKitNumericError(
      'INVALID_RATIONAL',
      'Rational components must be signed integers.',
    )
  }

  return BigInt(text)
}
