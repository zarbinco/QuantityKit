import { readInputLocale } from '../numeric/parse.js'
import { readDecimalPlaces, readRoundingMode } from '../numeric/rounding.js'
import type { NumericParseOptions } from '../numeric/types.js'
import { QuantityKitSpellingError } from './spelling-error.js'
import type {
  ResolvedPrecisionOptions,
  ResolvedSpellOptions,
  TrailingZeroPolicy,
} from './types.js'

interface ResolvedCommonOptions extends ResolvedPrecisionOptions {
  readonly locale: string
  readonly inputOptions: NumericParseOptions | undefined
}

export function readSpellingOptions(
  options: unknown,
  defaultLocale: string,
): ResolvedCommonOptions & ResolvedSpellOptions {
  const settings = checkOptions(options)
  const common = readCommonOptions(settings, defaultLocale, 'trim')
  const styleOption = readOwnOption(settings, 'decimalStyle')
  const policyOption = readOwnOption(settings, 'largeNumberPolicy')
  const decimalStyle = styleOption === undefined ? 'digits' : styleOption
  const largeNumberPolicy = policyOption === undefined ? 'error' : policyOption

  if (
    decimalStyle !== 'digits' &&
    decimalStyle !== 'place-value' &&
    decimalStyle !== 'natural'
  ) {
    throw new QuantityKitSpellingError(
      'INVALID_DECIMAL_STYLE',
      'Decimal style must be digits, place-value, or natural.',
    )
  }
  if (largeNumberPolicy !== 'error' && largeNumberPolicy !== 'power-sum') {
    throw new QuantityKitSpellingError(
      'INVALID_LARGE_NUMBER_POLICY',
      'Large number policy must be error or power-sum.',
    )
  }

  return { ...common, decimalStyle, largeNumberPolicy }
}

export function readPluralOptions(
  options: unknown,
  defaultLocale: string,
): ResolvedCommonOptions {
  return readCommonOptions(checkOptions(options), defaultLocale, 'preserve')
}

function readCommonOptions(
  settings: object,
  defaultLocale: string,
  defaultZeros: TrailingZeroPolicy,
): ResolvedCommonOptions {
  const localeOption = readOwnOption(settings, 'locale')
  const locale = localeOption === undefined ? defaultLocale : localeOption
  if (typeof locale !== 'string')
    throw invalidOptions('Output locale must be a string.')

  const zeroOption = readOwnOption(settings, 'trailingZeros')
  const trailingZeros = zeroOption === undefined ? defaultZeros : zeroOption
  if (trailingZeros !== 'trim' && trailingZeros !== 'preserve') {
    throw invalidOptions('Trailing zeros policy must be trim or preserve.')
  }

  const inputLocaleOption = readOwnOption(settings, 'inputLocale')
  const inputLocale =
    inputLocaleOption === undefined
      ? undefined
      : readInputLocale({ locale: inputLocaleOption })
  const inputOptions =
    inputLocale === undefined ? undefined : { locale: inputLocale }
  const precision = readOwnOption(settings, 'decimalPlaces')
  const mode = readOwnOption(settings, 'roundingMode')
  const decimalPlaces =
    precision === undefined && mode === undefined
      ? undefined
      : readDecimalPlaces(precision)
  const roundingMode = mode === undefined ? undefined : readRoundingMode(mode)

  return { locale, inputOptions, decimalPlaces, roundingMode, trailingZeros }
}

function checkOptions(options: unknown): object {
  if (options === undefined) return {}
  if (
    typeof options !== 'object' ||
    options === null ||
    Array.isArray(options)
  ) {
    throw invalidOptions(
      'Number spelling options must be an object with named settings.',
    )
  }
  return options
}

function readOwnOption(options: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(options, key)
  if (descriptor === undefined) return undefined
  if (!Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
    throw invalidOptions(`The ${key} option must be a data property.`)
  }
  return descriptor.value
}

function invalidOptions(message: string): QuantityKitSpellingError {
  return new QuantityKitSpellingError('INVALID_SPELLING_OPTIONS', message)
}
