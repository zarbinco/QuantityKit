import { NUMERIC_LIMITS } from '../numeric/limits.js'
import { QuantityKitSpellingError } from '../spelling/spelling-error.js'
import { englishUnitedKingdom, englishUnitedStates } from './en/numbers.js'
import { persianIran } from './fa/numbers.js'
import type { LocaleDefinition } from './types.js'

export const DEFAULT_OUTPUT_LOCALE = 'en-US'

type LocaleLookup = (locale: string) => LocaleDefinition | undefined

function builtInLocale(locale: string): LocaleDefinition | undefined {
  switch (locale) {
    case 'en':
    case 'en-US':
      return englishUnitedStates
    case 'en-GB':
      return englishUnitedKingdom
    case 'fa':
    case 'fa-IR':
      return persianIran
  }
  return undefined
}

export function createLocaleLookup(definitions: unknown): LocaleLookup {
  if (definitions === undefined) return builtInLocale
  const count = Array.isArray(definitions)
    ? ownData(definitions, 'length')
    : undefined
  if (
    typeof count !== 'number' ||
    !Number.isInteger(count) ||
    count < 0 ||
    count > 64
  ) {
    throw new QuantityKitSpellingError(
      'INVALID_LOCALE_DEFINITION',
      'Custom locales must be an array containing at most 64 definitions.',
    )
  }

  const custom = new Map<string, LocaleDefinition>()
  for (let index = 0; index < count; index++) {
    const definition = readLocaleDefinition(
      ownData(definitions as readonly unknown[], String(index)),
    )
    if (
      custom.has(definition.locale) ||
      builtInLocale(definition.locale) !== undefined
    ) {
      throw new QuantityKitSpellingError(
        'DUPLICATE_LOCALE',
        'A custom locale duplicates a locale identifier or a built-in alias.',
      )
    }
    custom.set(definition.locale, definition)
  }
  return (locale) => custom.get(locale) ?? builtInLocale(locale)
}

export function resolveOutputLocale(
  locale: string,
  lookup: LocaleLookup = builtInLocale,
): LocaleDefinition {
  const canonical = canonicalLocale(locale)
  const definition = canonical === undefined ? undefined : lookup(canonical)
  if (definition === undefined) {
    throw new QuantityKitSpellingError(
      'UNSUPPORTED_OUTPUT_LOCALE',
      'The requested output locale has no number-spelling definition.',
    )
  }
  return definition
}

function canonicalLocale(locale: unknown): string | undefined {
  if (typeof locale !== 'string' || locale.length === 0 || locale.length > 255)
    return undefined
  try {
    const canonical = Intl.getCanonicalLocales(locale)[0]
    return canonical !== undefined && canonical.length <= 255
      ? canonical
      : undefined
  } catch (error) {
    if (!(error instanceof RangeError)) throw error
    return undefined
  }
}

function ownData(object: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(object, key)
  return descriptor && Object.prototype.hasOwnProperty.call(descriptor, 'value')
    ? descriptor.value
    : undefined
}

function invalidDefinition(message: string): never {
  throw new QuantityKitSpellingError('INVALID_LOCALE_DEFINITION', message)
}

function readLocaleDefinition(value: unknown): LocaleDefinition {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return invalidDefinition(
      'A custom locale definition must be an object with named properties.',
    )
  }

  const locale = canonicalLocale(ownData(value, 'locale'))
  const direction = ownData(value, 'direction')
  const maximumIntegerDigits = ownData(value, 'maximumIntegerDigits')
  if (locale === undefined)
    return invalidDefinition(
      'A custom locale requires a valid Unicode locale identifier.',
    )
  if (direction !== 'ltr' && direction !== 'rtl')
    return invalidDefinition('A custom locale direction must be ltr or rtl.')
  if (
    typeof maximumIntegerDigits !== 'number' ||
    !Number.isInteger(maximumIntegerDigits) ||
    maximumIntegerDigits < 4 ||
    maximumIntegerDigits > NUMERIC_LIMITS.componentDigits
  ) {
    return invalidDefinition(
      `A custom locale must accept between 4 and ${NUMERIC_LIMITS.componentDigits} integer digits.`,
    )
  }

  const digitWords = ownData(value, 'digitWords')
  if (!Array.isArray(digitWords) || ownData(digitWords, 'length') !== 10) {
    return invalidDefinition(
      'A custom locale must provide ten digit words in order from zero to nine.',
    )
  }

  const spellInteger = ownData(value, 'spellInteger')
  const spellFraction = ownData(value, 'spellFraction')
  const selectPluralCategory = ownData(value, 'selectPluralCategory')
  if (
    typeof spellInteger !== 'function' ||
    typeof spellFraction !== 'function' ||
    typeof selectPluralCategory !== 'function'
  ) {
    return invalidDefinition(
      'A custom locale must provide integer spelling, fraction spelling, and plural category callbacks.',
    )
  }

  return Object.freeze({
    locale,
    direction,
    maximumIntegerDigits,
    negativeSign: readWord(value, 'negativeSign'),
    decimalSeparator: readWord(value, 'decimalSeparator'),
    mixedConjunction: readWord(value, 'mixedConjunction'),
    ratioSeparator: readWord(value, 'ratioSeparator'),
    multiplication: readWord(value, 'multiplication'),
    tenToPower: readWord(value, 'tenToPower'),
    addition: readWord(value, 'addition'),
    digitWords: Object.freeze(
      Array.from({ length: 10 }, (_, index) =>
        readWord(digitWords, String(index)),
      ),
    ),
    spellInteger: spellInteger as LocaleDefinition['spellInteger'],
    spellFraction: spellFraction as LocaleDefinition['spellFraction'],
    selectPluralCategory:
      selectPluralCategory as LocaleDefinition['selectPluralCategory'],
  })
}

function readWord(object: object, key: string): string {
  const word = ownData(object, key)
  if (
    typeof word !== 'string' ||
    word.length === 0 ||
    word.length > 128 ||
    word.trim() !== word ||
    /[<>]/u.test(word) ||
    [...word].some((character) => character.charCodeAt(0) < 32)
  ) {
    return invalidDefinition(
      `A custom locale word (${key}) must contain up to 128 characters of plain text.`,
    )
  }
  return word
}
