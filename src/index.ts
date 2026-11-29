export { createQuantityKit } from './core/create-quantity-kit.js'
export type {
  ExternalUnitId,
  QuantityKit,
  QuantityKitOptions,
} from './core/create-quantity-kit.js'
export { QuantityKitConfigurationError } from './core/configuration-error.js'
export type { QuantityKitConfigurationErrorCode } from './core/configuration-error.js'
export { isCanonicalUnitId } from './registry/unit-id.js'
export { createUnitRegistry, resolveUnit } from './registry/registry.js'
export { convert } from './conversion/convert.js'
export {
  BINARY_PREFIXES,
  createPrefixedUnit,
  SI_PREFIXES,
} from './units/prefixes.js'
export { createCompoundUnit } from './units/compounds.js'
export type { PrefixSelection, UnitPrefix } from './units/prefixes.js'
export type {
  CompoundUnitDefinition,
  CompoundUnitFactor,
} from './units/compounds.js'
export type { DerivedUnitIdentity } from './units/derived-unit.js'
export { UNIT_LIMITS } from './registry/limits.js'
export { QuantityKitConversionError } from './conversion/errors.js'
export type { ConversionErrorCode } from './conversion/errors.js'
export type {
  ContextParameter,
  ContextValue,
  ConversionCallback,
  ConversionCallbackInput,
  ConversionContext,
  ConversionDomain,
  ConversionExactness,
  ConversionGroup,
  ConversionModel,
  ConversionOptions,
  ConversionProvenanceEntry,
  ConversionRelationship,
  ConversionResult,
  ConversionSettings,
  PhysicalDimension,
  PrefixSystem,
  Provenance,
  QuantityKindDefinition,
  RegisteredConversionGroup,
  RegisteredRelationship,
  RegisteredUnit,
  ResolvedContextValue,
  StandardUnitCode,
  UnitDefinition,
  UnitReference,
  UnitRegistry,
  UnitRegistryOptions,
} from './registry/types.js'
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
