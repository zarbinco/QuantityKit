export type QuantityKitConfigurationErrorCode =
  | 'INVALID_OPTIONS'
  | 'INVALID_LOCALE'
  | 'INVALID_UNIT_ALIASES'
  | 'INVALID_UNIT_ALIAS'
  | 'DUPLICATE_UNIT_ALIAS'

export class QuantityKitConfigurationError extends Error {
  readonly code: QuantityKitConfigurationErrorCode

  constructor(code: QuantityKitConfigurationErrorCode, message: string) {
    super(message)
    this.name = 'QuantityKitConfigurationError'
    this.code = code
  }
}
