import type {
  FractionWordsInput,
  LocaleDefinition,
  PluralCategory,
  PluralOperands,
} from '../types.js'

const cardinal = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
] as const

const tens = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
]
const shortScales = [
  '',
  'thousand',
  'million',
  'billion',
  'trillion',
  'quadrillion',
  'quintillion',
  'sextillion',
  'septillion',
  'octillion',
  'nonillion',
  'decillion',
  'undecillion',
  'duodecillion',
  'tredecillion',
  'quattuordecillion',
  'quindecillion',
  'sexdecillion',
  'septendecillion',
  'octodecillion',
  'novemdecillion',
  'vigintillion',
]

export function englishScaleName(index: number): string | undefined {
  return shortScales[index]
}

const naturalDenominators = [
  undefined,
  undefined,
  ['half', 'halves'],
  ['third', 'thirds'],
  ['quarter', 'quarters'],
  ['fifth', 'fifths'],
  ['sixth', 'sixths'],
  ['seventh', 'sevenths'],
  ['eighth', 'eighths'],
  ['ninth', 'ninths'],
  ['tenth', 'tenths'],
] as const

const placeDenominators = [
  'tenth',
  'hundredth',
  'thousandth',
  'ten-thousandth',
  'hundred-thousandth',
  'millionth',
  'ten-millionth',
  'hundred-millionth',
  'billionth',
  'ten-billionth',
  'hundred-billionth',
  'trillionth',
]

const digitWords = /* @__PURE__ */ Object.freeze(
  /* @__PURE__ */ cardinal.slice(0, 10),
)

export const englishUnitedStates = /* @__PURE__ */ createEnglishLocale(
  'en-US',
  false,
)
export const englishUnitedKingdom = /* @__PURE__ */ createEnglishLocale(
  'en-GB',
  true,
)

function createEnglishLocale(
  locale: string,
  british: boolean,
): LocaleDefinition {
  return Object.freeze<LocaleDefinition>({
    locale,
    direction: 'ltr',
    maximumIntegerDigits: shortScales.length * 3,
    negativeSign: british ? 'minus' : 'negative',
    decimalSeparator: 'point',
    mixedConjunction: 'and',
    ratioSeparator: 'over',
    multiplication: 'times',
    tenToPower: 'ten to the power of',
    addition: 'plus',
    digitWords,
    spellInteger: (digits) => spellEnglishInteger(digits, british),
    spellFraction: spellEnglishFraction,
    selectPluralCategory: selectEnglishPlural,
  })
}

function spellEnglishInteger(digits: string, british: boolean): string {
  const groups: string[] = []
  let start = 0

  for (let end = digits.length % 3 || 3; end <= digits.length; end += 3) {
    const value = Number(digits.slice(start, end))
    start = end
    if (value === 0) continue

    const scale = (digits.length - end) / 3
    const words = spellEnglishTriplet(value, british)
    if (scale > 0) {
      groups.push(`${words} ${shortScales[scale]}`)
    } else {
      // Across scale boundaries, British English joins only a final group below one hundred.
      groups.push(
        british && groups.length > 0 && value < 100 ? `and ${words}` : words,
      )
    }
  }

  return groups.join(' ') || cardinal[0]
}

function spellEnglishTriplet(value: number, british: boolean): string {
  const hundreds = Math.floor(value / 100)
  const remainder = value % 100
  if (hundreds === 0) return spellUnderHundred(remainder)

  const wholeHundreds = `${cardinal[hundreds]} hundred`
  if (remainder === 0) return wholeHundreds

  return `${wholeHundreds}${british ? ' and ' : ' '}${spellUnderHundred(remainder)}`
}

function spellUnderHundred(value: number): string {
  if (value < cardinal.length) return cardinal[value]!

  const ten = tens[Math.floor(value / 10)]!
  const unit = value % 10
  return unit === 0 ? ten : `${ten}-${cardinal[unit]}`
}

function spellEnglishFraction(input: FractionWordsInput): string | undefined {
  const singular = input.numerator === '1'
  if (input.style === 'place-value') {
    const denominator = placeDenominators[(input.decimalPlaces ?? 0) - 1]
    return denominator === undefined
      ? undefined
      : `${input.numeratorWords} ${denominator}${singular ? '' : 's'}`
  }

  const forms =
    input.denominator.length <= 2
      ? naturalDenominators[Number(input.denominator)]
      : undefined
  if (forms === undefined) return undefined

  const numerator = singular && input.mixed ? 'a' : input.numeratorWords
  return `${numerator} ${forms[singular ? 0 : 1]}`
}

function selectEnglishPlural({
  integerDigits,
  fractionalDigits,
}: PluralOperands): PluralCategory {
  return integerDigits === '1' && fractionalDigits === '' ? 'one' : 'other'
}
