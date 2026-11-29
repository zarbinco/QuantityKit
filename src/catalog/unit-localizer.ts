import { UNIT_LIMITS } from '../registry/limits.js'
import { isCanonicalUnitId } from '../registry/unit-id.js'
import { isRecord } from '../registry/validation.js'
import type { NumericInput } from '../numeric/types.js'
import type { PluralCategory } from '../locales/types.js'
import { selectPluralCategory } from '../spelling/spelling.js'
import type { UnitLocalizationData, UnitNames } from './localization-types.js'
import { findStandardPrefixedNames } from './names/standard-prefixes.js'

export type UnitNameForms = Readonly<
  Partial<Record<PluralCategory, string>>
> & { readonly other: string }
export type UnitNameDisplay = 'long' | 'short' | 'symbol'
export type UnitNameFallback = 'error' | 'symbol' | 'id'

export interface UnitLocalization {
  readonly long: UnitNameForms
  readonly short?: UnitNameForms
  readonly symbol?: string
}

export interface UnitLocalizationDefinition extends UnitLocalization {
  readonly unit: string
  readonly locale: string
}

export interface UnitNameOptions {
  readonly locale?: string
  readonly display?: UnitNameDisplay
  readonly fallback?: UnitNameFallback
  readonly category?: PluralCategory
  readonly value?: NumericInput
  readonly symbol?: string
}

export interface UnitLocalizer {
  readonly getUnitLocalization: (
    unit: string,
    locale?: string,
  ) => UnitLocalization | undefined
  readonly getUnitName: (unit: string, options?: UnitNameOptions) => string
}

export type UnitLocalizationErrorCode =
  | 'INVALID_UNIT_LOCALIZATION'
  | 'INVALID_UNIT_NAME_OPTIONS'
  | 'MISSING_UNIT_LOCALIZATION'

export class QuantityKitLocalizationError extends Error {
  readonly code: UnitLocalizationErrorCode

  constructor(code: UnitLocalizationErrorCode, message: string) {
    super(message)
    this.name = 'QuantityKitLocalizationError'
    this.code = code
  }
}

const categories: readonly PluralCategory[] = [
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
]
const optionsCode = 'INVALID_UNIT_NAME_OPTIONS'
const definitionsCode = 'INVALID_UNIT_LOCALIZATION'

export function buildUnitLocalizer(
  tables: readonly UnitLocalizationData[],
  definitions: unknown = [],
): UnitLocalizer {
  const custom = collectDefinitions(definitions)

  function findExplicit(unit: string): UnitNames | undefined {
    for (const table of tables) {
      if (Object.prototype.hasOwnProperty.call(table, unit)) return table[unit]
    }
    return undefined
  }

  function findBuiltIn(unit: string): UnitNames | undefined {
    return findExplicit(unit) ?? findStandardPrefixedNames(unit, findExplicit)
  }

  function getUnitLocalization(
    unit: string,
    locale = 'en-US',
  ): UnitLocalization | undefined {
    checkUnit(unit, optionsCode)
    return lookup(unit, canonicalLocale(locale, optionsCode))
  }

  function lookup(unit: string, locale: string): UnitLocalization | undefined {
    const own = custom.get(`${unit}:${locale}`)
    if (own !== undefined) return own
    const names = findBuiltIn(unit)
    if (names === undefined) return undefined
    let forms: readonly [string, string]
    switch (locale) {
      case 'fa-IR':
        forms = [names.fa, names.fa]
        break
      case 'en-US':
        forms = names.en
        break
      case 'en-GB':
        forms = names.gb ?? names.en
        break
      default:
        return undefined
    }
    const [one, other] = forms
    return Object.freeze({
      long: Object.freeze({ one, other }),
      ...(names.symbol === undefined ? {} : { symbol: names.symbol }),
    })
  }

  function getUnitName(unit: string, options: UnitNameOptions = {}): string {
    checkUnit(unit, optionsCode)
    if (!isRecord(options))
      throw invalid(optionsCode, 'Unit name options must be an object.')
    const locale = canonicalLocale(
      read(options, 'locale', optionsCode) ?? 'en-US',
      optionsCode,
    )
    const display = read(options, 'display', optionsCode) ?? 'long'
    const fallback = read(options, 'fallback', optionsCode) ?? 'error'
    const category = read(options, 'category', optionsCode)
    const value = read(options, 'value', optionsCode)
    const explicitSymbol = read(options, 'symbol', optionsCode)
    if (display !== 'long' && display !== 'short' && display !== 'symbol')
      throw invalid(optionsCode, 'Display must be long, short, or symbol.')
    if (fallback !== 'error' && fallback !== 'symbol' && fallback !== 'id')
      throw invalid(optionsCode, 'Fallback must be error, symbol, or id.')
    if (
      category !== undefined &&
      !categories.includes(category as PluralCategory)
    )
      throw invalid(optionsCode, 'The plural category is unsupported.')
    if (category !== undefined && value !== undefined)
      throw invalid(
        optionsCode,
        'Supply either a displayed value or a plural category.',
      )
    if (explicitSymbol !== undefined) checkText(explicitSymbol, optionsCode)

    const names = lookup(unit, locale)
    if (names !== undefined && display !== 'symbol') {
      const forms =
        display === 'short' ? (names.short ?? names.long) : names.long
      const selected =
        value === undefined
          ? ((category as PluralCategory | undefined) ?? 'one')
          : selectPluralCategory(value as NumericInput, { locale })
      return forms[selected] ?? forms.other
    }
    if (display === 'symbol' || fallback === 'symbol') {
      const symbol =
        names?.symbol ?? explicitSymbol ?? findBuiltIn(unit)?.symbol
      if (symbol !== undefined) return symbol as string
    }
    if (fallback === 'id') return unit
    throw invalid(
      'MISSING_UNIT_LOCALIZATION',
      'No unit name is available for this locale and display policy.',
    )
  }

  return Object.freeze({ getUnitLocalization, getUnitName })
}

function collectDefinitions(
  definitions: unknown,
): ReadonlyMap<string, UnitLocalization> {
  if (!Array.isArray(definitions))
    throw invalid(
      definitionsCode,
      'Custom unit localizations must be an array.',
    )
  const length = read(definitions, 'length', definitionsCode)
  if (
    typeof length !== 'number' ||
    !Number.isSafeInteger(length) ||
    length < 0 ||
    length > UNIT_LIMITS.units
  ) {
    throw invalid(
      definitionsCode,
      'The custom unit localization list exceeds its size limit.',
    )
  }

  const custom = new Map<string, UnitLocalization>()
  for (let index = 0; index < length; index++) {
    const definition = read(definitions, String(index), definitionsCode)
    if (!isRecord(definition))
      throw invalid(
        definitionsCode,
        'Each unit localization must be an object.',
      )
    const unit = read(definition, 'unit', definitionsCode)
    checkUnit(unit, definitionsCode)
    const locale = canonicalLocale(
      read(definition, 'locale', definitionsCode),
      definitionsCode,
    )
    const key = `${unit}:${locale}`
    if (custom.has(key))
      throw invalid(
        definitionsCode,
        'The unit and locale were registered more than once.',
      )

    const long = readForms(read(definition, 'long', definitionsCode))
    const short = read(definition, 'short', definitionsCode)
    const symbol = read(definition, 'symbol', definitionsCode)
    if (symbol !== undefined) checkText(symbol, definitionsCode)
    custom.set(
      key,
      Object.freeze({
        long,
        ...(short === undefined ? {} : { short: readForms(short) }),
        ...(symbol === undefined ? {} : { symbol }),
      }),
    )
  }
  return custom
}

function readForms(input: unknown): UnitNameForms {
  if (!isRecord(input))
    throw invalid(definitionsCode, 'Unit name forms must be an object.')
  const other = read(input, 'other', definitionsCode)
  checkText(other, definitionsCode)
  const forms: Partial<Record<PluralCategory, string>> & { other: string } = {
    other,
  }
  for (const category of categories) {
    if (category === 'other') continue
    const form = read(input, category, definitionsCode)
    if (form !== undefined) {
      checkText(form, definitionsCode)
      forms[category] = form
    }
  }
  return Object.freeze(forms)
}

function read(
  object: object,
  key: string,
  code: UnitLocalizationErrorCode,
): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(object, key)
  if (descriptor === undefined) return undefined
  if (!Object.prototype.hasOwnProperty.call(descriptor, 'value'))
    throw invalid(code, `The ${key} property must be a data property.`)
  return descriptor.value
}

function canonicalLocale(
  input: unknown,
  code: UnitLocalizationErrorCode,
): string {
  if (typeof input !== 'string' || input.length > 255)
    throw invalid(code, 'Enter a Unicode locale identifier.')
  const invalidLocale = () =>
    invalid(code, 'Enter a Unicode locale identifier.')
  try {
    const [locale] = Intl.getCanonicalLocales(input)
    if (locale === undefined || locale.length > 255) throw invalidLocale()
    return locale === 'en' ? 'en-US' : locale === 'fa' ? 'fa-IR' : locale
  } catch (error) {
    if (error instanceof RangeError) throw invalidLocale()
    throw error
  }
}

function checkText(
  input: unknown,
  code: UnitLocalizationErrorCode,
): asserts input is string {
  if (
    typeof input !== 'string' ||
    input.length > UNIT_LIMITS.metadataLength ||
    input.trim() === '' ||
    /[<>]/u.test(input)
  ) {
    throw invalid(
      code,
      'A localized name or symbol must be bounded, nonblank plain text.',
    )
  }
}

function checkUnit(
  input: unknown,
  code: UnitLocalizationErrorCode,
): asserts input is string {
  if (
    typeof input !== 'string' ||
    input.length > UNIT_LIMITS.identifierLength ||
    !isCanonicalUnitId(input)
  ) {
    throw invalid(code, 'Use a canonical unit identifier to look up a name.')
  }
}

function invalid(
  code: UnitLocalizationErrorCode,
  message: string,
): QuantityKitLocalizationError {
  return new QuantityKitLocalizationError(code, message)
}
