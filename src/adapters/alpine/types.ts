import type { QuantityKit } from '../../core/create-quantity-kit.js'
import type {
  QuantityDecomposition,
  QuantityFormatOptions,
  QuantityFormatResult,
  QuantityFormatter,
  QuantityInspectionResult,
  QuantityMode,
  QuantityNumberStyle,
} from '../../formatting/types.js'
import type { NumericInput } from '../../numeric/types.js'
import type {
  ConversionResult,
  ConversionSettings,
  UnitReference,
} from '../../registry/types.js'
import type {
  NumberSpellingInspectionResult,
  SpellNumberOptions,
} from '../../spelling/types.js'

export interface QuantityPluginOptions {
  readonly kit: QuantityKit
  readonly formatter?: QuantityFormatter
  readonly magicName?: string
}

export type QuantityStyleOptions<Style extends QuantityNumberStyle> = Omit<
  QuantityFormatOptions,
  'numberStyle'
> & { readonly numberStyle?: Style }

export type QuantityModeOptions<Mode extends QuantityMode> = Omit<
  QuantityFormatOptions,
  'mode'
> & { readonly mode?: Mode }

type QuantityText<Options = QuantityFormatOptions> = (
  input: unknown,
  unit: UnitReference,
  options?: Options,
) => string

export interface QuantityMagic {
  readonly words: QuantityText<QuantityStyleOptions<'words'>>
  readonly digits: QuantityText<QuantityStyleOptions<'digits'>>
  readonly compact: QuantityText<QuantityStyleOptions<'compact'>>
  readonly both: QuantityText<QuantityStyleOptions<'both'>>
  readonly format: QuantityText
  readonly mixed: QuantityText<QuantityModeOptions<'mixed'>>
  readonly auto: QuantityText<QuantityModeOptions<'auto'>>
  readonly formatDetailed: (
    input: NumericInput,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => QuantityFormatResult
  readonly inspect: (
    input: unknown,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => QuantityInspectionResult
  readonly isValid: (
    input: unknown,
    unit: UnitReference,
    options?: QuantityFormatOptions,
  ) => boolean
  readonly convert: (
    input: NumericInput,
    from: UnitReference,
    to: UnitReference,
    options?: ConversionSettings,
  ) => ConversionResult
  readonly decompose: (
    input: NumericInput,
    unit: UnitReference,
    options?: QuantityModeOptions<'mixed'>,
  ) => QuantityDecomposition
  readonly spell: (input: unknown, options?: SpellNumberOptions) => string
  readonly inspectNumber: (
    input: unknown,
    options?: SpellNumberOptions,
  ) => NumberSpellingInspectionResult
}

export interface AlpineMagicHost {
  readonly magic: (name: string, resolve: () => QuantityMagic) => unknown
}

export type QuantityPlugin = (alpine: AlpineMagicHost) => void
