export type SpellingErrorCode =
  | 'UNSUPPORTED_OUTPUT_LOCALE'
  | 'INVALID_SPELLING_OPTIONS'
  | 'INVALID_DECIMAL_STYLE'
  | 'INVALID_LARGE_NUMBER_POLICY'
  | 'UNSUPPORTED_SPELLING_RANGE'
  | 'SPELLING_OUTPUT_LIMIT_EXCEEDED'
  | 'INVALID_LOCALE_DEFINITION'
  | 'DUPLICATE_LOCALE'

export class QuantityKitSpellingError extends Error {
  readonly code: SpellingErrorCode

  constructor(code: SpellingErrorCode, message: string) {
    super(message)
    this.name = 'QuantityKitSpellingError'
    this.code = code
  }
}
