import { describe, expect, it } from 'vitest'
import { createStandardRegistry } from '../../src/catalog/all.js'
import { createQuantityKit } from '../../src/index.js'
import {
  FORMATTING_LIMITS,
  createQuantityFormatter,
  type QuantityFormatOptions,
} from '../../src/formatting/index.js'

const registry = createStandardRegistry()

describe('formatter option configuration', () => {
  it('switches per-call style and mode without carrying over inactive defaults', () => {
    const formatter = createQuantityFormatter({
      registry,
      defaults: {
        mode: 'target',
        to: 'kg',
        numberStyle: 'words',
        decimalStyle: 'natural',
      },
    })
    expect(formatter.formatQuantity('1500', 'g')).toBe(
      'one and a half kilograms',
    )
    expect(
      formatter.formatQuantity('1500', 'g', {
        mode: 'preserve',
        numberStyle: 'digits',
      }),
    ).toBe('1,500 grams')
    expect(() =>
      formatter.formatQuantity('1500', 'g', { mode: 'preserve', to: 'kg' }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_FORMAT_COMBINATION' }),
    )
  })

  it('allows a per-call chain to replace an inherited named preference', () => {
    const formatter = createQuantityFormatter({
      registry,
      defaults: { mode: 'auto', preference: 'mass' },
    })
    expect(formatter.formatQuantity('1500', 'g', { units: ['g'] })).toBe(
      '1,500 grams',
    )
    expect(() =>
      formatter.formatQuantity('1500', 'g', {
        units: ['g'],
        preference: 'mass',
      }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_FORMAT_COMBINATION' }),
    )
  })

  it('snapshots formatting defaults, preference arrays and standard-code descriptors', () => {
    const code = { scheme: 'ucum' as const, code: 'kg' }
    const units = [code]
    const defaults = { mode: 'auto' as const, preference: 'only-kilograms' }
    const formatter = createQuantityFormatter({
      registry,
      defaults,
      preferences: { 'only-kilograms': units },
    })
    units.length = 0
    code.code = 'g'
    defaults.preference = 'missing'
    expect(formatter.formatQuantity('1500', 'g')).toBe('1.5 kilograms')
  })

  it('rejects forged kits even when they carry existing spelling operations', () => {
    const genuine = createQuantityKit({ registry })
    const kit = { ...genuine }
    expect(() => createQuantityFormatter({ kit })).toThrow(
      expect.objectContaining({ code: 'INVALID_FORMAT_OPTIONS' }),
    )
  })

  it.each([
    [{ mode: null }, 'INVALID_FORMAT_MODE'],
    [{ numberStyle: 'spoken' }, 'INVALID_NUMBER_STYLE'],
    [{ mode: 'target' }, 'TARGET_UNIT_REQUIRED'],
    [
      { mode: 'auto', units: Array(FORMATTING_LIMITS.units + 1).fill('g') },
      'FORMATTING_LIMIT_EXCEEDED',
    ],
    [{ roundingMode: 'half-up' }, 'INVALID_PRECISION'],
    [{ mode: 'auto', threshold: '0' }, 'INVALID_FORMAT_OPTIONS'],
    [
      { mode: 'mixed', numberStyle: 'compact' },
      'UNSUPPORTED_FORMAT_COMBINATION',
    ],
  ])(
    'throws invalid options even for empty interactive input',
    (options, code) => {
      const formatter = createQuantityFormatter({ registry })
      expect(() =>
        formatter.inspectQuantity('', 'g', options as QuantityFormatOptions),
      ).toThrow(expect.objectContaining({ code }))
    },
  )

  it('uses checked array descriptors rather than executing a chain length getter', () => {
    const formatter = createQuantityFormatter({ registry })
    const units = new Proxy(['kg', 'g'], {
      get(target, key, receiver) {
        if (key === 'length') throw new Error('Unexpected property read.')
        return Reflect.get(target, key, receiver)
      },
    })
    expect(
      formatter.formatQuantity('1500', 'g', { mode: 'mixed', units }),
    ).toBe('1 kilogram and 500 grams')
  })
})
