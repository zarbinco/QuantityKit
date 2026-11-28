import { QuantityKitNumericError } from './numeric-error.js'

export const NUMERIC_LIMITS = /* @__PURE__ */ Object.freeze({
  inputLength: 4096,
  decimalDigits: 1024,
  exponent: 1024,
  componentDigits: 2048,
  intermediateDigits: 4096,
  decimalPlaces: 1024,
  outputLength: 4096,
})

const COMPONENT_BOUND = /* @__PURE__ */ decimalBound('componentDigits')
const INTERMEDIATE_BOUND = /* @__PURE__ */ decimalBound('intermediateDigits')

function decimalBound(key: 'componentDigits' | 'intermediateDigits'): bigint {
  return 10n ** BigInt(NUMERIC_LIMITS[key])
}

export function checkComponent(value: bigint): void {
  if (value <= -COMPONENT_BOUND || value >= COMPONENT_BOUND) {
    throw new QuantityKitNumericError(
      'NUMERIC_LIMIT_EXCEEDED',
      `A rational component exceeds ${NUMERIC_LIMITS.componentDigits} digits.`,
    )
  }
}

export function checkIntermediate(value: bigint): void {
  if (value <= -INTERMEDIATE_BOUND || value >= INTERMEDIATE_BOUND) {
    throw new QuantityKitNumericError(
      'NUMERIC_LIMIT_EXCEEDED',
      `An arithmetic intermediate exceeds ${NUMERIC_LIMITS.intermediateDigits} digits.`,
    )
  }
}
