import type {
  UnitLocalizer,
  UnitNameDisplay,
  UnitNameFallback,
} from '../catalog/unit-localizer.js'
import type { ConversionErrorCode } from '../conversion/errors.js'
import type { QuantityKit } from '../core/create-quantity-kit.js'
import type { LocaleDefinition } from '../locales/types.js'
import type { NumericErrorCode } from '../numeric/numeric-error.js'
import type {
  ExactValue,
  NumericInput,
  RoundingMode,
} from '../numeric/types.js'
import type {
  ConversionResult,
  ConversionSettings,
  RegisteredUnit,
  UnitReference,
  UnitRegistry,
} from '../registry/types.js'
import type { SpellingErrorCode } from '../spelling/spelling-error.js'
import type {
  DecimalStyle,
  LargeNumberPolicy,
  TrailingZeroPolicy,
} from '../spelling/types.js'
import type { UnitLocalizationErrorCode } from '../catalog/unit-localizer.js'
import type { FormattingErrorCode } from './errors.js'

export type QuantityMode = 'preserve' | 'target' | 'auto' | 'mixed'
export type QuantityNumberStyle = 'digits' | 'words' | 'compact' | 'both'
export type NumberingSystem = 'locale' | 'latn' | 'arabext' | 'arab'

export interface QuantityFormatOptions extends ConversionSettings {
  readonly mode?: QuantityMode
  readonly to?: UnitReference
  readonly units?: readonly UnitReference[]
  readonly preference?: string
  readonly minimumUnit?: UnitReference
  readonly maximumUnit?: UnitReference
  readonly zeroUnit?: UnitReference
  readonly threshold?: NumericInput
  readonly showZeroParts?: boolean
  readonly numberStyle?: QuantityNumberStyle
  readonly unitDisplay?: UnitNameDisplay
  readonly unitFallback?: UnitNameFallback
  readonly numberingSystem?: NumberingSystem
  readonly grouping?: boolean
  readonly decimalPlaces?: number
  readonly roundingMode?: RoundingMode
  readonly trailingZeros?: TrailingZeroPolicy
  readonly decimalStyle?: DecimalStyle
  readonly largeNumberPolicy?: LargeNumberPolicy
  readonly fractionDisplay?: 'decimal' | 'ratio'
  readonly compactOverflow?: 'error' | 'standard'
  readonly locale?: string
}

export type DisplayPreferences = Readonly<
  Record<string, readonly UnitReference[]>
>

export interface QuantityFormatterOptions {
  readonly kit?: QuantityKit
  readonly registry?: UnitRegistry
  readonly unitLocalizer?: UnitLocalizer
  readonly locale?: string
  readonly defaults?: Omit<QuantityFormatOptions, 'context' | 'relationship'>
  readonly preferences?: DisplayPreferences
}

export interface CompactScale {
  readonly name: string
  readonly power: number
  readonly coefficient: ExactValue
  readonly decimal: string
}

export interface QuantityComponent {
  readonly unit: string
  readonly value: ExactValue
}

export interface QuantityDisplayPart extends QuantityComponent {
  readonly text: string
  readonly numberText: string
  readonly unitText: string
  readonly numericText?: string
  readonly writtenText?: string
  readonly compact?: CompactScale
}

export interface QuantityDecomposition {
  readonly conversion: ConversionResult
  readonly displayed: ExactValue
  readonly sign: -1 | 0 | 1
  readonly displayParts: readonly QuantityComponent[]
  readonly changedByRounding: boolean
}

export interface QuantityFormatResult
  extends QuantityDecomposition, RenderedDisplay {
  readonly mode: QuantityMode
  readonly numberStyle: QuantityNumberStyle
  readonly locale: string
  readonly direction: LocaleDefinition['direction']
  readonly displayParts: readonly QuantityDisplayPart[]
}

export type QuantityInspectionResult =
  | { readonly status: 'empty' | 'incomplete' }
  | { readonly status: 'valid'; readonly result: QuantityFormatResult }
  | {
      readonly status: 'invalid'
      readonly code:
        | FormattingErrorCode
        | NumericErrorCode
        | ConversionErrorCode
        | SpellingErrorCode
        | UnitLocalizationErrorCode
      readonly message: string
    }

export interface QuantityFormatter {
  readonly formatQuantity: (
    input: NumericInput,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => string
  readonly formatQuantityDetailed: (
    input: NumericInput,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => QuantityFormatResult
  readonly inspectQuantity: (
    input: unknown,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => QuantityInspectionResult
  readonly decomposeQuantity: (
    input: NumericInput,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => QuantityDecomposition
}

export interface ResolvedFormatOptions extends Omit<
  QuantityFormatOptions,
  'threshold'
> {
  readonly mode: QuantityMode
  readonly numberStyle: QuantityNumberStyle
  readonly unitDisplay: UnitNameDisplay
  readonly unitFallback: UnitNameFallback
  readonly numberingSystem: NumberingSystem
  readonly grouping: boolean
  readonly trailingZeros: TrailingZeroPolicy
  readonly decimalStyle: DecimalStyle
  readonly largeNumberPolicy: LargeNumberPolicy
  readonly fractionDisplay: 'decimal' | 'ratio'
  readonly compactOverflow: 'error' | 'standard'
  readonly showZeroParts: boolean
  readonly threshold: ExactValue
}

export interface PreparedValue {
  readonly value: ExactValue
  readonly changed: boolean
  readonly decimal?: string
  readonly compact?: CompactScale
}

export interface PlannedPart {
  readonly unit: RegisteredUnit
  readonly value: ExactValue
  readonly decimal?: string
  readonly compact?: CompactScale
}

export interface DisplayPlan {
  readonly conversion: ConversionResult
  readonly displayed: ExactValue
  readonly sign: -1 | 0 | 1
  readonly parts: readonly PlannedPart[]
  readonly changedByRounding: boolean
}

export interface RenderedDisplay {
  readonly text: string
  readonly numericText?: string
  readonly writtenText?: string
  readonly displayParts: readonly QuantityDisplayPart[]
}
