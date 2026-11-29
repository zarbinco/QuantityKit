import { expect, it } from 'vitest'
import { createCatalogRegistry } from '../../src/catalog/index.js'
import { massCatalog } from '../../src/catalog/mass.js'
import { createQuantityFormatter } from '../../src/formatting/index.js'
import { createQuantityKit, type ExactValue } from '../../src/index.js'

it('preserves the represented amount across 96 seeded inputs and rendering policies', () => {
  const kit = createQuantityKit({
    registry: createCatalogRegistry({ catalogs: [massCatalog] }),
  })
  const formatter = createQuantityFormatter({ kit })
  const locales = ['en-US', 'en-GB', 'fa-IR'] as const
  const systems = ['latn', 'arab', 'arabext'] as const
  let seed = 0x4c79a256
  for (let index = 0; index < 96; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const numerator = BigInt((seed % 2_000_001) - 1_000_000)
    const input: ExactValue = Object.freeze({
      numerator: String(numerator),
      denominator: '100',
    })
    const locale = locales[index % locales.length]!
    const preserve = formatter.formatQuantityDetailed(input, 'g', {
      locale,
      numberingSystem: systems[(seed >>> 7) % systems.length]!,
    })
    expect(BigInt(preserve.displayed.numerator) * 100n).toBe(
      numerator * BigInt(preserve.displayed.denominator),
    )
    expect(preserve.conversion.from).toBe('mass.gram')
    expect(preserve.conversion.to).toBe('mass.gram')

    const target = formatter.formatQuantityDetailed(input, 'g', {
      mode: 'target',
      to: 'kg',
      locale,
      numberStyle: 'both',
    })
    expect(target.conversion).toEqual(kit.convert(input, 'g', 'kg'))
    expect(BigInt(target.displayed.numerator) * 100_000n).toBe(
      numerator * BigInt(target.displayed.denominator),
    )
    expect(target.text).toBe(`${target.numericText} (${target.writtenText})`)
    expect(JSON.parse(JSON.stringify(target))).toEqual(target)
    expect(input).toEqual({ numerator: String(numerator), denominator: '100' })
  }
})
