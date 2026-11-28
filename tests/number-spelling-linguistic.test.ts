import { describe, expect, it } from 'vitest'
import {
  englishUnitedKingdom,
  englishUnitedStates,
} from '../src/locales/en/numbers.js'
import { persianIran } from '../src/locales/fa/numbers.js'

const { spellInteger: american } = englishUnitedStates
const { spellInteger: british } = englishUnitedKingdom
const { spellInteger: persian } = persianIran

const persianUnits = [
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
]
const persianTens = [
  'بیست',
  'سی',
  'چهل',
  'پنجاه',
  'شصت',
  'هفتاد',
  'هشتاد',
  'نود',
]
const persianHundreds = [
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

describe('Persian cardinal vocabulary', () => {
  it('uses the standard names for zero through nineteen', () => {
    expect(persianUnits.map((_, index) => persian(String(index)))).toEqual(
      persianUnits,
    )
  })

  it('uses formal compound words for decades and hundreds', () => {
    expect(
      persianTens.map((_, index) => persian(String(20 + index * 10))),
    ).toEqual(persianTens)
    expect(
      persianHundreds.map((_, index) => persian(String(100 + index * 100))),
    ).toEqual(persianHundreds)
  })

  it.each([
    ['21', 'بیست و یک'],
    ['99', 'نود و نه'],
    ['101', 'صد و یک'],
    ['110', 'صد و ده'],
    ['115', 'صد و پانزده'],
    ['125', 'صد و بیست و پنج'],
    ['205', 'دویست و پنج'],
    ['888', 'هشتصد و هشتاد و هشت'],
    ['999', 'نهصد و نود و نه'],
  ])('spells %s with the applicable conjunctions', (digits, words) => {
    expect(persian(digits)).toBe(words)
  })

  it('uses well-formed additive expressions for every value from zero to 999', () => {
    const lexicalValues = new Map<string, number>([
      ...persianUnits.map((word, index): [string, number] => [word, index]),
      ...persianTens.map((word, index): [string, number] => [
        word,
        20 + index * 10,
      ]),
      ...persianHundreds.map((word, index): [string, number] => [
        word,
        100 + index * 100,
      ]),
    ])

    for (let value = 0; value <= 999; value++) {
      const text = persian(String(value))
      expect(text).not.toMatch(/[يك]|\s{2}|^\s|\s$/u)
      const parts = text.split(' و ')
      if (value !== 0) expect(parts).not.toContain('صفر')

      let total = 0
      let previous = 1000
      for (const word of parts) {
        const magnitude = lexicalValues.get(word)
        expect(magnitude).toBeDefined()
        expect(magnitude).toBeLessThan(previous)
        total += magnitude!
        previous = magnitude!
      }
      expect(total).toBe(value)
    }
  })
})

describe('Persian scales', () => {
  it.each([
    ['1000', 'هزار'],
    ['1001', 'هزار و یک'],
    ['1010', 'هزار و ده'],
    ['1100', 'هزار و صد'],
    ['1500', 'هزار و پانصد'],
    ['2000', 'دو هزار'],
    ['10000', 'ده هزار'],
    ['100000', 'صد هزار'],
    ['999999', 'نهصد و نود و نه هزار و نهصد و نود و نه'],
    ['1000000', 'یک میلیون'],
    ['1000001', 'یک میلیون و یک'],
    ['1001000', 'یک میلیون و هزار'],
    ['1250000', 'یک میلیون و دویست و پنجاه هزار'],
    [
      '999999999',
      'نهصد و نود و نه میلیون و نهصد و نود و نه هزار و نهصد و نود و نه',
    ],
    ['1000000000', 'یک میلیارد'],
    ['1000000001', 'یک میلیارد و یک'],
    ['2000000000', 'دو میلیارد'],
    ['1000000000000', 'هزار میلیارد'],
    ['1000000000000000', 'یک میلیون میلیارد'],
    ['1000000000000000000', 'یک میلیارد میلیارد'],
    ['1000000000000000000000', 'هزار میلیارد میلیارد'],
    ['1000000001001', 'هزار میلیارد و هزار و یک'],
    ['2000000000000003', 'دو میلیون میلیارد و سه'],
    [
      `1${'0'.repeat(63)}`,
      'یک میلیارد میلیارد میلیارد میلیارد میلیارد میلیارد میلیارد',
    ],
  ])('spells %s with the appropriate scale names', (digits, words) => {
    expect(persian(digits)).toBe(words)
  })
})

const englishUnits = [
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
]

describe('English cardinal vocabulary', () => {
  it('uses standard lowercase vocabulary from zero to nineteen in both regions', () => {
    for (const spell of [american, british]) {
      expect(englishUnits.map((_, index) => spell(String(index)))).toEqual(
        englishUnits,
      )
    }
  })

  it('names each decade and hundred in both regions', () => {
    const decades = [
      'twenty',
      'thirty',
      'forty',
      'fifty',
      'sixty',
      'seventy',
      'eighty',
      'ninety',
    ]
    const exactHundreds = englishUnits
      .slice(1, 10)
      .map((word) => `${word} hundred`)
    for (const spell of [american, british]) {
      expect(decades.map((_, index) => spell(String(20 + index * 10)))).toEqual(
        decades,
      )
      expect(
        exactHundreds.map((_, index) => spell(String(100 + index * 100))),
      ).toEqual(exactHundreds)
    }
  })

  it.each([
    ['21', 'twenty-one'],
    ['35', 'thirty-five'],
    ['48', 'forty-eight'],
    ['56', 'fifty-six'],
    ['99', 'ninety-nine'],
  ])('hyphenates %s as a single compound ten', (digits, words) => {
    expect(american(digits)).toBe(words)
    expect(british(digits)).toBe(words)
  })
})

describe('regional English conjunctions', () => {
  it.each([
    ['101', 'one hundred one', 'one hundred and one'],
    ['110', 'one hundred ten', 'one hundred and ten'],
    ['125', 'one hundred twenty-five', 'one hundred and twenty-five'],
    ['999', 'nine hundred ninety-nine', 'nine hundred and ninety-nine'],
    ['1000', 'one thousand', 'one thousand'],
    ['1001', 'one thousand one', 'one thousand and one'],
    ['1050', 'one thousand fifty', 'one thousand and fifty'],
    ['1100', 'one thousand one hundred', 'one thousand one hundred'],
    [
      '1101',
      'one thousand one hundred one',
      'one thousand one hundred and one',
    ],
    [
      '1125',
      'one thousand one hundred twenty-five',
      'one thousand one hundred and twenty-five',
    ],
    ['1500', 'one thousand five hundred', 'one thousand five hundred'],
    ['1000001', 'one million one', 'one million and one'],
    ['1000100', 'one million one hundred', 'one million one hundred'],
    [
      '1000101',
      'one million one hundred one',
      'one million one hundred and one',
    ],
    [
      '1001001',
      'one million one thousand one',
      'one million one thousand and one',
    ],
    [
      '1125001',
      'one million one hundred twenty-five thousand one',
      'one million one hundred and twenty-five thousand and one',
    ],
    [
      '1250000',
      'one million two hundred fifty thousand',
      'one million two hundred and fifty thousand',
    ],
    ['1000000001', 'one billion one', 'one billion and one'],
  ])(
    'uses each region’s conjunction rules for %s',
    (digits, americanWords, britishWords) => {
      expect(american(digits)).toBe(americanWords)
      expect(british(digits)).toBe(britishWords)
    },
  )
})

const scaleFixtures: [string, number][] = [
  ['thousand', 3],
  ['million', 6],
  ['billion', 9],
  ['trillion', 12],
  ['quadrillion', 15],
  ['quintillion', 18],
  ['sextillion', 21],
  ['septillion', 24],
  ['octillion', 27],
  ['nonillion', 30],
  ['decillion', 33],
  ['undecillion', 36],
  ['duodecillion', 39],
  ['tredecillion', 42],
  ['quattuordecillion', 45],
  ['quindecillion', 48],
  ['sexdecillion', 51],
  ['septendecillion', 54],
  ['octodecillion', 57],
  ['novemdecillion', 60],
  ['vigintillion', 63],
]

describe('English short scale', () => {
  it.each(scaleFixtures)(
    'spells %s at 10^%s and its surrounding values',
    (scale, exponent) => {
      const boundary = 10n ** BigInt(exponent)
      const lowerScales = scaleFixtures
        .filter(([, power]) => power < exponent)
        .reverse()

      for (const [spell, largestGroup, join] of [
        [american, 'nine hundred ninety-nine', ' '],
        [british, 'nine hundred and ninety-nine', ' and '],
      ] as const) {
        const previousWords = [
          ...lowerScales.map(([name]) => `${largestGroup} ${name}`),
          largestGroup,
        ].join(' ')

        expect(spell((boundary - 1n).toString())).toBe(previousWords)
        expect(spell(boundary.toString())).toBe(`one ${scale}`)
        expect(spell((boundary + 1n).toString())).toBe(`one ${scale}${join}one`)
        expect(spell((boundary * 2n).toString())).toBe(`two ${scale}`)
        expect(spell((boundary * 999n).toString())).toBe(
          `${largestGroup} ${scale}`,
        )
      }
    },
  )

  it('retains sparse groups at widely separated scales', () => {
    const digits = (10n ** 63n + 10n ** 33n + 10n ** 12n + 101n).toString()
    expect(american(digits)).toBe(
      'one vigintillion one decillion one trillion one hundred one',
    )
    expect(british(digits)).toBe(
      'one vigintillion one decillion one trillion one hundred and one',
    )
  })

  it('fills every scale in the largest named integer', () => {
    const digits = '9'.repeat(66)
    const largestGroup = 'nine hundred ninety-nine'
    const words = [
      ...scaleFixtures
        .slice()
        .reverse()
        .map(([name]) => `${largestGroup} ${name}`),
      largestGroup,
    ].join(' ')
    expect(american(digits)).toBe(words)
    expect(persian(digits).split(' و ')).toHaveLength(66)
  })
})

describe('fraction vocabulary', () => {
  it.each([
    ['2', 'half', 'halves', 'نیم'],
    ['3', 'third', 'thirds', 'یک سوم'],
    ['4', 'quarter', 'quarters', 'یک چهارم'],
    ['5', 'fifth', 'fifths', 'یک پنجم'],
    ['6', 'sixth', 'sixths', 'یک ششم'],
    ['7', 'seventh', 'sevenths', 'یک هفتم'],
    ['8', 'eighth', 'eighths', 'یک هشتم'],
    ['9', 'ninth', 'ninths', 'یک نهم'],
    ['10', 'tenth', 'tenths', 'یک دهم'],
  ])(
    'provides natural denominator forms for %s',
    (denominator, singular, plural, persianWords) => {
      const proper = {
        style: 'natural',
        numerator: '1',
        denominator,
        mixed: false,
      } as const
      expect(
        englishUnitedStates.spellFraction({ ...proper, numeratorWords: 'one' }),
      ).toBe(`one ${singular}`)
      expect(
        englishUnitedKingdom.spellFraction({
          ...proper,
          numeratorWords: 'one',
          mixed: true,
        }),
      ).toBe(`a ${singular}`)
      expect(
        englishUnitedStates.spellFraction({
          ...proper,
          numerator: '2',
          numeratorWords: 'two',
        }),
      ).toBe(`two ${plural}`)
      expect(
        persianIran.spellFraction({ ...proper, numeratorWords: 'یک' }),
      ).toBe(persianWords)
    },
  )

  it.each([
    [1, 'tenth', 'دهم'],
    [2, 'hundredth', 'صدم'],
    [3, 'thousandth', 'هزارم'],
    [4, 'ten-thousandth', 'ده‌هزارم'],
    [5, 'hundred-thousandth', 'صد‌هزارم'],
    [6, 'millionth', 'میلیونم'],
    [7, 'ten-millionth', 'ده‌میلیونم'],
    [8, 'hundred-millionth', 'صد‌میلیونم'],
    [9, 'billionth', 'میلیاردم'],
    [10, 'ten-billionth', 'ده‌میلیاردم'],
    [11, 'hundred-billionth', 'صد‌میلیاردم'],
    [12, 'trillionth', 'هزار‌میلیاردم'],
  ])(
    'provides place-value names at precision %s',
    (decimalPlaces, english, persianWord) => {
      const input = {
        style: 'place-value',
        numerator: '1',
        denominator: `1${'0'.repeat(decimalPlaces)}`,
        decimalPlaces,
        mixed: false,
      } as const
      expect(
        englishUnitedStates.spellFraction({ ...input, numeratorWords: 'one' }),
      ).toBe(`one ${english}`)
      expect(
        englishUnitedStates.spellFraction({
          ...input,
          numerator: '2',
          numeratorWords: 'two',
        }),
      ).toBe(`two ${english}s`)
      expect(
        persianIran.spellFraction({ ...input, numeratorWords: 'یک' }),
      ).toBe(`یک ${persianWord}`)
    },
  )

  it('defers unsupported denominators to the exact ratio renderer', () => {
    for (const locale of [englishUnitedStates, persianIran]) {
      const input = {
        numerator: '1',
        numeratorWords: 'one',
        mixed: false,
      } as const
      expect(
        locale.spellFraction({ ...input, style: 'natural', denominator: '11' }),
      ).toBeUndefined()
      expect(
        locale.spellFraction({
          ...input,
          style: 'natural',
          denominator: '100',
        }),
      ).toBeUndefined()
      expect(
        locale.spellFraction({
          ...input,
          style: 'place-value',
          denominator: '10000000000000',
          decimalPlaces: 13,
        }),
      ).toBeUndefined()
    }
  })
})

describe('built-in exact cardinal plural rules', () => {
  it.each([
    ['zero', '0', '', 'other', 'one'],
    ['one', '1', '', 'one', 'one'],
    ['two', '2', '', 'other', 'other'],
    ['one with one visible place', '1', '0', 'other', 'one'],
    ['one with two visible places', '1', '00', 'other', 'one'],
    ['one tenth', '0', '1', 'other', 'one'],
    ['ninety-nine hundredths', '0', '99', 'other', 'one'],
    ['one and one hundredth', '1', '01', 'other', 'other'],
    ['a value just below one', '0', '9'.repeat(1500), 'other', 'one'],
    ['a value just above one', '1', `${'0'.repeat(1499)}1`, 'other', 'other'],
    ['a 1500-digit integer', '9'.repeat(1500), '', 'other', 'other'],
  ])(
    'categorizes %s using exact visible operands',
    (
      _description,
      integerDigits,
      fractionalDigits,
      english,
      persianCategory,
    ) => {
      const operands = { integerDigits, fractionalDigits }
      expect(englishUnitedStates.selectPluralCategory(operands)).toBe(english)
      expect(englishUnitedKingdom.selectPluralCategory(operands)).toBe(english)
      expect(persianIran.selectPluralCategory(operands)).toBe(persianCategory)
    },
  )
})
