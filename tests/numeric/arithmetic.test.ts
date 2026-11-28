import { describe, expect, it } from 'vitest'
import {
  absExact,
  addExact,
  compareExact,
  divideExact,
  multiplyExact,
  negateExact,
  subtractExact,
} from '../../src/index.js'
import { NUMERIC_LIMITS } from '../../src/numeric/limits.js'

describe('exact arithmetic', () => {
  it('adds decimal values without binary floating-point error', () => {
    expect(addExact('0.1', '0.2')).toEqual({
      numerator: '3',
      denominator: '10',
    })
    expect(addExact('000.00000000100', '-0.00000000075')).toEqual({
      numerator: '1',
      denominator: '4000000000',
    })
    expect(addExact('1/3', '1/6')).toEqual({ numerator: '1', denominator: '2' })
    expect(addExact(addExact('1/3', '1/3'), '1/3')).toEqual({
      numerator: '1',
      denominator: '1',
    })
  })

  it('subtracts exact decimals and fractions without changing the input objects', () => {
    const right = Object.freeze({ numerator: '2', denominator: '10' })

    expect(subtractExact('0.3', right)).toEqual({
      numerator: '1',
      denominator: '10',
    })
    expect(subtractExact('2/3', '1/3')).toEqual({
      numerator: '1',
      denominator: '3',
    })
    expect(subtractExact('1/2', '2/3')).toEqual({
      numerator: '-1',
      denominator: '6',
    })
    expect(right).toEqual({ numerator: '2', denominator: '10' })
  })

  it('multiplies exact decimals and cancels rational factors', () => {
    expect(multiplyExact('0.1', '0.2')).toEqual({
      numerator: '1',
      denominator: '50',
    })
    expect(multiplyExact('1/3', 3n)).toEqual({
      numerator: '1',
      denominator: '1',
    })
    expect(multiplyExact('-1/2', -2)).toEqual({
      numerator: '1',
      denominator: '1',
    })
    expect(multiplyExact('0', '2/3')).toEqual({
      numerator: '0',
      denominator: '1',
    })
  })

  it('divides to exact fractions and normalizes the resulting sign', () => {
    expect(divideExact(1, 3)).toEqual({ numerator: '1', denominator: '3' })
    expect(divideExact('1.25', '0.5')).toEqual({
      numerator: '5',
      denominator: '2',
    })
    expect(divideExact('1/3', '-2/9')).toEqual({
      numerator: '-3',
      denominator: '2',
    })
    expect(divideExact(0, '-2/9')).toEqual({ numerator: '0', denominator: '1' })
  })

  it('rejects a zero divisor in every supported representation', () => {
    for (const zero of [
      0,
      -0,
      0n,
      '-0.00',
      '0/-25',
      { numerator: '-0', denominator: '3' },
    ]) {
      expect(() => divideExact(1, zero)).toThrow(
        expect.objectContaining({ code: 'DIVISION_BY_ZERO' }),
      )
    }
  })

  it('compares equivalent, negative, and very large values exactly', () => {
    const large = BigInt('9'.repeat(100))

    expect(compareExact('1/3', '2/6')).toBe(0)
    expect(compareExact('-1/3', '-2/5')).toBe(1)
    expect(compareExact('0', '-0')).toBe(0)
    expect(compareExact('9007199254740993', 9007199254740992n)).toBe(1)
    expect(compareExact(large, large - 1n)).toBe(1)
    expect(compareExact(large - 1n, large.toString())).toBe(-1)
  })

  it('negates and takes absolute values without producing negative zero', () => {
    expect(negateExact('2/3')).toEqual({ numerator: '-2', denominator: '3' })
    expect(negateExact('-2/3')).toEqual({ numerator: '2', denominator: '3' })
    expect(negateExact(0)).toEqual({ numerator: '0', denominator: '1' })
    expect(absExact('-2/3')).toEqual({ numerator: '2', denominator: '3' })
    expect(absExact('2/3')).toEqual({ numerator: '2', denominator: '3' })
    expect(absExact('-0')).toEqual({ numerator: '0', denominator: '1' })
  })

  it('uses the canonical input contract for arithmetic operands', () => {
    expect(() => addExact('0.3', 0.2)).toThrow(
      expect.objectContaining({ code: 'FRACTIONAL_NUMBER_NOT_SUPPORTED' }),
    )
    expect(() => compareExact(Number.MAX_SAFE_INTEGER + 1, '1')).toThrow(
      expect.objectContaining({ code: 'UNSAFE_INTEGER' }),
    )
  })

  it('cross-cancels values near the component limit before multiplication or division', () => {
    const largest = 10n ** BigInt(NUMERIC_LIMITS.componentDigits) - 1n
    const a = {
      numerator: largest.toString(),
      denominator: (largest - 1n).toString(),
    }
    const reciprocal = { numerator: a.denominator, denominator: a.numerator }

    expect(multiplyExact(a, reciprocal)).toEqual({
      numerator: '1',
      denominator: '1',
    })
    expect(divideExact(a, a)).toEqual({ numerator: '1', denominator: '1' })
    expect(
      addExact(a, { numerator: '-1', denominator: a.denominator }),
    ).toEqual({
      numerator: '1',
      denominator: '1',
    })
  })

  it('rejects normalized results exceeding either component limit', () => {
    const maximum = 10n ** BigInt(NUMERIC_LIMITS.componentDigits) - 1n
    const factor = 10n ** BigInt(NUMERIC_LIMITS.decimalDigits)
    const limit = expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' })

    expect(addExact(maximum - 1n, 1n)).toEqual({
      numerator: maximum.toString(),
      denominator: '1',
    })
    expect(() => addExact(maximum, 1n)).toThrow(limit)
    expect(() => multiplyExact(factor, factor)).toThrow(limit)
    expect(() =>
      divideExact({ numerator: '1', denominator: factor.toString() }, factor),
    ).toThrow(limit)
  })

  it('limits large cross sums while comparison remains valid at the same scale', () => {
    const largest = 10n ** BigInt(NUMERIC_LIMITS.componentDigits) - 1n
    const a = {
      numerator: largest.toString(),
      denominator: (largest - 1n).toString(),
    }
    const b = {
      numerator: (largest - 1n).toString(),
      denominator: (largest - 2n).toString(),
    }
    const limit = expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' })

    expect(compareExact(a, b)).toBe(-1)
    expect(() => addExact(a, b)).toThrow(limit)
    expect(() => subtractExact(a, negateExact(b))).toThrow(limit)
  })
})
