import type {
  FractionWordsInput,
  LocaleDefinition,
  PluralCategory,
  PluralOperands,
} from '../types.js'

const cardinal = [
  'صفر',
  'یک',
  'دو',
  'سه',
  'چهار',
  'پنج',
  'شش',
  'هفت',
  'هشت',
  'نه',
  'ده',
  'یازده',
  'دوازده',
  'سیزده',
  'چهارده',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده',
] as const

const tens = [
  '',
  '',
  'بیست',
  'سی',
  'چهل',
  'پنجاه',
  'شصت',
  'هفتاد',
  'هشتاد',
  'نود',
]
const hundreds = [
  '',
  'صد',
  'دویست',
  'سیصد',
  'چهارصد',
  'پانصد',
  'ششصد',
  'هفتصد',
  'هشتصد',
  'نهصد',
]
const scaleBases = ['هزار', 'میلیون', 'میلیارد']

export function persianScaleName(index: number): string {
  return `${scaleBases[(index - 1) % 3]}${' میلیارد'.repeat(Math.floor((index - 1) / 3))}`
}
const naturalDenominators = [
  undefined,
  undefined,
  'دوم',
  'سوم',
  'چهارم',
  'پنجم',
  'ششم',
  'هفتم',
  'هشتم',
  'نهم',
  'دهم',
]

const placeDenominators = [
  'دهم',
  'صدم',
  'هزارم',
  'ده‌هزارم',
  'صد‌هزارم',
  'میلیونم',
  'ده‌میلیونم',
  'صد‌میلیونم',
  'میلیاردم',
  'ده‌میلیاردم',
  'صد‌میلیاردم',
  'هزار‌میلیاردم',
]

export const persianIran = /* @__PURE__ */ Object.freeze<LocaleDefinition>({
  locale: 'fa-IR',
  direction: 'rtl',
  maximumIntegerDigits: 66,
  negativeSign: 'منفی',
  decimalSeparator: 'ممیز',
  mixedConjunction: 'و',
  ratioSeparator: 'بر',
  multiplication: 'ضرب در',
  tenToPower: 'ده به توان',
  addition: 'به‌علاوه',
  digitWords: /* @__PURE__ */ Object.freeze(
    /* @__PURE__ */ cardinal.slice(0, 10),
  ),
  spellInteger: spellPersianInteger,
  spellFraction: spellPersianFraction,
  selectPluralCategory: selectPersianPlural,
})

function spellPersianInteger(digits: string): string {
  const groups: string[] = []
  let start = 0

  for (let end = digits.length % 3 || 3; end <= digits.length; end += 3) {
    const value = Number(digits.slice(start, end))
    start = end
    if (value === 0) continue

    const scale = (digits.length - end) / 3
    if (scale === 0) {
      groups.push(spellPersianTriplet(value))
      continue
    }

    // Start with the scale's base name, then append one milliard for each additional 10^9.
    const base = scaleBases[(scale - 1) % 3]
    const coefficient =
      value === 1 && base === 'هزار' ? '' : `${spellPersianTriplet(value)} `
    groups.push(`${coefficient}${persianScaleName(scale)}`)
  }

  return groups.join(' و ') || cardinal[0]
}

function spellPersianTriplet(value: number): string {
  const words: string[] = []
  const wholeHundreds = Math.floor(value / 100)
  const remainder = value % 100
  if (wholeHundreds > 0) words.push(hundreds[wholeHundreds]!)

  if (remainder >= 20) {
    words.push(tens[Math.floor(remainder / 10)]!)
    if (remainder % 10 !== 0) words.push(cardinal[remainder % 10]!)
  } else if (remainder > 0) {
    words.push(cardinal[remainder]!)
  }

  return words.join(' و ')
}

function spellPersianFraction(input: FractionWordsInput): string | undefined {
  if (
    input.style === 'natural' &&
    input.numerator === '1' &&
    input.denominator === '2'
  ) {
    return 'نیم'
  }

  const denominator =
    input.style === 'place-value'
      ? placeDenominators[(input.decimalPlaces ?? 0) - 1]
      : input.denominator.length <= 2
        ? naturalDenominators[Number(input.denominator)]
        : undefined
  return denominator === undefined
    ? undefined
    : `${input.numeratorWords} ${denominator}`
}

function selectPersianPlural({
  integerDigits,
  fractionalDigits,
}: PluralOperands): PluralCategory {
  return integerDigits === '0' ||
    (integerDigits === '1' && /^0*$/u.test(fractionalDigits))
    ? 'one'
    : 'other'
}
