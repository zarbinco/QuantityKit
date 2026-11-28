export { createQuantityKit } from './core/create-quantity-kit.js'
export type {
  ExternalUnitId,
  QuantityKit,
  QuantityKitOptions,
} from './core/create-quantity-kit.js'
export { QuantityKitConfigurationError } from './core/configuration-error.js'
export type { QuantityKitConfigurationErrorCode } from './core/configuration-error.js'
export { isCanonicalUnitId } from './registry/unit-id.js'
export { parseNumber, inspectNumericInput } from './numeric/parse.js'
export { normalizeDigits } from './numeric/digits.js'
export {
  addExact,
  subtractExact,
  multiplyExact,
  divideExact,
  compareExact,
  negateExact,
  absExact,
} from './numeric/arithmetic.js'
export { roundExact } from './numeric/rounding.js'
export { toDecimalString } from './numeric/decimal.js'
export { NUMERIC_LIMITS } from './numeric/limits.js'
export { QuantityKitNumericError } from './numeric/numeric-error.js'
export type { NumericErrorCode } from './numeric/numeric-error.js'
export type {
  DecimalStringOptions,
  ExactValue,
  NumericInput,
  NumericInputLocale,
  NumericInputMetadata,
  NumericInspectionResult,
  NumericParseOptions,
  RoundingMode,
  RoundingOptions,
  RoundingResult,
} from './numeric/types.js'
export {
  spellNumber,
  spellNumberDetailed,
  inspectNumberSpelling,
  selectPluralCategory,
} from './spelling/spelling.js'
export { SPELLING_LIMITS } from './spelling/limits.js'
export { QuantityKitSpellingError } from './spelling/spelling-error.js'
export type { SpellingErrorCode } from './spelling/spelling-error.js'
export type {
  FractionWordsInput,
  LocaleDefinition,
  PluralCategory,
  PluralOperands,
} from './locales/types.js'
export type {
  DecimalStyle,
  LargeNumberPolicy,
  NumberSpellingInspectionResult,
  NumberSpellingResult,
  PluralCategoryOptions,
  PowerSumComponent,
  SpellNumberOptions,
  TrailingZeroPolicy,
} from './spelling/types.js'
