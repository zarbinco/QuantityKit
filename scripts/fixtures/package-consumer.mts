import * as quantityKit from '@zarbinco/quantity-kit'
import type {
  DecimalStringOptions,
  DecimalStyle,
  ExactValue,
  ExternalUnitId,
  FractionWordsInput,
  LargeNumberPolicy,
  LocaleDefinition,
  NumberSpellingInspectionResult,
  NumberSpellingResult,
  NumericErrorCode,
  NumericInput,
  NumericInputLocale,
  NumericInputMetadata,
  NumericInspectionResult,
  NumericParseOptions,
  PluralCategory,
  PluralCategoryOptions,
  PluralOperands,
  PowerSumComponent,
  QuantityKit,
  QuantityKitConfigurationErrorCode,
  QuantityKitOptions,
  RoundingMode,
  RoundingOptions,
  RoundingResult,
  SpellNumberOptions,
  SpellingErrorCode,
  TrailingZeroPolicy,
} from '@zarbinco/quantity-kit'

const {
  NUMERIC_LIMITS,
  SPELLING_LIMITS,
  QuantityKitConfigurationError,
  QuantityKitNumericError,
  QuantityKitSpellingError,
  absExact,
  addExact,
  compareExact,
  createQuantityKit,
  divideExact,
  inspectNumericInput,
  inspectNumberSpelling,
  isCanonicalUnitId,
  multiplyExact,
  negateExact,
  normalizeDigits,
  parseNumber,
  roundExact,
  selectPluralCategory,
  spellNumber,
  spellNumberDetailed,
  subtractExact,
  toDecimalString,
} = quantityKit

const publicExports = [
  'NUMERIC_LIMITS',
  'SPELLING_LIMITS',
  'QuantityKitConfigurationError',
  'QuantityKitNumericError',
  'QuantityKitSpellingError',
  'absExact',
  'addExact',
  'compareExact',
  'createQuantityKit',
  'divideExact',
  'inspectNumericInput',
  'inspectNumberSpelling',
  'isCanonicalUnitId',
  'multiplyExact',
  'negateExact',
  'normalizeDigits',
  'parseNumber',
  'roundExact',
  'selectPluralCategory',
  'spellNumber',
  'spellNumberDetailed',
  'subtractExact',
  'toDecimalString',
]

if (
  Object.keys(quantityKit).sort().join(',') !== publicExports.sort().join(',')
) {
  throw new Error('The package exports differ from the public API.')
}

const externalId: ExternalUnitId = 25
const options: QuantityKitOptions = {
  unitAliases: [[externalId, 'mass.kilogram']],
}
const instance: QuantityKit = createQuantityKit(options)
const canonicalId: string | undefined = instance.getUnitAlias(externalId)

if (
  instance.locale !== 'en-US' ||
  canonicalId !== 'mass.kilogram' ||
  !isCanonicalUnitId(canonicalId) ||
  instance.getUnitAlias('25') !== undefined
) {
  throw new Error(
    'The package entry point did not resolve the configured unit alias.',
  )
}

const expectedCode: QuantityKitConfigurationErrorCode = 'INVALID_LOCALE'
try {
  createQuantityKit({ locale: 'fa_IR' })
  throw new Error('Invalid locale configuration was accepted.')
} catch (error) {
  if (
    !(error instanceof QuantityKitConfigurationError) ||
    error.code !== expectedCode
  ) {
    throw error
  }
}

const locale: NumericInputLocale = 'fa-IR'
const parseOptions: NumericParseOptions = { locale }
const persian: NumericInput = '۱٬۲۵۰٫۷۵'
const exact: ExactValue = parseNumber(persian, parseOptions)
const inspected: NumericInspectionResult = inspectNumericInput(
  persian,
  parseOptions,
)
const metadata: NumericInputMetadata | undefined =
  inspected.status === 'valid' ? inspected.metadata : undefined
const mode: RoundingMode = 'half-up'
const rounding: RoundingOptions = { decimalPlaces: 2, mode }
const rounded: RoundingResult = roundExact('1.005', rounding)
const fixed: DecimalStringOptions = { decimalPlaces: 2 }

if (
  exact.numerator !== '5003' ||
  exact.denominator !== '4' ||
  metadata?.notation !== 'decimal' ||
  metadata.fractionalDigits !== 2 ||
  inspectNumericInput('۱۲٫', parseOptions).status !== 'incomplete' ||
  normalizeDigits('۰١2') !== '012' ||
  toDecimalString(addExact('0.1', '0.2')) !== '0.3' ||
  toDecimalString(subtractExact('0.3', '0.2')) !== '0.1' ||
  toDecimalString(multiplyExact(divideExact(1n, 3n), 3n)) !== '1' ||
  compareExact('2/4', '0.5') !== 0 ||
  toDecimalString(negateExact(absExact('-1/8'))) !== '-0.125' ||
  !rounded.changed ||
  toDecimalString(rounded.original) !== '1.005' ||
  toDecimalString(rounded.value, fixed) !== '1.01' ||
  NUMERIC_LIMITS.decimalPlaces !== 1024
) {
  throw new Error(
    'The package entry point did not preserve exact numeric behavior.',
  )
}

const numericErrorCode: NumericErrorCode = 'DIVISION_BY_ZERO'
try {
  divideExact(1n, 0n)
  throw new Error('Division by zero was accepted.')
} catch (error) {
  if (
    !(error instanceof QuantityKitNumericError) ||
    error.code !== numericErrorCode
  ) {
    throw error
  }
}

const decimalStyle: DecimalStyle = 'digits'
const trailingZeros: TrailingZeroPolicy = 'preserve'
const largeNumberPolicy: LargeNumberPolicy = 'power-sum'
const spellingOptions: SpellNumberOptions = {
  locale: 'en-US',
  inputLocale: 'fa-IR',
  decimalStyle,
  trailingZeros,
  largeNumberPolicy,
}
const spelled: NumberSpellingResult = spellNumberDetailed(
  '۱٬۲۵۰٫۵۰',
  spellingOptions,
)
const interactive: NumberSpellingInspectionResult = inspectNumberSpelling(
  '۱۲٫',
  spellingOptions,
)
const pluralOptions: PluralCategoryOptions = { locale: 'en' }
const plural: PluralCategory = selectPluralCategory('1.0', pluralOptions)
const components: readonly PowerSumComponent[] | undefined =
  spellNumberDetailed(10n ** 66n + 5n, { largeNumberPolicy }).powerSum

const custom: LocaleDefinition = {
  locale: 'en-NZ',
  direction: 'ltr',
  maximumIntegerDigits: 4,
  negativeSign: 'minus',
  decimalSeparator: 'point',
  mixedConjunction: 'and',
  ratioSeparator: 'over',
  multiplication: 'times',
  tenToPower: 'ten to the power of',
  addition: 'plus',
  digitWords: [
    'nought',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
  ],
  spellInteger: (digits) =>
    digits === '0'
      ? 'nought'
      : spellNumber(BigInt(digits), { locale: 'en-GB' }),
  spellFraction: (input: FractionWordsInput) =>
    input.style === 'natural' &&
    input.mixed &&
    input.numerator === '1' &&
    input.denominator === '2'
      ? 'a half'
      : undefined,
  selectPluralCategory: ({
    integerDigits,
    fractionalDigits,
  }: PluralOperands) =>
    integerDigits === '1' && fractionalDigits === '' ? 'one' : 'other',
}
const localized = createQuantityKit({ locale: 'en-NZ', locales: [custom] })

if (
  spellNumber(125, { locale: 'en-GB' }) !== 'one hundred and twenty-five' ||
  spellNumber('-3/2', { locale: 'fa', decimalStyle: 'natural' }) !==
    'منفی یک و نیم' ||
  spelled.text !== 'one thousand two hundred fifty point five zero' ||
  spelled.displayedDecimal !== '1250.50' ||
  JSON.parse(JSON.stringify(spelled)).value.numerator !== '2501' ||
  components?.[0]?.exponent !== 66 ||
  components[1]?.coefficient !== '5' ||
  interactive.status !== 'incomplete' ||
  plural !== 'other' ||
  localized.spellNumber(0) !== 'nought' ||
  localized.spellNumber('1/2', { decimalStyle: 'natural' }) !==
    'one over two' ||
  localized.selectPluralCategory('1') !== 'one' ||
  instance.spellNumber(0) !== 'zero' ||
  SPELLING_LIMITS.outputLength !== 65_536
) {
  throw new Error(
    'The package entry point did not preserve number-spelling behavior.',
  )
}

const spellingErrorCode: SpellingErrorCode = 'UNSUPPORTED_OUTPUT_LOCALE'
try {
  spellNumber(0, { locale: 'en-NZ' })
  throw new Error('A custom instance locale leaked into standalone spelling.')
} catch (error) {
  if (
    !(error instanceof QuantityKitSpellingError) ||
    error.code !== spellingErrorCode
  )
    throw error
}

for (const subpath of [
  'dist/index.js',
  'numeric',
  'spelling',
  'locales',
  'alpine',
]) {
  try {
    await import(`@zarbinco/quantity-kit/${subpath}`)
    throw new Error(`The package unexpectedly exports ${subpath}.`)
  } catch (error) {
    if (
      typeof error !== 'object' ||
      error === null ||
      !('code' in error) ||
      error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED'
    ) {
      throw error
    }
  }
}
