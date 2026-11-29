import {
  createLocaleLookup,
  DEFAULT_OUTPUT_LOCALE,
  resolveOutputLocale,
} from '../locales/registry.js'
import type { LocaleDefinition, PluralCategory } from '../locales/types.js'
import { QuantityKitNumericError } from '../numeric/numeric-error.js'
import {
  inspectRationalInput,
  requireCompleteNumericInput,
} from '../numeric/parse.js'
import type { NumericInput } from '../numeric/types.js'
import { resolveDisplayedValue } from './decimal-precision.js'
import { readPluralOptions, readSpellingOptions } from './options.js'
import { renderNumber } from './render-number.js'
import { QuantityKitSpellingError } from './spelling-error.js'
import type {
  NumberSpellingInspectionResult,
  NumberSpellingResult,
  PluralCategoryOptions,
  SpellNumberOptions,
  SpellingOperations,
} from './types.js'

const pluralCategories: readonly PluralCategory[] = [
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
]

const localeResolvers = /* @__PURE__ */ new WeakMap<
  SpellingOperations['spellNumberDetailed'],
  (locale?: string) => LocaleDefinition
>()

export function resolveSpellingLocale(
  operations: SpellingOperations,
  locale?: string,
): LocaleDefinition {
  const descriptor = Object.getOwnPropertyDescriptor(
    operations,
    'spellNumberDetailed',
  )
  const resolve =
    descriptor !== undefined &&
    Object.prototype.hasOwnProperty.call(descriptor, 'value')
      ? localeResolvers.get(descriptor.value)
      : undefined
  if (resolve === undefined) {
    throw new QuantityKitSpellingError(
      'INVALID_LOCALE_DEFINITION',
      'Formatting needs spelling operations created by QuantityKit.',
    )
  }
  return resolve(locale)
}

export function selectDisplayedPlural(
  locale: LocaleDefinition,
  decimalText: string,
): PluralCategory {
  const unsigned = decimalText.startsWith('-')
    ? decimalText.slice(1)
    : decimalText
  const decimal = unsigned.indexOf('.')
  const { selectPluralCategory } = locale
  const category = selectPluralCategory(
    Object.freeze({
      integerDigits: decimal === -1 ? unsigned : unsigned.slice(0, decimal),
      fractionalDigits: decimal === -1 ? '' : unsigned.slice(decimal + 1),
    }),
  )
  if (!pluralCategories.includes(category)) {
    throw new QuantityKitSpellingError(
      'INVALID_LOCALE_DEFINITION',
      'The locale supplied an unsupported cardinal plural category.',
    )
  }
  return category
}

export function createSpellingOperations(
  defaultLocale: string,
  definitions?: unknown,
): SpellingOperations {
  const lookup = createLocaleLookup(definitions)
  const resolve = (locale = defaultLocale): LocaleDefinition =>
    resolveOutputLocale(locale, lookup)

  function spellNumberDetailed(
    input: NumericInput,
    options?: SpellNumberOptions,
  ): NumberSpellingResult {
    const settings = readSpellingOptions(options, defaultLocale)
    const locale = resolveOutputLocale(settings.locale, lookup)
    const { value, metadata } = requireCompleteNumericInput(
      inspectRationalInput(input, settings.inputOptions),
    )
    return renderNumber(value, metadata, locale, settings)
  }

  localeResolvers.set(spellNumberDetailed, resolve)
  return {
    spellNumber: (input, options) => spellNumberDetailed(input, options).text,
    spellNumberDetailed,
    inspectNumberSpelling(input, options) {
      const settings = readSpellingOptions(options, defaultLocale)
      try {
        const locale = resolveOutputLocale(settings.locale, lookup)
        const parsed = inspectRationalInput(input, settings.inputOptions)
        if (parsed.status !== 'valid') return parsed
        return {
          status: 'valid',
          result: renderNumber(parsed.value, parsed.metadata, locale, settings),
        }
      } catch (error) {
        if (
          error instanceof QuantityKitNumericError ||
          (error instanceof QuantityKitSpellingError &&
            (error.code === 'UNSUPPORTED_OUTPUT_LOCALE' ||
              error.code === 'UNSUPPORTED_SPELLING_RANGE' ||
              error.code === 'SPELLING_OUTPUT_LIMIT_EXCEEDED'))
        ) {
          return { status: 'invalid', code: error.code, message: error.message }
        }
        throw error
      }
    },
    selectPluralCategory(input, options) {
      const settings = readPluralOptions(options, defaultLocale)
      const locale = resolve(settings.locale)
      const { value, metadata } = requireCompleteNumericInput(
        inspectRationalInput(input, settings.inputOptions),
      )
      const { displayedDecimal } = resolveDisplayedValue(
        value,
        metadata,
        settings,
      )
      return selectDisplayedPlural(locale, displayedDecimal)
    },
  }
}

const standalone = /* @__PURE__ */ createSpellingOperations(
  DEFAULT_OUTPUT_LOCALE,
)

export function spellNumber(
  input: NumericInput,
  options?: SpellNumberOptions,
): string {
  return standalone.spellNumber(input, options)
}

export function spellNumberDetailed(
  input: NumericInput,
  options?: SpellNumberOptions,
): NumberSpellingResult {
  return standalone.spellNumberDetailed(input, options)
}

export function inspectNumberSpelling(
  input: unknown,
  options?: SpellNumberOptions,
): NumberSpellingInspectionResult {
  return standalone.inspectNumberSpelling(input, options)
}

export function selectPluralCategory(
  input: NumericInput,
  options?: PluralCategoryOptions,
): PluralCategory {
  return standalone.selectPluralCategory(input, options)
}
