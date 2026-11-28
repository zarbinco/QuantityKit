import { describe, expect, it } from 'vitest'
import {
  compareExact,
  parseNumber,
  QuantityKitNumericError,
  type ExactValue,
} from '../../src/index.js'
import { NUMERIC_LIMITS } from '../../src/numeric/limits.js'
import { normalizeRational } from '../../src/numeric/rational.js'

describe('rational values', () => {
  it('reduces fractions and moves any denominator sign to the numerator', () => {
    expect(parseNumber('2/4')).toEqual({ numerator: '1', denominator: '2' })
    expect(parseNumber('-2/-4')).toEqual({ numerator: '1', denominator: '2' })
    expect(parseNumber('+2/-4')).toEqual({ numerator: '-1', denominator: '2' })
    expect(parseNumber('-0/-100')).toEqual({ numerator: '0', denominator: '1' })
    expect(parseNumber({ numerator: '-02', denominator: '+004' })).toEqual({
      numerator: '-1',
      denominator: '2',
    })
  })

  it('rejects zero denominators even when the numerator is zero', () => {
    expect(() => parseNumber('1/0')).toThrow(QuantityKitNumericError)
    for (const value of [
      '1/0',
      '0/-0',
      { numerator: '0', denominator: '+00' },
    ]) {
      expect(() => parseNumber(value)).toThrow(
        expect.objectContaining({ code: 'DIVISION_BY_ZERO' }),
      )
    }
  })

  it('round-trips through JSON without loss and freezes serialized values', () => {
    const source = { numerator: '18014398509481986', denominator: '6' }
    const parsed = parseNumber(source)
    const restored = JSON.parse(JSON.stringify(parsed)) as ExactValue

    expect(parsed).toEqual({ numerator: '3002399751580331', denominator: '1' })
    expect(Object.isFrozen(parsed)).toBe(true)
    expect(Reflect.set(parsed, 'numerator', '0')).toBe(false)
    expect(parseNumber(restored)).toEqual(parsed)
    expect(compareExact(restored, source)).toBe(0)
  })

  it('accepts own string data from null-prototype objects and ignores other properties', () => {
    const source = Object.assign(Object.create(null) as object, {
      numerator: '180',
      denominator: '-12',
    })
    Object.defineProperty(source, 'label', {
      get: () => {
        throw new Error('Validation should ignore unrelated properties.')
      },
    })

    expect(parseNumber(source)).toEqual({ numerator: '-15', denominator: '1' })
  })

  it('rejects purported rational objects with inherited properties or accessors', () => {
    const inherited = Object.create({
      numerator: '2',
      denominator: '4',
    }) as ExactValue
    const accessor = {
      get numerator(): string {
        throw new Error('Validation should never invoke property getters.')
      },
      denominator: '2',
    }
    class Measurement {
      numerator = '1'
      denominator = '2'
    }

    for (const value of [inherited, accessor, new Measurement()]) {
      expect(() => parseNumber(value)).toThrow(
        expect.objectContaining({ code: 'INVALID_RATIONAL' }),
      )
    }
  })

  it('validates both integer-string properties of deserialized input', () => {
    const values = [
      { numerator: '1' },
      { denominator: '2' },
      { numerator: 1, denominator: '2' },
      { numerator: '1', denominator: 2n },
      { numerator: '1.2', denominator: '2' },
      { numerator: '1', denominator: '2\n' },
      { numerator: '۱', denominator: '2' },
      { numerator: '1', denominator: '+-2' },
    ]

    for (const value of values) {
      expect(() => parseNumber(value as ExactValue)).toThrow(
        expect.objectContaining({ code: 'INVALID_RATIONAL' }),
      )
    }
  })

  it('counts component digits before conversion, excluding only an optional sign', () => {
    const maximumZeros = '0'.repeat(NUMERIC_LIMITS.componentDigits)
    const excessiveZeros = `${maximumZeros}0`
    const overLimit = expect.objectContaining({
      code: 'NUMERIC_LIMIT_EXCEEDED',
    })

    expect(
      parseNumber({ numerator: `-${maximumZeros}`, denominator: '1' }),
    ).toEqual({
      numerator: '0',
      denominator: '1',
    })
    expect(() =>
      parseNumber({ numerator: `+${excessiveZeros}`, denominator: '1' }),
    ).toThrow(overLimit)
    expect(() =>
      parseNumber({ numerator: '1', denominator: `${maximumZeros}1` }),
    ).toThrow(overLimit)
    expect(() => parseNumber(`1/${maximumZeros}1`)).toThrow(overLimit)
  })

  it('checks transient magnitudes before reduction makes the result small', () => {
    const limit = 10n ** BigInt(NUMERIC_LIMITS.intermediateDigits)
    const overLimit = expect.objectContaining({
      code: 'NUMERIC_LIMIT_EXCEEDED',
    })

    expect(normalizeRational(limit - 1n, limit - 1n)).toEqual({
      numerator: 1n,
      denominator: 1n,
    })
    expect(() => normalizeRational(limit, limit)).toThrow(overLimit)
    expect(() => normalizeRational(0n, -limit)).toThrow(overLimit)
  })
})
