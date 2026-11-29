export type AlpineErrorCode =
  | 'INVALID_PLUGIN_OPTIONS'
  | 'INVALID_ALPINE_HOST'
  | 'INVALID_MAGIC_NAME'
  | 'DUPLICATE_MAGIC_NAME'
  | 'FORMATTER_REQUIRED'

export class QuantityKitAlpineError extends Error {
  readonly code: AlpineErrorCode

  constructor(code: AlpineErrorCode, message: string) {
    super(message)
    this.name = 'QuantityKitAlpineError'
    this.code = code
  }
}
