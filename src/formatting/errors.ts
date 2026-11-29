export type FormattingErrorCode =
  | 'INVALID_FORMAT_OPTIONS'
  | 'INVALID_FORMAT_MODE'
  | 'INVALID_NUMBER_STYLE'
  | 'TARGET_UNIT_REQUIRED'
  | 'INVALID_DISPLAY_CHAIN'
  | 'INCOMPATIBLE_DISPLAY_UNITS'
  | 'MISSING_DISPLAY_PREFERENCE'
  | 'UNSUPPORTED_FORMAT_COMBINATION'
  | 'UNSUPPORTED_COMPACT_RANGE'
  | 'FORMATTING_LIMIT_EXCEEDED'

export class QuantityKitFormattingError extends Error {
  readonly code: FormattingErrorCode

  constructor(code: FormattingErrorCode, message: string) {
    super(message)
    this.name = 'QuantityKitFormattingError'
    this.code = code
  }
}

export const FORMATTING_LIMITS = /* @__PURE__ */ Object.freeze({
  units: 32,
  preferences: 64,
  textLength: 65_536,
})
