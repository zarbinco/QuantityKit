import { describe, expect, it } from 'vitest'
import {
  NUMERIC_LIMITS,
  toDecimalString,
  type DecimalStringOptions,
} from '../src/index.js'

describe('toDecimalString', () => {
  it.each([
    ['1/2', '0.5'],
    ['1/4', '0.25'],
    ['5/4', '1.25'],
    ['1/8', '0.125'],
    ['-1/8', '-0.125'],
    ['1/125', '0.008'],
    ['1/40', '0.025'],
    ['1000/1', '1000'],
    ['1e-12', '0.000000000001'],
    ['-00010.20000300', '-10.200003'],
    ['-0.000', '0'],
  ])('writes %s exactly in canonical decimal form', (input, expected) => {
    expect(toDecimalString(input)).toBe(expected)
  })

  it.each([
    ['1.2', 3, '1.200'],
    ['-1.2', 3, '-1.200'],
    ['0', 2, '0.00'],
    ['1/8', 3, '0.125'],
    ['2', 0, '2'],
  ] as const)(
    'writes %s at exactly %i places without rounding',
    (input, decimalPlaces, expected) => {
      expect(toDecimalString(input, { decimalPlaces })).toBe(expected)
    },
  )

  it('requires explicit precision and a rounding mode to render a repeating fraction', () => {
    expect(() => toDecimalString('1/3')).toThrow(
      expect.objectContaining({ code: 'NON_TERMINATING_DECIMAL' }),
    )
    expect(() => toDecimalString('1/3', { decimalPlaces: 4 })).toThrow(
      expect.objectContaining({ code: 'ROUNDING_REQUIRED' }),
    )
    expect(
      toDecimalString('1/3', { decimalPlaces: 4, mode: 'half-even' }),
    ).toBe('0.3333')
  })

  it('requires a rounding mode when a terminating value has excess precision', () => {
    expect(() => toDecimalString('1/8', { decimalPlaces: 2 })).toThrow(
      expect.objectContaining({ code: 'ROUNDING_REQUIRED' }),
    )
    expect(toDecimalString('1/8', { decimalPlaces: 2, mode: 'half-up' })).toBe(
      '0.13',
    )
    expect(
      toDecimalString('-0.004', { decimalPlaces: 2, mode: 'half-up' }),
    ).toBe('0.00')
  })

  it('rejects a rounding mode without decimal places or an unsupported mode', () => {
    expect(() => toDecimalString('1', { mode: 'half-up' })).toThrow(
      expect.objectContaining({ code: 'INVALID_PRECISION' }),
    )
    expect(() =>
      toDecimalString('1', {
        decimalPlaces: 2,
        mode: 'nearest',
      } as unknown as DecimalStringOptions),
    ).toThrow(expect.objectContaining({ code: 'INVALID_ROUNDING_MODE' }))
  })

  it('enforces the requested precision limit before padding', () => {
    const { decimalPlaces } = NUMERIC_LIMITS
    expect(toDecimalString('0', { decimalPlaces })).toBe(
      `0.${'0'.repeat(decimalPlaces)}`,
    )
    expect(() =>
      toDecimalString('0', { decimalPlaces: decimalPlaces + 1 }),
    ).toThrow(expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' }))
  })

  it('serializes long exact expansions up to the output limit', () => {
    const places = NUMERIC_LIMITS.outputLength - 2
    const denominator = (2n ** BigInt(places)).toString()
    const fractionalDigits = (5n ** BigInt(places))
      .toString()
      .padStart(places, '0')
    expect(toDecimalString({ numerator: '1', denominator })).toBe(
      `0.${fractionalDigits}`,
    )
    expect(() => toDecimalString({ numerator: '-1', denominator })).toThrow(
      expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' }),
    )
  })
})
