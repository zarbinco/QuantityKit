import {
  QuantityKitLocalizationError,
  type UnitLocalizer,
} from '../catalog/unit-localizer.js'
import type { LocaleDefinition, PluralCategory } from '../locales/types.js'
import { serializeExactRational } from '../numeric/decimal.js'
import { QuantityKitNumericError } from '../numeric/numeric-error.js'
import type { Rational } from '../numeric/rational.js'
import { renderDisplayWords } from '../spelling/render-number.js'
import { selectDisplayedPlural } from '../spelling/spelling.js'
import { FORMATTING_LIMITS, QuantityKitFormattingError } from './errors.js'
import type {
  DisplayPlan,
  PlannedPart,
  QuantityDisplayPart,
  RenderedDisplay,
  ResolvedFormatOptions,
} from './types.js'

const glyphs = {
  latn: '0123456789',
  arabext: '۰۱۲۳۴۵۶۷۸۹',
  arab: '٠١٢٣٤٥٦٧٨٩',
}

const articles = /* @__PURE__ */ new Map<string, 'a' | 'an'>([
  ['acre', 'an'],
  ['avoirdupois ounce', 'an'],
  ['day', 'a'],
  ['euro', 'a'],
  ['foot', 'a'],
  ['gram', 'a'],
  ['hour', 'an'],
  ['inch', 'an'],
  ['kelvin', 'a'],
  ['kilogram', 'a'],
  ['kilometer', 'a'],
  ['kilometre', 'a'],
  ['liter', 'a'],
  ['litre', 'a'],
  ['meter', 'a'],
  ['metre', 'a'],
  ['mile', 'a'],
  ['milliliter', 'a'],
  ['millilitre', 'a'],
  ['minute', 'a'],
  ['ohm', 'an'],
  ['pound', 'a'],
  ['second', 'a'],
  ['toman', 'a'],
  ['tonne', 'a'],
  ['US dollar', 'a'],
])

const minorCurrencyNames = /* @__PURE__ */ new Map<
  string,
  readonly [major: string, qualifier: string, forms: readonly string[]]
>([
  ['currency.aed-fils', ['currency.aed', 'UAE', ['fils']]],
  ['currency.bhd-fils', ['currency.bhd', 'Bahraini', ['fils']]],
  ['currency.eur-cent', ['currency.eur', 'euro', ['cent', 'cents']]],
  ['currency.kwd-fils', ['currency.kwd', 'Kuwaiti', ['fils']]],
  ['currency.usd-cent', ['currency.usd', 'US', ['cent', 'cents']]],
])

interface RenderedPartText {
  readonly text: string
  readonly numberText: string
  readonly unitText: string
  readonly expression?: boolean
}

interface DisplayGrammar {
  readonly locale: LocaleDefinition
  readonly options: ResolvedFormatOptions
  readonly localizer: UnitLocalizer
  readonly units: ReadonlySet<string>
  readonly english: boolean
  readonly persian: boolean
}

export function renderDisplay(
  plan: DisplayPlan,
  locale: LocaleDefinition,
  localizer: UnitLocalizer,
  options: ResolvedFormatOptions,
): RenderedDisplay {
  const numericParts: string[] = []
  const writtenParts: string[] = []
  const displayParts: QuantityDisplayPart[] = []
  const grammar: DisplayGrammar = {
    locale,
    options,
    localizer,
    units: new Set(plan.parts.map(({ unit }) => unit.id)),
    english: locale.locale === 'en-US' || locale.locale === 'en-GB',
    persian: locale.locale === 'fa-IR',
  }
  let textLength = 0
  let writtenExpression = false
  for (const planned of plan.parts) {
    const value = rationalValue(planned)
    const part = withDisplayedDecimal(planned, value, options)
    const numeric =
      options.numberStyle === 'words'
        ? undefined
        : renderNumericPart(part, value, grammar)
    const written =
      options.numberStyle === 'words' || options.numberStyle === 'both'
        ? renderWrittenPart(part, value, grammar)
        : undefined
    const primary = numeric ?? written!
    textLength += (numeric?.text.length ?? 0) + (written?.text.length ?? 0)
    checkTextLimit(textLength)
    if (numeric !== undefined) numericParts.push(numeric.text)
    if (written !== undefined) {
      writtenParts.push(written.text)
      writtenExpression ||= written.expression === true
    }
    displayParts.push(
      Object.freeze({
        unit: part.unit.id,
        value: part.value,
        text: combineText(numeric?.text, written?.text),
        numberText: primary.numberText,
        unitText: primary.unitText,
        ...(numeric === undefined ? {} : { numericText: numeric.text }),
        ...(written === undefined ? {} : { writtenText: written.text }),
        ...(part.compact === undefined ? {} : { compact: part.compact }),
      }),
    )
  }

  const negative = plan.sign < 0
  const numericText =
    numericParts.length === 0
      ? undefined
      : (negative ? (grammar.persian ? '−' : '-') : '') +
        joinParts(numericParts, grammar)
  const writtenText =
    writtenParts.length === 0
      ? undefined
      : signedWords(
          joinParts(writtenParts, grammar),
          negative,
          writtenExpression && writtenParts.length > 1,
          locale,
        )

  return Object.freeze({
    text: combineText(numericText, writtenText),
    ...(numericText === undefined ? {} : { numericText }),
    ...(writtenText === undefined ? {} : { writtenText }),
    displayParts: Object.freeze(displayParts),
  })
}

function renderNumericPart(
  part: PlannedPart,
  value: Rational,
  grammar: DisplayGrammar,
): RenderedPartText {
  const decimal = part.compact?.decimal ?? part.decimal
  let numberText: string
  if (decimal !== undefined) {
    numberText = localizeDecimal(decimal, grammar)
    if (part.compact?.name) numberText += ` ${part.compact.name}`
  } else if (grammar.options.fractionDisplay === 'ratio') {
    numberText = `${localizeDecimal(part.value.numerator, grammar)}/${localizeDecimal(part.value.denominator, grammar)}`
  } else {
    throw new QuantityKitNumericError(
      'NON_TERMINATING_DECIMAL',
      'This value has no terminating decimal form. Specify display rounding or use ratio display.',
    )
  }

  return withUnit(
    numberText,
    unitName(part, categoryFor(part, value, grammar), grammar),
  )
}

function renderWrittenPart(
  part: PlannedPart,
  value: Rational,
  grammar: DisplayGrammar,
): RenderedPartText {
  const { locale, options } = grammar
  const natural = options.decimalStyle === 'natural'
  const words = renderDisplayWords(value, part.decimal, locale, options)
  if (
    natural &&
    grammar.english &&
    options.unitDisplay !== 'symbol' &&
    value.numerator > 0n &&
    value.numerator < value.denominator
  ) {
    return properFraction(part, value, words, grammar)
  }

  const category = categoryFor(part, value, grammar, natural)
  const numberText = words.expression ? `(${words.text})` : words.text
  const forms = withUnit(numberText, unitName(part, category, grammar))
  return { ...forms, expression: words.expression }
}

function properFraction(
  part: PlannedPart,
  value: Rational,
  words: { readonly text: string; readonly expression: boolean },
  grammar: DisplayGrammar,
): RenderedPartText {
  const unitText = unitName(part, 'one', grammar)
  const article = articles.get(unitText)
  const { numerator, denominator } = value
  if (article === undefined || denominator > 10n) {
    return {
      numberText: words.text,
      unitText,
      text: `${words.expression ? `(${words.text})` : words.text} of one ${unitText}`,
      expression: words.expression,
    }
  }

  if (denominator === 2n) {
    return { numberText: 'half', unitText, text: `half ${article} ${unitText}` }
  }

  const { spellFraction } = grammar.locale
  const numberText =
    numerator === 1n
      ? (spellFraction({
          style: 'natural',
          numerator: '1',
          denominator: denominator.toString(),
          numeratorWords: 'one',
          mixed: true,
        }) ?? words.text)
      : words.text
  return {
    numberText,
    unitText,
    text: `${numberText} of ${article} ${unitText}`,
  }
}

function withUnit(numberText: string, unitText: string): RenderedPartText {
  return { numberText, unitText, text: `${numberText} ${unitText}` }
}

function rationalValue(part: PlannedPart): Rational {
  return {
    numerator: BigInt(part.value.numerator),
    denominator: BigInt(part.value.denominator),
  }
}

function withDisplayedDecimal(
  part: PlannedPart,
  value: Rational,
  options: ResolvedFormatOptions,
): PlannedPart {
  if (
    part.decimal !== undefined ||
    part.compact !== undefined ||
    (options.numberStyle === 'words' && options.decimalStyle === 'natural')
  ) {
    return part
  }
  try {
    return { ...part, decimal: serializeExactRational(value) }
  } catch (error) {
    if (
      error instanceof QuantityKitNumericError &&
      error.code === 'NON_TERMINATING_DECIMAL'
    ) {
      return part
    }
    throw error
  }
}

function categoryFor(
  part: PlannedPart,
  value: Rational,
  { locale, options, english, persian }: DisplayGrammar,
  natural = false,
): PluralCategory {
  if (options.unitDisplay === 'symbol') return 'other'
  if (part.compact !== undefined) {
    return selectDisplayedPlural(locale, serializeExactRational(value))
  }
  if (!natural && part.decimal !== undefined) {
    return selectDisplayedPlural(locale, part.decimal)
  }
  if (value.denominator === 1n) {
    return selectDisplayedPlural(locale, part.value.numerator)
  }
  if (natural && !english && !persian) {
    const decimal = part.decimal ?? naturalPluralDecimal(value)
    return decimal === undefined
      ? 'other'
      : selectDisplayedPlural(locale, decimal)
  }
  return persian && value.numerator < value.denominator ? 'one' : 'other'
}

function naturalPluralDecimal(value: Rational): string | undefined {
  try {
    return serializeExactRational(value)
  } catch (error) {
    // Exact fraction wording can still be rendered without bounded decimal operands.
    if (
      error instanceof QuantityKitNumericError &&
      (error.code === 'NON_TERMINATING_DECIMAL' ||
        error.code === 'NUMERIC_LIMIT_EXCEEDED')
    ) {
      return undefined
    }
    throw error
  }
}

function unitName(
  part: PlannedPart,
  category: PluralCategory,
  { localizer, locale, options, units, english }: DisplayGrammar,
): string {
  const name = localizer.getUnitName(part.unit.id, {
    locale: locale.locale,
    display: options.unitDisplay,
    fallback: options.unitFallback,
    category,
    ...(part.unit.symbol === undefined ? {} : { symbol: part.unit.symbol }),
  })
  if (typeof name === 'string') checkTextLimit(name.length)
  if (typeof name !== 'string' || name.trim() === '' || /[<>]/u.test(name)) {
    throw new QuantityKitLocalizationError(
      'INVALID_UNIT_LOCALIZATION',
      'A unit localizer must return a nonempty plain-text name.',
    )
  }

  if (english && options.unitDisplay !== 'symbol') {
    // The application-selected toman profile has a familiar unqualified quantity name.
    if (part.unit.id === 'currency.toman') {
      if (name === 'Iranian toman') return 'toman'
      if (name === 'Iranian tomans') return 'tomans'
    }
    // A displayed major currency makes these minor names unambiguous.
    const companion = minorCurrencyNames.get(part.unit.id)
    if (companion !== undefined && units.has(companion[0])) {
      const [, qualifier, forms] = companion
      const short = forms.find((form) => name === `${qualifier} ${form}`)
      if (short !== undefined) return short
    }
  }
  return name
}

function localizeDecimal(
  decimal: string,
  { options, persian }: DisplayGrammar,
): string {
  const dot = decimal.indexOf('.')
  const integer = dot < 0 ? decimal : decimal.slice(0, dot)
  const grouped = options.grouping
    ? groupThousands(integer, persian ? '٬' : ',')
    : integer
  const formatted =
    dot < 0
      ? grouped
      : `${grouped}${persian ? '٫' : '.'}${decimal.slice(dot + 1)}`
  const system =
    options.numberingSystem === 'locale'
      ? persian
        ? 'arabext'
        : 'latn'
      : options.numberingSystem
  if (system === 'latn') return formatted

  return formatted.replace(
    /[0-9]/gu,
    (digit) => glyphs[system][digit.charCodeAt(0) - 48]!,
  )
}

function groupThousands(integer: string, separator: string): string {
  const first = integer.length % 3 || 3
  const groups = [integer.slice(0, first)]
  for (let start = first; start < integer.length; start += 3) {
    groups.push(integer.slice(start, start + 3))
  }
  return groups.join(separator)
}

function joinParts(
  parts: readonly string[],
  { locale, options, english }: DisplayGrammar,
): string {
  if (parts.length === 1) return parts[0]!
  const conjunction = ` ${locale.mixedConjunction} `
  if (options.unitDisplay === 'symbol' && parts.length > 2)
    return parts.join(' ')
  if (english && parts.length > 2) {
    return `${parts.slice(0, -1).join(', ')},${conjunction}${parts[parts.length - 1]}`
  }
  return parts.join(conjunction)
}

function signedWords(
  text: string,
  negative: boolean,
  expression: boolean,
  locale: LocaleDefinition,
): string {
  if (!negative) return text
  return `${locale.negativeSign} ${expression ? `(${text})` : text}`
}

function combineText(
  numeric: string | undefined,
  written: string | undefined,
): string {
  if (numeric !== undefined && written !== undefined) {
    checkTextLimit(numeric.length + written.length + 3)
    return `${numeric} (${written})`
  }
  const selected = numeric ?? written ?? ''
  checkTextLimit(selected.length)
  return selected
}

function checkTextLimit(length: number): void {
  if (length > FORMATTING_LIMITS.textLength) {
    throw new QuantityKitFormattingError(
      'FORMATTING_LIMIT_EXCEEDED',
      `Quantity text exceeds ${FORMATTING_LIMITS.textLength} characters.`,
    )
  }
}
