import * as quantityKit from '@zarbinco/quantity-kit'
import type {
  DecimalStringOptions,
  ExactValue,
  ExternalUnitId,
  NumericErrorCode,
  NumericInput,
  NumericInputLocale,
  NumericInputMetadata,
  NumericInspectionResult,
  NumericParseOptions,
  QuantityKit,
  QuantityKitConfigurationErrorCode,
  QuantityKitOptions,
  RoundingMode,
  RoundingOptions,
  RoundingResult,
} from '@zarbinco/quantity-kit'

const {
  NUMERIC_LIMITS,
  QuantityKitConfigurationError,
  QuantityKitNumericError,
  absExact,
  addExact,
  compareExact,
  createQuantityKit,
  divideExact,
  inspectNumericInput,
  isCanonicalUnitId,
  multiplyExact,
  negateExact,
  normalizeDigits,
  parseNumber,
  roundExact,
  subtractExact,
  toDecimalString,
} = quantityKit

const publicExports = [
  'NUMERIC_LIMITS',
  'QuantityKitConfigurationError',
  'QuantityKitNumericError',
  'absExact',
  'addExact',
  'compareExact',
  'createQuantityKit',
  'divideExact',
  'inspectNumericInput',
  'isCanonicalUnitId',
  'multiplyExact',
  'negateExact',
  'normalizeDigits',
  'parseNumber',
  'roundExact',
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

for (const subpath of ['dist/index.js', 'numeric', 'alpine']) {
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
