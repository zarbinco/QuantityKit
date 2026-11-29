import { expect, it } from 'vitest'
import { convert, createQuantityKit, parseNumber } from '../../src/index.js'
import type { ExactValue } from '../../src/numeric/types.js'
import { createConversionFixture } from './fixtures.js'

const registry = createConversionFixture()

it('checks 160 seeded conversion tuples against independent rational expectations', () => {
  let seed = 0x9b571ec3
  function next(): number {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0
    return seed
  }

  const kit = createQuantityKit({
    registry,
    unitAliases: [[25, 'mass.kilogram']],
  })
  for (let index = 0; index < 160; index++) {
    const numerator = BigInt(next() % 2_000_001) - 1_000_000n
    const otherNumerator = BigInt(next() % 2_000_001) - 1_000_000n
    const denominator = BigInt(next() % 499) + 1n
    const scale = BigInt(next() % 31) - 15n
    const input = rational(numerator, denominator)
    const result = convert(input, 'mass.gram', 'mass.kilogram', { registry })
    const expected = normalized(numerator, denominator * 1000n)

    expect(result.value).toEqual(expected)
    expect(result.exactness).toBe('exact')
    expect(kit.convert(input, 'G01', 25)).toEqual(result)
    expect(
      convert(input, 'mass.gram', 'mass.gram', { registry }).value,
    ).toEqual(normalized(numerator, denominator))
    expect(
      convert(result.value, 'mass.kilogram', 'mass.gram', { registry }).value,
    ).toEqual(result.original)

    const milligrams = convert(input, 'mass.gram', 'mass.milligram', {
      registry,
    }).value
    expect(
      convert(milligrams, 'mass.milligram', 'mass.kilogram', { registry })
        .value,
    ).toEqual(expected)
    expect(
      convert(
        rational(numerator * scale, denominator),
        'mass.gram',
        'mass.kilogram',
        { registry },
      ).value,
    ).toEqual(normalized(numerator * scale, denominator * 1000n))
    const sum = convert(
      rational(numerator + otherNumerator, denominator),
      'mass.gram',
      'mass.kilogram',
      { registry },
    ).value
    expect(sum).toEqual(
      normalized(numerator + otherNumerator, denominator * 1000n),
    )

    const celsius = BigInt(next() % 751) - 240n
    const difference = BigInt(next() % 51) - 25n
    const fahrenheit = convert(
      celsius,
      'temperature.celsius',
      'temperature.fahrenheit',
      { registry },
    ).value
    const warmer = convert(
      celsius + difference,
      'temperature.celsius',
      'temperature.fahrenheit',
      { registry },
    ).value
    expect(fahrenheit).toEqual(normalized(celsius * 9n + 160n, 5n))
    expect(warmer).toEqual(normalized((celsius + difference) * 9n + 160n, 5n))
    expect(
      convert(
        difference,
        'temperature-difference.celsius',
        'temperature-difference.fahrenheit',
        { registry },
      ).value,
    ).toEqual(normalized(difference * 9n, 5n))

    const positive = BigInt(next() % 199) + 1n
    const efficiency = 'fuel.kilometer-per-liter'
    const consumption = 'fuel.liter-per-hundred-kilometers'
    const inversion = convert(
      rational(positive, denominator),
      efficiency,
      consumption,
      { registry },
    )
    expect(inversion.value).toEqual(normalized(100n * denominator, positive))
    expect(
      convert(inversion.value, consumption, efficiency, { registry }).value,
    ).toEqual(inversion.original)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  }
})

function rational(numerator: bigint, denominator: bigint): ExactValue {
  return {
    numerator: numerator.toString(),
    denominator: denominator.toString(),
  }
}

function normalized(numerator: bigint, denominator: bigint): ExactValue {
  return parseNumber(rational(numerator, denominator))
}
