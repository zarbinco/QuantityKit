import { QuantityKitConversionError } from '../conversion/errors.js'
import { UNIT_LIMITS } from '../registry/limits.js'
import type { PhysicalDimension } from '../registry/types.js'
import { isRecord, readOwnData } from '../registry/validation.js'

const dimensionAxes = [
  'length',
  'mass',
  'time',
  'electricCurrent',
  'temperature',
  'amountOfSubstance',
  'luminousIntensity',
] as const

type DimensionAxis = (typeof dimensionAxes)[number]
type DimensionValues = Partial<Record<DimensionAxis, number>>

export function normalizeDimension(input: unknown): PhysicalDimension {
  if (!isRecord(input))
    throw invalidDimension(
      'A dimension must be an object of SI base exponents.',
    )

  for (const axis of Reflect.ownKeys(input)) {
    if (!dimensionAxes.some((supported) => supported === axis)) {
      throw invalidDimension(
        'The dimension contains an unsupported SI base axis.',
      )
    }
  }

  const dimension: DimensionValues = Object.create(null)
  for (const axis of dimensionAxes) {
    if (!Object.prototype.hasOwnProperty.call(input, axis)) continue
    const exponent = readOwnData(input, axis, 'INVALID_DIMENSION')
    checkExponent(exponent)
    if (exponent !== 0) dimension[axis] = exponent
  }
  return Object.freeze(dimension)
}

export function dimensionsEqual(
  left: PhysicalDimension,
  right: PhysicalDimension,
): boolean {
  return dimensionAxes.every((axis) => (left[axis] ?? 0) === (right[axis] ?? 0))
}

export function combineDimensions(
  terms: readonly { dimension: PhysicalDimension; exponent: number }[],
): PhysicalDimension {
  const dimension: DimensionValues = Object.create(null)
  for (const axis of dimensionAxes) {
    // Check the final sum so opposing terms may cancel before applying the dimension limit.
    let exponent = 0
    for (const term of terms)
      exponent += (term.dimension[axis] ?? 0) * term.exponent
    checkExponent(exponent)
    if (exponent !== 0) dimension[axis] = exponent
  }
  return Object.freeze(dimension)
}

function checkExponent(exponent: unknown): asserts exponent is number {
  if (
    typeof exponent !== 'number' ||
    !Number.isSafeInteger(exponent) ||
    Math.abs(exponent) > UNIT_LIMITS.dimensionExponent
  ) {
    throw invalidDimension(
      `Dimension exponents must be safe integers between -${UNIT_LIMITS.dimensionExponent} and ${UNIT_LIMITS.dimensionExponent}.`,
    )
  }
}

function invalidDimension(message: string): QuantityKitConversionError {
  return new QuantityKitConversionError('INVALID_DIMENSION', message)
}
