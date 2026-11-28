import { describe, expect, it } from 'vitest'
import {
  roundExact,
  spellNumber,
  spellNumberDetailed,
  toDecimalString,
  type RoundingMode,
} from '../../src/index.js'

const roundingModes = [
  'toward-zero',
  'away-from-zero',
  'floor',
  'ceil',
  'half-up',
  'half-down',
  'half-even',
] as const satisfies readonly RoundingMode[]

function generator(seed: number): () => number {
  let state = seed
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0
    return state
  }
}

describe('rounding before spelling', () => {
  it.each([
    ['toward-zero', 'negative two'],
    ['away-from-zero', 'negative three'],
    ['floor', 'negative three'],
    ['ceil', 'negative two'],
    ['half-up', 'negative three'],
    ['half-down', 'negative two'],
    ['half-even', 'negative two'],
  ] as const)(
    'spells a negative tie rounded by %s',
    (roundingMode, expected) => {
      expect(spellNumber('-2.5', { decimalPlaces: 0, roundingMode })).toBe(
        expected,
      )
    },
  )

  it.each([
    ['1.005', 'half-up', '1.01', 'one point zero one'],
    ['1.005', 'half-even', '1.00', 'one point zero zero'],
    ['2.675', 'half-up', '2.68', 'two point six eight'],
    ['1.015', 'half-even', '1.02', 'one point zero two'],
    ['9.999', 'half-up', '10.00', 'ten point zero zero'],
    ['-0.001', 'half-up', '0.00', 'zero point zero zero'],
  ] as const)(
    'spells %s using %s and keeps two decimal places',
    (input, roundingMode, displayedDecimal, text) => {
      const result = spellNumberDetailed(input, {
        decimalPlaces: 2,
        roundingMode,
      })
      expect(result).toMatchObject({ text, displayedDecimal, changed: true })
    },
  )

  it('returns immutable source and displayed values with the matching plain text', () => {
    const input = { numerator: '201', denominator: '200' }
    const options = { decimalPlaces: 2, roundingMode: 'half-up' } as const
    const result = spellNumberDetailed(input, options)
    expect(result).toEqual({
      text: 'one point zero one',
      locale: 'en-US',
      original: { numerator: '201', denominator: '200' },
      value: { numerator: '101', denominator: '100' },
      changed: true,
      displayedDecimal: '1.01',
    })
    expect(result.text).toBe(spellNumber(input, options))
    expect(input).toEqual({ numerator: '201', denominator: '200' })
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.original)).toBe(true)
    expect(Object.isFrozen(result.value)).toBe(true)
  })

  it('matches the numeric engine and fixed digit precision for 224 generated inputs', () => {
    const next = generator(0xfea19ced)
    const digitWords = [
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
    ]

    for (const roundingMode of roundingModes) {
      for (let index = 0; index < 32; index++) {
        const input = `${(next() % 25001) - 12500}/${(next() % 97) + 1}`
        const decimalPlaces = (next() % 6) + 1
        const expected = roundExact(input, {
          decimalPlaces,
          mode: roundingMode,
        })
        const result = spellNumberDetailed(input, {
          decimalPlaces,
          roundingMode,
        })
        const displayedDecimal = toDecimalString(expected.value, {
          decimalPlaces,
        })
        const fraction = displayedDecimal.split('.')[1] ?? ''
        const expectedWords = [...fraction]
          .map((digit) => digitWords[digit.charCodeAt(0) - 48])
          .join(' ')
        expect(result).toMatchObject({ ...expected, displayedDecimal })
        expect(fraction).toHaveLength(decimalPlaces)
        expect(result.text.endsWith(` point ${expectedWords}`)).toBe(true)
      }
    }
  })
})

describe('exact generated representations', () => {
  it('reconstructs 128 signed sparse inputs from their power-sum components', () => {
    const next = generator(0x7eb45ac9)

    for (let index = 0; index < 128; index++) {
      const powers = [66 + 3 * (next() % 20), 3 + 3 * (next() % 20), 0]
      const coefficients = powers.map(() => (next() % 999) + 1)
      const magnitude = powers.reduce(
        (total, exponent, position) =>
          total + BigInt(coefficients[position] ?? 0) * 10n ** BigInt(exponent),
        0n,
      )
      const input = index % 2 === 0 ? magnitude : -magnitude
      const result = spellNumberDetailed(input, {
        largeNumberPolicy: 'power-sum',
      })
      const rebuilt = result.powerSum?.reduce(
        (total, { coefficient, exponent }) =>
          total + BigInt(coefficient) * 10n ** BigInt(exponent),
        0n,
      )
      expect(rebuilt).toBe(magnitude)
      expect(result.powerSum).toHaveLength(3)
      expect(result.value).toEqual({
        numerator: input.toString(),
        denominator: '1',
      })
      expect(result.text).not.toMatch(/[0-9]/u)
      expect(result.text.startsWith('negative (')).toBe(input < 0n)
    }
  })

  it('normalizes 64 generated equivalent fractions to their independent word fixtures', () => {
    const next = generator(0xce15b639)
    const examples = [
      [1, 2, 'one half'],
      [2, 3, 'two thirds'],
      [3, 4, 'three quarters'],
      [2, 5, 'two fifths'],
      [2, 7, 'two sevenths'],
      [3, 8, 'three eighths'],
      [2, 9, 'two ninths'],
      [3, 10, 'three tenths'],
    ] as const

    for (const [numerator, denominator, expected] of examples) {
      for (let index = 0; index < 8; index++) {
        const factor = (next() % 999) + 2
        const sign = index % 2 === 0 ? 1 : -1
        const value = `${sign * numerator * factor}/${sign * denominator * factor}`
        expect(spellNumber(value, { decimalStyle: 'natural' })).toBe(expected)
      }
    }
  })
})
