import type { FractionWordsInput, LocaleDefinition } from '../locales/types.js'
import { QuantityKitNumericError } from '../numeric/numeric-error.js'
import { absBigInt, toExactValue, type Rational } from '../numeric/rational.js'
import type { NumericInputMetadata } from '../numeric/types.js'
import {
  resolveDisplayedValue,
  resolveNaturalValue,
} from './decimal-precision.js'
import { SPELLING_LIMITS } from './limits.js'
import { QuantityKitSpellingError } from './spelling-error.js'
import type {
  NumberSpellingResult,
  PowerSumComponent,
  ResolvedSpellOptions,
} from './types.js'

type WordRenderingOptions = Pick<
  ResolvedSpellOptions,
  'decimalStyle' | 'largeNumberPolicy'
>

interface RenderContext {
  readonly locale: LocaleDefinition
  readonly options: WordRenderingOptions
  components: number
}

interface MagnitudeWords {
  readonly text: string
  readonly expression: boolean
  readonly powerSum?: readonly PowerSumComponent[]
}

export function renderNumber(
  original: Rational,
  metadata: NumericInputMetadata | undefined,
  locale: LocaleDefinition,
  options: ResolvedSpellOptions,
): NumberSpellingResult {
  if (options.decimalStyle === 'natural') {
    const result = resolveNaturalValue(original, options)
    const words = renderDisplayWords(result.value, undefined, locale, options)
    return finishResult(
      original,
      result,
      words,
      locale,
      result.value.denominator === 1n
        ? result.value.numerator.toString()
        : undefined,
    )
  }

  const result = resolveDisplayedValue(original, metadata, options)
  const words = renderDisplayWords(
    result.value,
    result.displayedDecimal,
    locale,
    options,
  )
  return finishResult(original, result, words, locale, result.displayedDecimal)
}

export function renderDisplayWords(
  value: Rational,
  displayedDecimal: string | undefined,
  locale: LocaleDefinition,
  options: WordRenderingOptions,
): MagnitudeWords {
  const context: RenderContext = { locale, options, components: 0 }
  if (options.decimalStyle === 'natural') return renderNatural(value, context)
  if (displayedDecimal === undefined) {
    throw new QuantityKitNumericError(
      'NON_TERMINATING_DECIMAL',
      'This value has no terminating decimal form. Specify decimal places and a rounding mode.',
    )
  }
  return renderDecimal(withoutNegativeSign(displayedDecimal), context)
}

function finishResult(
  original: Rational,
  result: { readonly value: Rational; readonly changed: boolean },
  words: MagnitudeWords,
  locale: LocaleDefinition,
  displayedDecimal: string | undefined,
): NumberSpellingResult {
  const text =
    result.value.numerator < 0n
      ? joinWords(locale.negativeSign, operand(words))
      : words.text
  const exactOriginal = toExactValue(original)
  return Object.freeze({
    text,
    locale: locale.locale,
    original: exactOriginal,
    value: result.changed ? toExactValue(result.value) : exactOriginal,
    changed: result.changed,
    ...(displayedDecimal === undefined ? {} : { displayedDecimal }),
    ...(words.powerSum === undefined ? {} : { powerSum: words.powerSum }),
  })
}

function renderDecimal(
  decimal: string,
  context: RenderContext,
): MagnitudeWords {
  const separator = decimal.indexOf('.')
  if (separator < 0) return renderInteger(decimal, context)

  const whole = decimal.slice(0, separator)
  const fraction = decimal.slice(separator + 1)
  if (context.options.decimalStyle === 'place-value')
    return renderPlaceValue(whole, fraction, context)

  const integer = renderInteger(whole, context)
  const digits = new WordSequence()
  for (const digit of fraction) {
    countComponent(context)
    // The numeric serializer produces only ASCII digits and locale registration validates ten words.
    digits.add(context.locale.digitWords[digit.charCodeAt(0) - 48] as string)
  }
  return {
    text: joinWords(
      operand(integer),
      context.locale.decimalSeparator,
      digits.text(),
    ),
    expression: integer.expression,
  }
}

function renderPlaceValue(
  whole: string,
  fraction: string,
  context: RenderContext,
): MagnitudeWords {
  const numerator = withoutLeadingZeros(fraction)
  const numeratorWords = renderInteger(numerator, context)
  const mixed = whole !== '0'
  const decimalPlaces = fraction.length
  const input: FractionWordsInput = {
    style: 'place-value',
    numerator,
    denominator: `1${'0'.repeat(decimalPlaces)}`,
    numeratorWords: operand(numeratorWords),
    mixed,
    decimalPlaces,
  }
  const named = renderFraction(input, context)
  const fractionWords =
    named === undefined
      ? {
          text: joinWords(
            input.numeratorWords,
            context.locale.ratioSeparator,
            context.locale.tenToPower,
            renderInteger(String(decimalPlaces), context).text,
          ),
          expression: numeratorWords.expression,
        }
      : { text: named, expression: numeratorWords.expression }
  return mixed ? joinMixed(whole, fractionWords, context) : fractionWords
}

function renderNatural(
  value: Rational,
  context: RenderContext,
): MagnitudeWords {
  const magnitude = absBigInt(value.numerator)
  if (value.denominator === 1n)
    return renderInteger(magnitude.toString(), context)

  const denominator = value.denominator
  const denominatorDigits = denominator.toString()
  const whole = (magnitude / denominator).toString()
  const remainder = (magnitude % denominator).toString()
  const numeratorWords = renderInteger(remainder, context)
  const mixed = whole !== '0'
  const named = renderFraction(
    {
      style: 'natural',
      numerator: remainder,
      denominator: denominatorDigits,
      numeratorWords: operand(numeratorWords),
      mixed,
    },
    context,
  )
  if (named !== undefined) {
    const fractionWords = { text: named, expression: numeratorWords.expression }
    return mixed ? joinMixed(whole, fractionWords, context) : fractionWords
  }

  // The ratio uses the complete normalized numerator even if a mixed rendering was possible.
  const ratioNumerator = mixed
    ? renderInteger(magnitude.toString(), context)
    : numeratorWords
  const ratioDenominator = renderInteger(denominatorDigits, context)
  return {
    text: joinWords(
      operand(ratioNumerator),
      context.locale.ratioSeparator,
      operand(ratioDenominator),
    ),
    expression: ratioNumerator.expression || ratioDenominator.expression,
  }
}

function renderFraction(
  input: FractionWordsInput,
  context: RenderContext,
): string | undefined {
  countComponent(context)
  const { spellFraction } = context.locale
  const words = spellFraction(Object.freeze(input))
  return words === undefined ? undefined : checkedLocaleWords(words)
}

function joinMixed(
  whole: string,
  fraction: MagnitudeWords,
  context: RenderContext,
): MagnitudeWords {
  const integer = renderInteger(whole, context)
  return {
    text: joinWords(
      operand(integer),
      context.locale.mixedConjunction,
      fraction.text,
    ),
    expression: integer.expression || fraction.expression,
  }
}

function renderInteger(digits: string, context: RenderContext): MagnitudeWords {
  const { locale } = context
  const { spellInteger } = locale
  if (digits.length <= locale.maximumIntegerDigits) {
    countComponent(context)
    return { text: checkedLocaleWords(spellInteger(digits)), expression: false }
  }
  if (context.options.largeNumberPolicy === 'error') {
    throw new QuantityKitSpellingError(
      'UNSUPPORTED_SPELLING_RANGE',
      `Named numbers for ${locale.locale} support up to ${locale.maximumIntegerDigits} integer digits.`,
    )
  }

  // Each nonzero group supplies its exact coefficient and distance from the decimal point.
  const words = new WordSequence()
  const components: PowerSumComponent[] = []
  let start = 0
  let end = digits.length % 3 || 3
  while (start < digits.length) {
    const coefficient = withoutLeadingZeros(digits.slice(start, end))
    const exponent = digits.length - end
    if (coefficient !== '0') {
      countComponent(context)
      const name = checkedLocaleWords(spellInteger(coefficient))
      const term =
        exponent === 0
          ? name
          : joinWords(
              name,
              locale.multiplication,
              locale.tenToPower,
              checkedLocaleWords(spellInteger(String(exponent))),
            )
      words.add(term, ` ${locale.addition} `)
      components.push(Object.freeze({ coefficient, exponent }))
    }
    start = end
    end += 3
  }
  return {
    text: words.text(),
    expression: true,
    powerSum: Object.freeze(components),
  }
}

function withoutNegativeSign(value: string): string {
  return value.startsWith('-') ? value.slice(1) : value
}

function withoutLeadingZeros(value: string): string {
  return value.replace(/^0+/u, '') || '0'
}

function operand(words: MagnitudeWords): string {
  if (!words.expression) return words.text
  checkOutputLength(words.text.length + 2)
  return `(${words.text})`
}

function checkedLocaleWords(words: unknown): string {
  if (typeof words === 'string') {
    checkOutputLength(words.length)
    if (words.trim().length > 0 && !/[<>]/u.test(words)) return words
  }
  throw new QuantityKitSpellingError(
    'INVALID_LOCALE_DEFINITION',
    'A locale spelling function must return nonempty plain text.',
  )
}

function countComponent(context: RenderContext): void {
  context.components += 1
  if (context.components > SPELLING_LIMITS.components) {
    throw new QuantityKitSpellingError(
      'SPELLING_OUTPUT_LIMIT_EXCEEDED',
      `Number spelling exceeds ${SPELLING_LIMITS.components} components.`,
    )
  }
}

function checkOutputLength(length: number): void {
  if (length > SPELLING_LIMITS.outputLength) {
    throw new QuantityKitSpellingError(
      'SPELLING_OUTPUT_LIMIT_EXCEEDED',
      `Number spelling exceeds ${SPELLING_LIMITS.outputLength} UTF-16 code units.`,
    )
  }
}

function joinWords(...parts: string[]): string {
  const words = new WordSequence()
  for (const part of parts) words.add(part)
  return words.text()
}

class WordSequence {
  private readonly parts: string[] = []
  private length = 0

  add(word: string, separator = ' '): void {
    const prefix = this.parts.length === 0 ? '' : separator
    this.length += prefix.length + word.length
    checkOutputLength(this.length)
    this.parts.push(prefix, word)
  }

  text(): string {
    return this.parts.join('')
  }
}
