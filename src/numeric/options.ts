import { QuantityKitNumericError } from './numeric-error.js'

export function checkNumericOptions(
  options: unknown,
): asserts options is object {
  if (
    typeof options !== 'object' ||
    options === null ||
    Array.isArray(options)
  ) {
    throw new QuantityKitNumericError(
      'INVALID_NUMERIC_OPTIONS',
      'Numeric options must be an object with named settings.',
    )
  }
}

export function ownNumericOption(options: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(options, key)
  if (descriptor === undefined) return undefined
  if (!Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
    throw new QuantityKitNumericError(
      'INVALID_NUMERIC_OPTIONS',
      `The ${key} option must be a data property.`,
    )
  }
  return descriptor.value
}
