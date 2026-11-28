import type { PluralCategory } from '../locales/types.js'
import type { NumericErrorCode } from '../numeric/numeric-error.js'
import type {
  ExactValue,
  NumericInput,
  NumericInputLocale,
  RoundingMode,
} from '../numeric/types.js'
import type { SpellingErrorCode } from './spelling-error.js'

export type DecimalStyle = 'digits' | 'place-value' | 'natural'
export type LargeNumberPolicy = 'error' | 'power-sum'
export type TrailingZeroPolicy = 'trim' | 'preserve'

export interface PluralCategoryOptions {
  readonly locale?: string
  readonly inputLocale?: NumericInputLocale
  readonly decimalPlaces?: number
  readonly roundingMode?: RoundingMode
  readonly trailingZeros?: TrailingZeroPolicy
}

export interface SpellNumberOptions extends PluralCategoryOptions {
  readonly decimalStyle?: DecimalStyle
  readonly largeNumberPolicy?: LargeNumberPolicy
}

export interface PowerSumComponent {
  readonly coefficient: string
  readonly exponent: number
}

export interface NumberSpellingResult {
  readonly text: string
  readonly locale: string
  readonly original: ExactValue
  readonly value: ExactValue
  readonly changed: boolean
  readonly displayedDecimal?: string
  readonly powerSum?: readonly PowerSumComponent[]
}

export type NumberSpellingInspectionResult =
  | { readonly status: 'valid'; readonly result: NumberSpellingResult }
  | { readonly status: 'empty' }
  | { readonly status: 'incomplete' }
  | {
      readonly status: 'invalid'
      readonly code: NumericErrorCode | SpellingErrorCode
      readonly message: string
    }

export interface ResolvedPrecisionOptions {
  readonly decimalPlaces: number | undefined
  readonly roundingMode: RoundingMode | undefined
  readonly trailingZeros: TrailingZeroPolicy
}

export interface ResolvedSpellOptions extends ResolvedPrecisionOptions {
  readonly decimalStyle: DecimalStyle
  readonly largeNumberPolicy: LargeNumberPolicy
}

export interface SpellingOperations {
  readonly spellNumber: (
    input: NumericInput,
    options?: SpellNumberOptions,
  ) => string
  readonly spellNumberDetailed: (
    input: NumericInput,
    options?: SpellNumberOptions,
  ) => NumberSpellingResult
  readonly inspectNumberSpelling: (
    input: unknown,
    options?: SpellNumberOptions,
  ) => NumberSpellingInspectionResult
  readonly selectPluralCategory: (
    input: NumericInput,
    options?: PluralCategoryOptions,
  ) => PluralCategory
}
