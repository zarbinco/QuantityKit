import type { NumericErrorCode } from './numeric-error.js'

export interface ExactValue {
  readonly numerator: string
  readonly denominator: string
}

export type NumericInput = string | bigint | number | ExactValue

export type NumericInputLocale = 'en-US' | 'en-GB' | 'fa-IR'

export interface NumericParseOptions {
  readonly locale?: NumericInputLocale
}

export interface NumericInputMetadata {
  readonly notation: 'decimal' | 'scientific'
  readonly fractionalDigits: number
}

export type NumericInspectionResult =
  | {
      readonly status: 'valid'
      readonly value: ExactValue
      readonly metadata?: NumericInputMetadata
    }
  | { readonly status: 'empty' }
  | { readonly status: 'incomplete' }
  | {
      readonly status: 'invalid'
      readonly code: NumericErrorCode
      readonly message: string
    }

export type RoundingMode =
  | 'toward-zero'
  | 'away-from-zero'
  | 'floor'
  | 'ceil'
  | 'half-up'
  | 'half-down'
  | 'half-even'

export interface RoundingOptions {
  readonly decimalPlaces: number
  readonly mode: RoundingMode
}

export interface RoundingResult {
  readonly original: ExactValue
  readonly value: ExactValue
  readonly changed: boolean
}

export interface DecimalStringOptions {
  readonly decimalPlaces?: number
  readonly mode?: RoundingMode
}
