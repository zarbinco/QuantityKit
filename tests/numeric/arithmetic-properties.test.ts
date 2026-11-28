import { expect, it } from 'vitest'
import {
  absExact,
  addExact,
  compareExact,
  divideExact,
  multiplyExact,
  negateExact,
  parseNumber,
  subtractExact,
  type ExactValue,
} from '../../src/index.js'

const seed = 0x6a746d31
const generatedCases = 256
const zero = { numerator: '0', denominator: '1' }
const one = { numerator: '1', denominator: '1' }

it(`satisfies exact arithmetic and comparison laws for ${generatedCases} seeded rational triples`, () => {
  const generate = createGenerator(seed)

  for (let index = 0; index < generatedCases; index++) {
    const a = generate()
    const b = generate()
    const c = generate()
    const aNumerator = BigInt(a.numerator)
    const aDenominator = BigInt(a.denominator)
    const bNumerator = BigInt(b.numerator)
    const bDenominator = BigInt(b.denominator)
    const commonDenominator = aDenominator * bDenominator
    const leftProduct = aNumerator * bDenominator
    const rightProduct = bNumerator * aDenominator
    const normalizedA = parseNumber(a)

    const sum = addExact(a, b)
    const difference = subtractExact(a, b)
    const product = multiplyExact(a, b)
    verifyRational(sum, leftProduct + rightProduct, commonDenominator)
    verifyRational(difference, leftProduct - rightProduct, commonDenominator)
    verifyRational(product, aNumerator * bNumerator, commonDenominator)
    verifyRational(negateExact(a), -aNumerator, aDenominator)
    verifyRational(
      absExact(a),
      aNumerator < 0n ? -aNumerator : aNumerator,
      aDenominator,
    )

    expect(sum).toEqual(addExact(b, a))
    expect(product).toEqual(multiplyExact(b, a))
    expect(addExact(sum, c)).toEqual(addExact(a, addExact(b, c)))
    expect(multiplyExact(product, c)).toEqual(
      multiplyExact(a, multiplyExact(b, c)),
    )
    expect(multiplyExact(a, addExact(b, c))).toEqual(
      addExact(product, multiplyExact(a, c)),
    )
    expect(subtractExact(a, a)).toEqual(zero)
    expect(addExact(a, 0)).toEqual(normalizedA)
    expect(multiplyExact(a, 1)).toEqual(normalizedA)
    expect(multiplyExact(a, 0)).toEqual(zero)
    expect(subtractExact(sum, b)).toEqual(normalizedA)

    if (bNumerator !== 0n) {
      verifyRational(divideExact(a, b), leftProduct, rightProduct)
      expect(divideExact(product, b)).toEqual(normalizedA)
    }
    if (aNumerator !== 0n) expect(divideExact(a, a)).toEqual(one)

    const comparison = compareExact(a, b)
    const reverse = compareExact(b, a)
    expect(comparison).toBe(compareCrossProducts(a, b))
    expect(comparison + reverse).toBe(0)
    expect(compareExact(a, a)).toBe(0)

    const ordered: [ExactValue, ExactValue, ExactValue] = [a, b, c]
    ordered.sort(compareCrossProducts)
    const [first, middle, last] = ordered
    expect(compareExact(first, middle)).toBeLessThanOrEqual(0)
    expect(compareExact(middle, last)).toBeLessThanOrEqual(0)
    expect(compareExact(first, last)).toBeLessThanOrEqual(0)
  }
})

function createGenerator(initialSeed: number): () => ExactValue {
  let state = initialSeed
  const sample = (range: number): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state % range
  }

  return () => ({
    numerator: String(sample(61) - 30),
    denominator: String(sample(41) + 1),
  })
}

function compareCrossProducts(left: ExactValue, right: ExactValue): -1 | 0 | 1 {
  const a = BigInt(left.numerator) * BigInt(right.denominator)
  const b = BigInt(right.numerator) * BigInt(left.denominator)
  return a < b ? -1 : a > b ? 1 : 0
}

function verifyRational(
  value: ExactValue,
  numerator: bigint,
  denominator: bigint,
): void {
  const actualNumerator = BigInt(value.numerator)
  const actualDenominator = BigInt(value.denominator)

  expect(actualNumerator * denominator).toBe(numerator * actualDenominator)
  expect(actualDenominator).toBeGreaterThan(0n)
  if (actualNumerator === 0n) expect(value).toEqual(zero)
  expect(binaryGcd(actualNumerator, actualDenominator)).toBe(1n)
  expect(value.numerator).toBe(actualNumerator.toString())
  expect(value.denominator).toBe(actualDenominator.toString())
  expect(Object.isFrozen(value)).toBe(true)
  expect(JSON.parse(JSON.stringify(value))).toEqual(value)
}

// Check reduction with binary GCD, independently of the runtime's remainder-based algorithm.
function binaryGcd(numerator: bigint, denominator: bigint): bigint {
  if (numerator === 0n) return denominator
  let a = numerator < 0n ? -numerator : numerator
  let b = denominator
  let commonTwos = 0n

  while (((a | b) & 1n) === 0n) {
    a >>= 1n
    b >>= 1n
    commonTwos++
  }
  while ((a & 1n) === 0n) a >>= 1n

  do {
    while ((b & 1n) === 0n) b >>= 1n
    if (a > b) [a, b] = [b, a]
    b -= a
  } while (b !== 0n)

  return a << commonTwos
}
