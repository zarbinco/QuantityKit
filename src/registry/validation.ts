import {
  QuantityKitConversionError,
  type ConversionErrorCode,
} from '../conversion/errors.js'

export function isRecord(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function readOwnData(
  object: object,
  key: string,
  code: ConversionErrorCode = 'INVALID_UNIT_DEFINITION',
): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(object, key)
  if (descriptor === undefined) return undefined
  if (!Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
    throw new QuantityKitConversionError(
      code,
      `The ${key} property must be a data property.`,
    )
  }
  return descriptor.value
}

export function readList(
  value: unknown,
  limit: number,
  label: string,
  code: ConversionErrorCode,
): readonly unknown[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) {
    throw new QuantityKitConversionError(code, `${label} must be an array.`)
  }

  const length = readOwnData(value, 'length', code)
  if (
    typeof length !== 'number' ||
    !Number.isSafeInteger(length) ||
    length < 0
  ) {
    throw new QuantityKitConversionError(
      code,
      `${label} has an invalid array length.`,
    )
  }
  if (length > limit) {
    throw new QuantityKitConversionError(
      'CONVERSION_LIMIT_EXCEEDED',
      `${label} exceeds the limit of ${limit} entries.`,
    )
  }

  return Array.from({ length }, (_, index) =>
    readOwnData(value, String(index), code),
  )
}
