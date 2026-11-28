import { describe, expect, it } from 'vitest'
import { isCanonicalUnitId } from '../src/index.js'

describe('isCanonicalUnitId', () => {
  it('accepts lowercase namespaced identifiers with hyphens and digits', () => {
    expect(isCanonicalUnitId('mass.gram')).toBe(true)
    expect(isCanonicalUnitId('area.square-meter')).toBe(true)
    expect(isCanonicalUnitId('custom-units2.box-12')).toBe(true)
  })

  it('rejects values outside the canonical identifier grammar', () => {
    const invalidIds = [
      undefined,
      25,
      {},
      'kg',
      'Mass.kilogram',
      'mass.kilogram\n',
      'mass. kilogram',
      'mass.kilo_gram',
      'mass.kilo--gram',
      'mass.kilogram-',
      'mass.2kilogram',
      'mass.گرم',
      'custom.mass.gram',
    ]

    for (const id of invalidIds) {
      expect(isCanonicalUnitId(id)).toBe(false)
    }
  })
})
