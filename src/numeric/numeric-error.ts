export type NumericErrorCode =
  | 'INVALID_NUMERIC_OPTIONS'
  | 'INVALID_NUMERIC_INPUT'
  | 'EMPTY_INPUT'
  | 'INCOMPLETE_INPUT'
  | 'UNSAFE_INTEGER'
  | 'FRACTIONAL_NUMBER_NOT_SUPPORTED'
  | 'NON_FINITE_NUMBER'
  | 'INVALID_GROUPING'
  | 'INVALID_RATIONAL'
  | 'DIVISION_BY_ZERO'
  | 'NON_TERMINATING_DECIMAL'
  | 'INVALID_PRECISION'
  | 'INVALID_ROUNDING_MODE'
  | 'ROUNDING_REQUIRED'
  | 'UNSUPPORTED_INPUT_LOCALE'
  | 'NUMERIC_LIMIT_EXCEEDED'

export class QuantityKitNumericError extends Error {
  readonly code: NumericErrorCode

  constructor(code: NumericErrorCode, message: string) {
    super(message)
    this.name = 'QuantityKitNumericError'
    this.code = code
  }
}
