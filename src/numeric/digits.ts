import { QuantityKitNumericError } from './numeric-error.js'

export function normalizeDigits(text: string): string {
  if (typeof text !== 'string') {
    throw new QuantityKitNumericError(
      'INVALID_NUMERIC_INPUT',
      'Digit normalization requires a string.',
    )
  }

  return text.replace(/[۰-۹٠-٩]/gu, (digit) => {
    const code = digit.charCodeAt(0)
    const zero = code >= 0x06f0 ? 0x06f0 : 0x0660
    return String.fromCharCode(0x30 + code - zero)
  })
}
