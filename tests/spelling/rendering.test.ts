import { describe, expect, it } from 'vitest'
import {
  createQuantityKit,
  NUMERIC_LIMITS,
  parseNumber,
  spellNumber,
  spellNumberDetailed,
  SPELLING_LIMITS,
  type LocaleDefinition,
} from '../../src/index.js'

describe('decimal digit spelling', () => {
  it.each([
    ['0.1', 'zero point one', 'صفر ممیز یک'],
    ['0.01', 'zero point zero one', 'صفر ممیز صفر یک'],
    ['0.001', 'zero point zero zero one', 'صفر ممیز صفر صفر یک'],
    ['0.05', 'zero point zero five', 'صفر ممیز صفر پنج'],
    ['1.5', 'one point five', 'یک ممیز پنج'],
    ['1.05', 'one point zero five', 'یک ممیز صفر پنج'],
    ['1.005', 'one point zero zero five', 'یک ممیز صفر صفر پنج'],
    ['1.125', 'one point one two five', 'یک ممیز یک دو پنج'],
    ['12.345', 'twelve point three four five', 'دوازده ممیز سه چهار پنج'],
    ['1/2', 'zero point five', 'صفر ممیز پنج'],
    ['1/8', 'zero point one two five', 'صفر ممیز یک دو پنج'],
    ['-1.5', 'negative one point five', 'منفی یک ممیز پنج'],
    ['-0', 'zero', 'صفر'],
  ])('reads every visible digit in %s', (input, english, persian) => {
    expect(spellNumber(input)).toBe(english)
    expect(spellNumber(input, { locale: 'fa-IR' })).toBe(persian)
  })

  it('keeps the British sign and whole-number conjunction', () => {
    expect(spellNumber('-101.02', { locale: 'en-GB' })).toBe(
      'minus one hundred and one point zero two',
    )
  })

  it('preserves written zeros when requested for ordinary decimal input', () => {
    expect(spellNumber('1.500')).toBe('one point five')
    expect(spellNumber('1.500', { trailingZeros: 'preserve' })).toBe(
      'one point five zero zero',
    )
    expect(
      spellNumber('۱٫۵۰۰', {
        locale: 'fa-IR',
        inputLocale: 'fa-IR',
        trailingZeros: 'preserve',
      }),
    ).toBe('یک ممیز پنج صفر صفر')
    expect(spellNumber('1.500e-1', { trailingZeros: 'preserve' })).toBe(
      'zero point one five',
    )
    expect(
      spellNumber(parseNumber('1.500'), { trailingZeros: 'preserve' }),
    ).toBe('one point five')
    expect(
      spellNumber('1.500', { trailingZeros: 'preserve', decimalPlaces: 2 }),
    ).toBe('one point five zero')
  })

  it('spells a small exact term with more places than the decimal input digit limit', () => {
    const places = NUMERIC_LIMITS.outputLength - 2
    const result = spellNumberDetailed({
      numerator: '1',
      denominator: (2n ** BigInt(places)).toString(),
    })
    const expected = (5n ** BigInt(places)).toString().padStart(places, '0')
    expect(result.displayedDecimal).toBe(`0.${expected}`)
    expect(result.text.split(' ')).toHaveLength(places + 2)
    expect(result.text).toMatch(/^zero point zero/u)
    expect(result.text).toMatch(/ five$/u)
  })

  it('requires a mode to round a repeating fraction', () => {
    expect(() => spellNumber('1/3')).toThrow(
      expect.objectContaining({ code: 'NON_TERMINATING_DECIMAL' }),
    )
    expect(() => spellNumber('1/3', { decimalPlaces: 4 })).toThrow(
      expect.objectContaining({ code: 'ROUNDING_REQUIRED' }),
    )
    expect(
      spellNumber('1/3', { decimalPlaces: 4, roundingMode: 'half-even' }),
    ).toBe('zero point three three three three')
  })
})

describe('place-value spelling', () => {
  const decimalStyle = 'place-value'

  it.each([
    ['0.1', 'one tenth', 'یک دهم'],
    ['0.2', 'two tenths', 'دو دهم'],
    ['0.01', 'one hundredth', 'یک صدم'],
    ['0.05', 'five hundredths', 'پنج صدم'],
    ['0.125', 'one hundred twenty-five thousandths', 'صد و بیست و پنج هزارم'],
    ['1.05', 'one and five hundredths', 'یک و پنج صدم'],
    ['2.25', 'two and twenty-five hundredths', 'دو و بیست و پنج صدم'],
    [
      '-1.25',
      'negative one and twenty-five hundredths',
      'منفی یک و بیست و پنج صدم',
    ],
  ])('spells the decimal scale of %s', (input, english, persian) => {
    expect(spellNumber(input, { decimalStyle })).toBe(english)
    expect(spellNumber(input, { decimalStyle, locale: 'fa-IR' })).toBe(persian)
  })

  it.each([
    [1, 'tenth'],
    [2, 'hundredth'],
    [3, 'thousandth'],
    [4, 'ten-thousandth'],
    [5, 'hundred-thousandth'],
    [6, 'millionth'],
    [7, 'ten-millionth'],
    [8, 'hundred-millionth'],
    [9, 'billionth'],
    [10, 'ten-billionth'],
    [11, 'hundred-billionth'],
    [12, 'trillionth'],
  ] as const)('names the denominator at %i places', (places, name) => {
    const prefix = `0.${'0'.repeat(places - 1)}`
    expect(spellNumber(`${prefix}1`, { decimalStyle })).toBe(`one ${name}`)
    expect(spellNumber(`${prefix}2`, { decimalStyle })).toBe(`two ${name}s`)
  })

  it('preserves fixed scale with zero fractional digits and after a rounding carry', () => {
    expect(spellNumber('1.5', { decimalStyle, decimalPlaces: 2 })).toBe(
      'one and fifty hundredths',
    )
    expect(
      spellNumber('1.500', { decimalStyle, trailingZeros: 'preserve' }),
    ).toBe('one and five hundred thousandths')
    expect(
      spellNumber('9.999', {
        decimalStyle,
        decimalPlaces: 2,
        roundingMode: 'half-up',
      }),
    ).toBe('ten and zero hundredths')
    expect(
      spellNumber('0', { decimalStyle, decimalPlaces: 2, locale: 'fa-IR' }),
    ).toBe('صفر صدم')
  })

  it('uses the British conjunction in the fractional numerator', () => {
    expect(spellNumber('0.125', { decimalStyle, locale: 'en-GB' })).toBe(
      'one hundred and twenty-five thousandths',
    )
  })

  it('uses an exact word ratio for an unnamed decimal position', () => {
    const input = `0.${'0'.repeat(12)}5`
    expect(spellNumber(input, { decimalStyle })).toBe(
      'five over ten to the power of thirteen',
    )
    expect(spellNumber(input, { decimalStyle, locale: 'fa-IR' })).toBe(
      'پنج بر ده به توان سیزده',
    )
    expect(spellNumber(`1${input.slice(1)}`, { decimalStyle })).toBe(
      'one and five over ten to the power of thirteen',
    )
  })
})

describe('natural fraction spelling', () => {
  const decimalStyle = 'natural'

  it.each([
    ['1/2', 'one half', 'نیم'],
    ['1/3', 'one third', 'یک سوم'],
    ['2/3', 'two thirds', 'دو سوم'],
    ['1/4', 'one quarter', 'یک چهارم'],
    ['3/4', 'three quarters', 'سه چهارم'],
    ['1/5', 'one fifth', 'یک پنجم'],
    ['2/5', 'two fifths', 'دو پنجم'],
    ['1/6', 'one sixth', 'یک ششم'],
    ['2/7', 'two sevenths', 'دو هفتم'],
    ['1/8', 'one eighth', 'یک هشتم'],
    ['2/9', 'two ninths', 'دو نهم'],
    ['3/10', 'three tenths', 'سه دهم'],
    ['7/11', 'seven over eleven', 'هفت بر یازده'],
    ['18/11', 'eighteen over eleven', 'هجده بر یازده'],
    ['-7/11', 'negative seven over eleven', 'منفی هفت بر یازده'],
    ['-1/8', 'negative one eighth', 'منفی یک هشتم'],
    ['1.5', 'one and a half', 'یک و نیم'],
    ['2.5', 'two and a half', 'دو و نیم'],
    ['1.25', 'one and a quarter', 'یک و یک چهارم'],
    ['2.75', 'two and three quarters', 'دو و سه چهارم'],
    ['3/2', 'one and a half', 'یک و نیم'],
    ['7/3', 'two and a third', 'دو و یک سوم'],
    ['-3/2', 'negative one and a half', 'منفی یک و نیم'],
    ['-7/3', 'negative two and a third', 'منفی دو و یک سوم'],
    ['6/8', 'three quarters', 'سه چهارم'],
    ['-6/-8', 'three quarters', 'سه چهارم'],
    ['6/3', 'two', 'دو'],
    ['0/16', 'zero', 'صفر'],
  ])('uses natural words for %s', (input, english, persian) => {
    expect(spellNumber(input, { decimalStyle })).toBe(english)
    expect(spellNumber(input, { decimalStyle, locale: 'fa-IR' })).toBe(persian)
  })

  it('keeps exact values close to a half as ratios', () => {
    const result = spellNumberDetailed('0.49999999999999999999', {
      decimalStyle,
    })
    expect(result.text).toContain(' over one hundred quintillion')
    expect(result.text).not.toContain('half')
    expect(result).not.toHaveProperty('displayedDecimal')
    expect(result.value).toEqual({
      numerator: '49999999999999999999',
      denominator: '100000000000000000000',
    })
  })

  it('applies explicit rounding before choosing fraction words', () => {
    expect(spellNumber('1.5', { decimalStyle, decimalPlaces: 2 })).toBe(
      'one and a half',
    )
    expect(() =>
      spellNumber('1/3', { decimalStyle, decimalPlaces: 2 }),
    ).toThrow(expect.objectContaining({ code: 'ROUNDING_REQUIRED' }))
    expect(
      spellNumber('0.4999', {
        decimalStyle,
        decimalPlaces: 2,
        roundingMode: 'half-even',
      }),
    ).toBe('one half')
  })

  it('spells an exact large ratio and groups its signed operands', () => {
    // Three times the numerator magnitude minus two times the denominator is one.
    const numerator = `-2${'0'.repeat(65)}5`
    const denominator = `3${'0'.repeat(65)}7`
    const result = spellNumberDetailed(
      { numerator, denominator },
      { decimalStyle, largeNumberPolicy: 'power-sum' },
    )
    expect(result.text).toBe(
      'negative ((two times ten to the power of sixty-six plus five) over (three times ten to the power of sixty-six plus seven))',
    )
    expect(result.value).toEqual({ numerator, denominator })
    expect(result).not.toHaveProperty('powerSum')
  })
})

describe('power-sum spelling', () => {
  it('renders the first unnamed scale only when requested', () => {
    const value = 10n ** 66n
    expect(() => spellNumber(value)).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_SPELLING_RANGE' }),
    )
    expect(spellNumber(value, { largeNumberPolicy: 'power-sum' })).toBe(
      'one times ten to the power of sixty-six',
    )
    expect(
      spellNumber(2n * value + 5n, {
        largeNumberPolicy: 'power-sum',
        locale: 'fa-IR',
      }),
    ).toBe('دو ضرب در ده به توان شصت و شش به‌علاوه پنج')
  })

  it('scopes a negative sign to the entire sum and returns immutable exact components', () => {
    const input = -(2n * 10n ** 66n + 5n)
    const result = spellNumberDetailed(input, {
      largeNumberPolicy: 'power-sum',
    })
    expect(result.text).toBe(
      'negative (two times ten to the power of sixty-six plus five)',
    )
    expect(
      spellNumber(input, { locale: 'fa-IR', largeNumberPolicy: 'power-sum' }),
    ).toBe('منفی (دو ضرب در ده به توان شصت و شش به‌علاوه پنج)')
    expect(result.powerSum).toEqual([
      { coefficient: '2', exponent: 66 },
      { coefficient: '5', exponent: 0 },
    ])
    expect(Object.isFrozen(result.powerSum)).toBe(true)
    expect(Object.isFrozen(result.powerSum?.[0])).toBe(true)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })

  it('keeps a decimal point outside a fallback integer exponent', () => {
    const input = `-2${'0'.repeat(66)}.5`
    const result = spellNumberDetailed(input, {
      largeNumberPolicy: 'power-sum',
    })
    expect(result.text).toBe(
      'negative ((two times ten to the power of sixty-six) point five)',
    )
    expect(result).not.toHaveProperty('powerSum')
  })

  it('accepts an exact value with more digits than an ordinary input coefficient', () => {
    const numerator = `2${'0'.repeat(1500)}5`
    const result = spellNumberDetailed(
      { numerator, denominator: '1' },
      { largeNumberPolicy: 'power-sum' },
    )
    expect(result.value.numerator).toBe(numerator)
    expect(result.powerSum).toEqual([
      { coefficient: '20', exponent: 1500 },
      { coefficient: '5', exponent: 0 },
    ])
  })

  it('stops generating digits before exceeding the output limit', () => {
    const longWord = 'x'.repeat(128)
    const locale: LocaleDefinition = {
      locale: 'es-x-verbose',
      direction: 'ltr',
      maximumIntegerDigits: 4,
      negativeSign: 'menos',
      decimalSeparator: 'punto',
      mixedConjunction: 'y',
      ratioSeparator: 'entre',
      multiplication: 'por',
      tenToPower: 'diez elevado a',
      addition: 'más',
      digitWords: Array.from({ length: 10 }, () => longWord),
      spellInteger: () => 'cero',
      spellFraction: () => undefined,
      selectPluralCategory: () => 'other',
    }
    const kit = createQuantityKit({ locale: 'es-x-verbose', locales: [locale] })
    expect(kit.spellNumber('0', { decimalPlaces: 507 }).length).toBeLessThan(
      SPELLING_LIMITS.outputLength,
    )
    expect(() => kit.spellNumber('0', { decimalPlaces: 508 })).toThrow(
      expect.objectContaining({ code: 'SPELLING_OUTPUT_LIMIT_EXCEEDED' }),
    )
  })
})
