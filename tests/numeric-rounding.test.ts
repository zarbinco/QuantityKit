import { describe, expect, it } from 'vitest'
import {
  NUMERIC_LIMITS,
  QuantityKitNumericError,
  roundExact,
  toDecimalString,
  type RoundingOptions,
} from '../src/index.js'

const midpointInputs = [
  '2.4999',
  '2.5',
  '2.5001',
  '-2.4999',
  '-2.5',
  '-2.5001',
  '0',
]
const justBelowCarry = `${'9'.repeat(21)}.99`
const carried = `1${'0'.repeat(21)}.00`

const roundingExamples = [
  {
    mode: 'toward-zero',
    integers: ['2', '2', '2', '-2', '-2', '-2', '0'],
    fractions: ['0.3333', '-0.3333'],
    large: justBelowCarry,
  },
  {
    mode: 'away-from-zero',
    integers: ['3', '3', '3', '-3', '-3', '-3', '0'],
    fractions: ['0.3334', '-0.3334'],
    large: carried,
  },
  {
    mode: 'floor',
    integers: ['2', '2', '2', '-3', '-3', '-3', '0'],
    fractions: ['0.3333', '-0.3334'],
    large: justBelowCarry,
  },
  {
    mode: 'ceil',
    integers: ['3', '3', '3', '-2', '-2', '-2', '0'],
    fractions: ['0.3334', '-0.3333'],
    large: carried,
  },
  {
    mode: 'half-up',
    integers: ['2', '3', '3', '-2', '-3', '-3', '0'],
    fractions: ['0.3333', '-0.3333'],
    large: carried,
  },
  {
    mode: 'half-down',
    integers: ['2', '2', '3', '-2', '-2', '-3', '0'],
    fractions: ['0.3333', '-0.3333'],
    large: justBelowCarry,
  },
  {
    mode: 'half-even',
    integers: ['2', '2', '3', '-2', '-2', '-3', '0'],
    fractions: ['0.3333', '-0.3333'],
    large: carried,
  },
] as const

describe.each(roundingExamples)(
  '$mode rounding',
  ({ mode, integers, fractions, large }) => {
    it('rounds signed zero-place inputs below, at, and above the midpoint', () => {
      const options = { decimalPlaces: 0, mode }
      const values = midpointInputs.map(
        (input) => roundExact(input, options).value,
      )
      expect(values).toEqual(
        integers.map((numerator) => ({ numerator, denominator: '1' })),
      )
    })

    it('rounds signed repeating fractions to four decimal places', () => {
      const options = { decimalPlaces: 4, mode }
      const values = ['1/3', '-1/3'].map(
        (input) => roundExact(input, options).value,
      )
      expect(
        values.map((value) => toDecimalString(value, { decimalPlaces: 4 })),
      ).toEqual(fractions)
    })

    it('rounds a large exact decimal without losing integer digits', () => {
      const input = `${'9'.repeat(21)}.995`
      const result = roundExact(input, { decimalPlaces: 2, mode })
      expect(toDecimalString(result.value, { decimalPlaces: 2 })).toBe(large)
    })
  },
)

describe('roundExact', () => {
  it.each([
    ['1.005', 2, 'half-up', '1.01'],
    ['2.675', 2, 'half-up', '2.68'],
    ['1.005', 2, 'half-even', '1.00'],
    ['1.015', 2, 'half-even', '1.02'],
    ['3.5', 0, 'half-even', '4'],
    ['-3.5', 0, 'half-even', '-4'],
    ['-1.21', 1, 'floor', '-1.3'],
    ['-1.21', 1, 'ceil', '-1.2'],
    ['1.9996', 3, 'half-up', '2.000'],
    ['9.999', 2, 'half-up', '10.00'],
    ['-0.004', 2, 'half-up', '0.00'],
  ] as const)(
    'rounds %s to %i places in %s mode',
    (input, decimalPlaces, mode, expected) => {
      const result = roundExact(input, { decimalPlaces, mode })
      expect(result.changed).toBe(true)
      expect(toDecimalString(result.value, { decimalPlaces })).toBe(expected)
    },
  )

  it('returns immutable original and rounded values without changing the input', () => {
    const input = { numerator: '402', denominator: '400' }
    const result = roundExact(input, { decimalPlaces: 2, mode: 'half-up' })
    expect(result).toEqual({
      original: { numerator: '201', denominator: '200' },
      value: { numerator: '101', denominator: '100' },
      changed: true,
    })
    expect(input).toEqual({ numerator: '402', denominator: '400' })
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.original)).toBe(true)
    expect(Object.isFrozen(result.value)).toBe(true)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })

  it('reports an unchanged value when extra decimal places only add zeroes', () => {
    const result = roundExact('1.50', {
      decimalPlaces: 4,
      mode: 'away-from-zero',
    })
    const exact = { numerator: '3', denominator: '2' }
    expect(result).toEqual({ original: exact, value: exact, changed: false })
  })

  it.each([-1, 1.25, Infinity, Number.MAX_SAFE_INTEGER + 1, '2', undefined])(
    'rejects invalid precision %s',
    (decimalPlaces) => {
      expect(() =>
        roundExact('1', {
          decimalPlaces,
          mode: 'half-even',
        } as RoundingOptions),
      ).toThrow(expect.objectContaining({ code: 'INVALID_PRECISION' }))
    },
  )

  it.each(['nearest', undefined, null, 1])(
    'rejects unsupported rounding mode %s',
    (mode) => {
      expect(() =>
        roundExact('1', { decimalPlaces: 0, mode } as RoundingOptions),
      ).toThrow(expect.objectContaining({ code: 'INVALID_ROUNDING_MODE' }))
    },
  )

  it('rejects invalid options without evaluating their accessors', () => {
    const getter = {
      decimalPlaces: 0,
      get mode(): never {
        throw new Error('The option getter must stay unevaluated.')
      },
    }
    for (const options of [null, [], getter]) {
      const call = () => roundExact('1', options as RoundingOptions)
      expect(call).toThrow(QuantityKitNumericError)
      expect(call).toThrow(
        expect.objectContaining({ code: 'INVALID_NUMERIC_OPTIONS' }),
      )
    }
  })

  it('applies the precision limit before building the scale', () => {
    const { decimalPlaces } = NUMERIC_LIMITS
    const result = roundExact('1/3', { decimalPlaces, mode: 'half-up' })
    expect(toDecimalString(result.value)).toBe(`0.${'3'.repeat(decimalPlaces)}`)
    expect(() =>
      roundExact('1/3', { decimalPlaces: decimalPlaces + 1, mode: 'half-up' }),
    ).toThrow(expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' }))
  })

  it('applies the component limit to the normalized rounded result', () => {
    const numerator = `${'9'.repeat(NUMERIC_LIMITS.componentDigits - 1)}8`
    const options = {
      decimalPlaces: NUMERIC_LIMITS.decimalPlaces,
      mode: 'toward-zero',
    } as const
    expect(() => roundExact({ numerator, denominator: '3' }, options)).toThrow(
      expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' }),
    )
  })

  it('is idempotent for 224 generated rational values across all rounding modes', () => {
    let state = 0x97e43bc1
    const next = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0)

    for (const { mode } of roundingExamples) {
      for (let index = 0; index < 32; index += 1) {
        const numerator = `${(next() % 20001) - 10000}`
        const denominator = `${(next() % 199) + 1}`
        const options = { decimalPlaces: next() % 8, mode }
        const first = roundExact({ numerator, denominator }, options)
        expect(roundExact(first.value, options)).toEqual({
          original: first.value,
          value: first.value,
          changed: false,
        })
      }
    }
  })

  it('matches an independent decimal lattice oracle for 1008 rounding cases', () => {
    const lowerBounds = [
      -9007199254740993n,
      -4n,
      -3n,
      -1n,
      0n,
      2n,
      3n,
      9007199254740993n,
    ]
    const offsets = [0n, 1n, 49n, 50n, 51n, 99n]
    for (const decimalPlaces of [0, 2, 6]) {
      const scale = 10n ** BigInt(decimalPlaces)
      const denominator = 100n * scale
      for (const lower of lowerBounds) {
        for (const offset of offsets) {
          // Place the exact input between two independently selected adjacent decimal points.
          const numerator = lower * 100n + offset
          const upper = offset === 0n ? lower : lower + 1n
          const towardZero = lower < 0n ? upper : lower
          const awayFromZero = lower < 0n ? lower : upper
          const distanceFromUpper = upper * 100n - numerator
          const nearest =
            offset < distanceFromUpper
              ? lower
              : offset > distanceFromUpper
                ? upper
                : undefined
          const expectations = {
            'toward-zero': towardZero,
            'away-from-zero': awayFromZero,
            floor: lower,
            ceil: upper,
            'half-up': nearest ?? awayFromZero,
            'half-down': nearest ?? towardZero,
            'half-even': nearest ?? (lower % 2n === 0n ? lower : upper),
          }
          const input = {
            numerator: String(numerator),
            denominator: String(denominator),
          }
          for (const { mode } of roundingExamples) {
            const { value, changed } = roundExact(input, {
              decimalPlaces,
              mode,
            })
            expect(BigInt(value.numerator) * scale).toBe(
              expectations[mode] * BigInt(value.denominator),
            )
            expect(changed).toBe(offset !== 0n)
          }
        }
      }
    }
  })
})
