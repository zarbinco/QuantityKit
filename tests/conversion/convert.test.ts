import { describe, expect, it } from 'vitest'
import {
  addExact,
  convert,
  createQuantityKit,
  multiplyExact,
  parseNumber,
  toDecimalString,
} from '../../src/index.js'
import type {
  ContextParameter,
  ContextValue,
  ConversionContext,
  ConversionOptions,
  ConversionRelationship,
  UnitReference,
} from '../../src/registry/types.js'
import { context, createConversionFixture } from './fixtures.js'

const registry = createConversionFixture()

describe('multiplicative conversion', () => {
  it.each([
    ['1500', 'mass.gram', 'mass.kilogram', '1.5'],
    ['1', 'mass.kilogram', 'mass.gram', '1000'],
    ['1', 'mass.tonne', 'mass.kilogram', '1000'],
    ['2500', 'mass.milligram', 'mass.gram', '2.5'],
    ['1', 'length.meter', 'length.centimeter', '100'],
    ['1', 'length.kilometer', 'length.meter', '1000'],
    ['1', 'length.inch', 'length.centimeter', '2.54'],
    ['1', 'length.foot', 'length.meter', '0.3048'],
    ['1', 'length.mile', 'length.meter', '1609.344'],
    ['1', 'volume.liter', 'volume.milliliter', '1000'],
    ['1', 'duration.hour', 'duration.second', '3600'],
    ['1', 'duration.minute', 'duration.second', '60'],
    ['1', 'information.byte', 'information.bit', '8'],
    ['1', 'information.kibibyte', 'information.byte', '1024'],
    ['1', 'information.kilobyte', 'information.byte', '1000'],
    ['0', 'mass.gram', 'mass.kilogram', '0'],
    ['-0', 'mass.gram', 'mass.kilogram', '0'],
    ['-1.5', 'mass.kilogram', 'mass.gram', '-1500'],
    ['1/3', 'mass.kilogram', 'mass.gram', '1000/3'],
    ['1.5e3', 'mass.gram', 'mass.kilogram', '1.5'],
    ['9007199254740993', 'mass.kilogram', 'mass.gram', '9007199254740993000'],
  ])('converts %s from %s to %s', (input, from, to, expected) => {
    expect(convert(input, from, to, { registry })).toMatchObject({
      original: parseNumber(input),
      value: parseNumber(expected),
      from,
      to,
      model: 'multiplicative',
      exactness: 'exact',
    })
  })

  it('accepts explicit localized input through registry and instance aliases', () => {
    const options = { inputLocale: 'fa-IR' } as const
    const kit = createQuantityKit({
      registry,
      unitAliases: [['G02', 'mass.gram']],
    })
    const result = kit.convert('۱٬۵۰۰', 'G02', 25, options)
    expect(result).toEqual(
      convert('۱٬۵۰۰', 'G01', 25, { registry, ...options }),
    )
    expect(result.value).toEqual({ numerator: '3', denominator: '2' })
    expect(() => convert('۱٬۵۰۰', 'G01', 25, { registry })).toThrow(
      expect.objectContaining({ code: 'INVALID_NUMERIC_INPUT' }),
    )
  })

  it('preserves exact values near the numeric component limit', () => {
    const input = { numerator: `1${'0'.repeat(2047)}`, denominator: '1' }
    const result = convert(input, 'mass.gram', 'mass.kilogram', { registry })
    expect(result.value).toEqual({
      numerator: `1${'0'.repeat(2044)}`,
      denominator: '1',
    })
    expect(() =>
      convert(input, 'mass.kilogram', 'mass.gram', { registry }),
    ).toThrow(expect.objectContaining({ code: 'NUMERIC_LIMIT_EXCEEDED' }))
    expect(() =>
      convert(Number.MAX_SAFE_INTEGER + 1, 'mass.gram', 'mass.kilogram', {
        registry,
      }),
    ).toThrow(expect.objectContaining({ code: 'UNSAFE_INTEGER' }))
  })

  it('returns a frozen normalized result with conservative provenance', () => {
    const result = convert('100/2', 'mass.measured-sample', 'mass.gram', {
      registry,
    })
    expect(result).toMatchObject({
      original: { numerator: '50', denominator: '1' },
      value: { numerator: '51', denominator: '1' },
      exactness: 'approximate',
      model: 'multiplicative',
    })
    expect(result.provenance[0]).toEqual({
      type: 'unit',
      id: 'mass.measured-sample',
      exactness: 'approximate',
      metadata: { source: 'Calibration fixture' },
    })
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.original)).toBe(true)
    expect(Object.isFrozen(result.value)).toBe(true)
    expect(Object.isFrozen(result.provenance)).toBe(true)
    expect(Object.isFrozen(result.provenance[0])).toBe(true)
    expect(Object.isFrozen(result.provenance[0]?.metadata)).toBe(true)
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })

  it('preserves exact identity for a unit with an approximate reference factor', () => {
    const id = 'mass.measured-sample'
    expect(convert('1/3', id, id, { registry })).toEqual({
      original: { numerator: '1', denominator: '3' },
      value: { numerator: '1', denominator: '3' },
      from: id,
      to: id,
      model: 'identity',
      exactness: 'exact',
      provenance: [],
    })
    expect(convert('1/3', 'mass.gram', id, { registry }).exactness).toBe(
      'approximate',
    )
  })

  it('validates option records and rejects a bridge for units in the same group', () => {
    const calls = [
      () =>
        convert(
          1,
          'mass.gram',
          'mass.kilogram',
          null as unknown as ConversionOptions,
        ),
      () =>
        convert(1, 'mass.gram', 'mass.kilogram', {
          registry,
          relationship: ' ',
        }),
      () =>
        convert(1, 'mass.gram', 'mass.kilogram', {
          registry,
          relationship: 'density',
        }),
    ]
    for (const call of calls) {
      expect(call).toThrow(
        expect.objectContaining({ code: 'INVALID_CONVERSION_OPTIONS' }),
      )
    }
  })

  it.each([
    ['mass.gram', 'length.meter', 'INCOMPATIBLE_DIMENSIONS'],
    ['area.square-meter', 'volume.liter', 'INCOMPATIBLE_DIMENSIONS'],
    [
      'temperature.celsius',
      'temperature-difference.celsius',
      'INCOMPATIBLE_QUANTITY_KINDS',
    ],
    ['energy.joule', 'torque.newton-meter', 'INCOMPATIBLE_QUANTITY_KINDS'],
    ['frequency.hertz', 'decay-rate.becquerel', 'INCOMPATIBLE_QUANTITY_KINDS'],
    ['count.piece', 'angle.radian', 'INCOMPATIBLE_QUANTITY_KINDS'],
    ['currency.us-dollar', 'currency.rial', 'INCOMPATIBLE_CONVERSION_GROUPS'],
    ['count.carton', 'count.sample-carton', 'INCOMPATIBLE_CONVERSION_GROUPS'],
    ['count.carton', 'count.score', 'INCOMPATIBLE_CONVERSION_GROUPS'],
  ])('requires a direct compatible route from %s to %s', (from, to, code) => {
    expect(() => convert(1, from, to, { registry })).toThrow(
      expect.objectContaining({ code }),
    )
  })
})

describe('affine temperature conversion', () => {
  it.each([
    ['0', 'celsius', 'kelvin', '273.15'],
    ['100', 'celsius', 'kelvin', '373.15'],
    ['0', 'celsius', 'fahrenheit', '32'],
    ['100', 'celsius', 'fahrenheit', '212'],
    ['32', 'fahrenheit', 'celsius', '0'],
    ['212', 'fahrenheit', 'celsius', '100'],
    ['-40', 'celsius', 'fahrenheit', '-40'],
    ['-273.15', 'celsius', 'kelvin', '0'],
    ['1', 'fahrenheit', 'kelvin', '46067/180'],
    ['0', 'kelvin', 'fahrenheit', '-459.67'],
  ])('converts %s %s to %s', (input, from, to, expected) => {
    expect(
      convert(input, `temperature.${from}`, `temperature.${to}`, { registry }),
    ).toMatchObject({
      value: parseNumber(expected),
      exactness: 'exact',
      model: 'affine',
    })
  })

  it.each([
    ['10', 'celsius', 'fahrenheit', '18'],
    ['10', 'celsius', 'kelvin', '10'],
    ['18', 'fahrenheit', 'celsius', '10'],
    ['-18', 'fahrenheit', 'celsius', '-10'],
  ])(
    'converts a difference of %s %s without an absolute offset',
    (input, from, to, expected) => {
      expect(
        convert(
          input,
          `temperature-difference.${from}`,
          `temperature-difference.${to}`,
          { registry },
        ).value,
      ).toEqual(parseNumber(expected))
    },
  )

  it.each([
    ['-273.151', 'temperature.celsius', 'temperature.kelvin'],
    ['-459.671', 'temperature.fahrenheit', 'temperature.fahrenheit'],
    ['50', 'temperature.celsius', 'temperature.lab-kelvin'],
    ['321', 'temperature.lab-kelvin', 'temperature.lab-kelvin'],
  ])(
    'checks the reference or target domain for %s from %s to %s',
    (input, from, to) => {
      expect(() => convert(input, from, to, { registry })).toThrow(
        expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
      )
    },
  )

  it('accepts inclusive reference and target bounds', () => {
    expect(
      convert('-273.15', 'temperature.celsius', 'temperature.celsius', {
        registry,
      }).model,
    ).toBe('identity')
    expect(
      convert(320, 'temperature.kelvin', 'temperature.lab-kelvin', { registry })
        .value,
    ).toEqual(parseNumber('320'))
  })
})

describe('reciprocal conversion', () => {
  const efficiency = 'fuel.kilometer-per-liter'
  const consumption = 'fuel.liter-per-hundred-kilometers'

  it.each([
    [20, '5'],
    [10, '10'],
    [3, '100/3'],
  ] as const)('inverts %i fuel efficiency', (input, expected) => {
    expect(convert(input, efficiency, consumption, { registry })).toMatchObject(
      {
        value: parseNumber(expected),
        model: 'reciprocal',
        relationship: 'fuel-inversion',
      },
    )
  })

  it('inverts the declared reverse direction', () => {
    expect(convert(5, consumption, efficiency, { registry }).value).toEqual(
      parseNumber('20'),
    )
  })

  it('allows signed reciprocals when the relationship has no positive domain', () => {
    const signed = registry.extend({
      relationships: [
        {
          id: 'signed-inversion',
          type: 'reciprocal',
          sourceGroup: 'cartons',
          targetGroup: 'score',
          factor: '3/2',
          exactness: 'exact',
          reversible: true,
        },
      ],
    })
    const result = convert(-3, 'count.carton', 'count.score', {
      registry: signed,
    })
    expect(result.value).toEqual(parseNumber('-1/2'))
    expect(
      convert(result.value, 'count.score', 'count.carton', { registry: signed })
        .value,
    ).toEqual(parseNumber(-3))
  })

  it('rejects zero, negative inputs, and unrelated context', () => {
    expect(() => convert(0, efficiency, consumption, { registry })).toThrow(
      expect.objectContaining({ code: 'DIVISION_BY_ZERO' }),
    )
    expect(() => convert(-1, efficiency, consumption, { registry })).toThrow(
      expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
    )
    expect(() =>
      convert(10, efficiency, consumption, {
        registry,
        context: context('fuel-inversion'),
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
  })
})

describe('contextual conversions', () => {
  const density = (
    value: string,
    unit: UnitReference = 'density.gram-per-milliliter',
    exactness: ContextValue['exactness'] = 'exact',
  ) => context('density', { name: 'density', value, unit, exactness })

  it.each([
    ['1', 'density.gram-per-milliliter', '1000'],
    ['0.8', 'density.gram-per-milliliter', '1250'],
    ['800', 'density.kilogram-per-cubic-meter', '1250'],
    ['800', 'DENSITY', '1250'],
  ])('uses density %s in %s', (value, unit, expected) => {
    expect(
      convert(1000, 'mass.gram', 'volume.milliliter', {
        registry,
        context: density(value, unit),
      }),
    ).toMatchObject({
      value: parseNumber(expected),
      relationship: 'density',
      model: 'contextual',
      exactness: 'exact',
    })
  })

  it('inverts a declared density relationship and applies unit factors on both sides', () => {
    const supplied = density('0.8')
    expect(
      convert('1.25', 'volume.liter', 'mass.kilogram', {
        registry,
        context: supplied,
      }).value,
    ).toEqual(parseNumber(1))
    expect(
      convert('1', 'mass.kilogram', 'volume.liter', {
        registry,
        context: supplied,
      }).value,
    ).toEqual(parseNumber('1.25'))
  })

  it('tracks measured density and approximate context-unit definitions', () => {
    const measured = convert(1000, 'mass.gram', 'volume.milliliter', {
      registry,
      context: density('0.8', 'density.gram-per-milliliter', 'approximate'),
    })
    const calibrated = convert(1000, 'mass.gram', 'volume.milliliter', {
      registry,
      context: density('800', 'density.calibrated'),
    })
    expect(measured.exactness).toBe('approximate')
    expect(calibrated.exactness).toBe('approximate')
    expect(calibrated.value).toEqual(measured.value)
    expect(calibrated.provenance).toContainEqual({
      type: 'unit',
      id: 'density.calibrated',
      exactness: 'approximate',
    })
  })

  it.each([
    [undefined, 'MISSING_CONVERSION_CONTEXT'],
    [context('density'), 'MISSING_CONVERSION_CONTEXT'],
    [context('carton-size'), 'INVALID_CONVERSION_CONTEXT'],
    [
      context('density', { name: 'unknown', value: 1, exactness: 'exact' }),
      'INVALID_CONVERSION_CONTEXT',
    ],
    [
      context('density', { name: 'density', value: 1, exactness: 'exact' }),
      'INVALID_CONVERSION_CONTEXT',
    ],
    [density('0'), 'INVALID_CONVERSION_CONTEXT'],
    [density('-0.8'), 'INVALID_CONVERSION_CONTEXT'],
    [density('0.8', 'mass.gram'), 'INVALID_CONVERSION_CONTEXT'],
    [density('0.8', 'density.unknown'), 'INVALID_CONVERSION_CONTEXT'],
    [
      {
        relationship: 'density',
        parameters: [
          {
            name: 'density',
            unit: 'density.gram-per-milliliter',
            exactness: 'exact',
          },
        ],
      },
      'INVALID_CONVERSION_CONTEXT',
    ],
    [density('non-numeric'), 'INVALID_NUMERIC_INPUT'],
    [
      context('density', {
        name: 'density',
        value: 0.8,
        unit: 'density.gram-per-milliliter',
        exactness: 'approximate',
      }),
      'FRACTIONAL_NUMBER_NOT_SUPPORTED',
    ],
    [
      {
        relationship: 'density',
        parameters: [
          { name: 'density', value: 1, unit: 'density.gram-per-milliliter' },
        ],
      },
      'INVALID_CONVERSION_CONTEXT',
    ],
    [
      { relationship: 'density', parameters: [null] },
      'INVALID_CONVERSION_CONTEXT',
    ],
    [{ relationship: 'density', parameters: {} }, 'INVALID_CONVERSION_CONTEXT'],
    [
      {
        relationship: 'density',
        parameters: Array.from({ length: 17 }, () => null),
      },
      'CONVERSION_LIMIT_EXCEEDED',
    ],
    [
      context(
        'density',
        ...density('1').parameters,
        ...density('1').parameters,
      ),
      'INVALID_CONVERSION_CONTEXT',
    ],
  ] as const)(
    'validates supplied density context %j with %s',
    (supplied, code) => {
      const options =
        supplied === undefined
          ? { registry }
          : { registry, context: supplied as unknown as ConversionContext }
      expect(() =>
        convert(1000, 'mass.gram', 'volume.milliliter', options),
      ).toThrow(expect.objectContaining({ code }))
    },
  )

  it('keeps packaging sizes application-specific and allows fractional cartons', () => {
    const packing = (value: number) =>
      context('carton-size', {
        name: 'pieces-per-carton',
        value,
        exactness: 'exact',
      })
    expect(
      convert(3, 'count.carton', 'count.piece', {
        registry,
        context: packing(24),
      }).value,
    ).toEqual(parseNumber(72))
    expect(
      convert(3, 'count.carton', 'count.piece', {
        registry,
        context: packing(12),
      }).value,
    ).toEqual(parseNumber(36))
    expect(
      convert(72, 'count.piece', 'count.carton', {
        registry,
        context: packing(24),
      }).value,
    ).toEqual(parseNumber(3))
    expect(
      convert(1, 'count.piece', 'count.carton', {
        registry,
        context: packing(24),
      }).value,
    ).toEqual(parseNumber('1/24'))
    expect(() =>
      convert(3, 'count.carton', 'count.piece', { registry }),
    ).toThrow(expect.objectContaining({ code: 'MISSING_CONVERSION_CONTEXT' }))
    expect(() =>
      convert(3, 'count.carton', 'count.piece', {
        registry,
        context: packing(0),
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
  })

  it('rejects a unit on a unitless packaging parameter', () => {
    const supplied = context('carton-size', {
      name: 'pieces-per-carton',
      value: 3,
      unit: 'count.piece',
      exactness: 'exact',
    })
    expect(() =>
      convert(1, 'count.carton', 'count.piece', {
        registry,
        context: supplied,
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
  })

  it('rejects inherited or accessor-backed context fields', () => {
    const supplied = Object.create({
      relationship: 'density',
      parameters: density('1').parameters,
    }) as ConversionContext
    const accessor = {
      get relationship(): never {
        throw new Error('Never read a context accessor.')
      },
      parameters: [],
    }
    for (const malformed of [supplied, accessor]) {
      expect(() =>
        convert(1000, 'mass.gram', 'volume.milliliter', {
          registry,
          context: malformed,
        }),
      ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
    }
    expect(() =>
      convert(1, 'mass.gram', 'mass.kilogram', {
        registry,
        context: density('1'),
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
  })
})

describe('contextual factors', () => {
  const from = 'count.sample-carton'
  const to = 'count.piece'
  const relationship = 'sample-factor'

  function factorOptions(
    operation: 'multiply' | 'divide',
    reversible: boolean,
    value: ContextValue['value'],
    parameter: Omit<ContextParameter, 'name'> = {},
    unit?: UnitReference,
  ): ConversionOptions {
    return {
      registry: registry.extend({
        relationships: [
          {
            id: relationship,
            type: 'contextual',
            sourceGroup: 'sample-cartons',
            targetGroup: 'count',
            exactness: 'exact',
            operation,
            reversible,
            parameter: { name: 'factor', ...parameter },
          },
        ],
      }),
      context: context(relationship, {
        name: 'factor',
        value,
        exactness: 'exact',
        ...(unit === undefined ? {} : { unit }),
      }),
    }
  }

  it.each([
    ['forward reversible multiplication', 'multiply', true, from, to, '-0.00'],
    ['reverse reversible multiplication', 'multiply', true, to, from, 0n],
    ['forward reversible division', 'divide', true, from, to, 0],
    [
      'reverse reversible division',
      'divide',
      true,
      to,
      from,
      { numerator: '0', denominator: '7' },
    ],
    ['one-way division', 'divide', false, from, to, '0'],
  ] as const)(
    'rejects a zero factor in %s',
    (_description, operation, reversible, source, target, zero) => {
      const options = factorOptions(operation, reversible, zero)
      expect(() => convert(3, source, target, options)).toThrow(
        expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }),
      )
    },
  )

  it('allows zero for one-way multiplication when the parameter permits it', () => {
    expect(
      convert(3, from, to, factorOptions('multiply', false, 0)).value,
    ).toEqual(parseNumber(0))
  })

  it.each([0, -1])(
    'requires a positive factor when the parameter declares one (%i)',
    (value) => {
      const options = factorOptions('multiply', false, value, {
        positive: true,
      })
      expect(() => convert(3, from, to, options)).toThrow(
        expect.objectContaining({
          code: 'INVALID_CONVERSION_CONTEXT',
          message: expect.stringContaining('positive'),
        }),
      )
    },
  )

  it.each([
    ['multiply', '3/2', '5/2'],
    ['multiply', '-3/2', '-5/2'],
    ['divide', '3/2', '10/9'],
    ['divide', '-3/2', '-10/9'],
  ] as const)(
    'round-trips exactly with %s and factor %s',
    (operation, factor, expected) => {
      const options = factorOptions(operation, true, factor)
      const forward = convert('5/3', from, to, options)
      expect(forward.value).toEqual(parseNumber(expected))
      expect(convert(forward.value, to, from, options).value).toEqual(
        parseNumber('5/3'),
      )
      expect(convert(0, from, to, options).value).toEqual(parseNumber(0))
      expect(convert(0, to, from, options).value).toEqual(parseNumber(0))
    },
  )

  it('rejects a factor that becomes exactly zero after affine unit normalization', () => {
    const options = factorOptions(
      'multiply',
      true,
      32,
      { unit: 'temperature.celsius' },
      'temperature.fahrenheit',
    )
    expect(() => convert(3, from, to, options)).toThrow(
      expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }),
    )
  })

  it('accepts a supplied zero that normalizes to a nonzero factor', () => {
    const options = factorOptions(
      'multiply',
      true,
      0,
      { unit: 'temperature.kelvin' },
      'temperature.celsius',
    )
    const forward = convert(2, from, to, options)
    expect(forward.value).toEqual(parseNumber('546.3'))
    expect(convert(forward.value, to, from, options).value).toEqual(
      parseNumber(2),
    )
  })

  it('allows a zero parameter in a nonlinear callback when permitted', () => {
    const nonlinear = registry.extend({
      relationships: [
        {
          id: 'offset-square',
          type: 'nonlinear',
          sourceGroup: 'sample-cartons',
          targetGroup: 'count',
          exactness: 'exact',
          parameters: [{ name: 'offset' }],
          forward: ({ value, parameters }) =>
            addExact(multiplyExact(value, value), parameters[0]!.value),
        },
      ],
    })
    expect(
      convert(3, from, to, {
        registry: nonlinear,
        context: context('offset-square', {
          name: 'offset',
          value: 0,
          exactness: 'exact',
        }),
      }).value,
    ).toEqual(parseNumber(9))
  })
})

describe('registered monetary relationships', () => {
  it.each([
    [1, 'currency.us-dollar', 'currency.us-cent', '100'],
    [1, 'currency.euro', 'currency.euro-cent', '100'],
    [10000, 'currency.rial', 'currency.toman', '1000'],
    [1000, 'currency.toman', 'currency.rial', '10000'],
    [15, 'currency.rial', 'currency.toman', '1.5'],
    [1, 'currency.rial', 'currency.toman', '0.1'],
  ] as const)(
    'uses the configured fixed relationship for %i %s',
    (input, from, to, expected) => {
      expect(
        toDecimalString(convert(input, from, to, { registry }).value),
      ).toBe(expected)
    },
  )

  it('keeps independent rial and toman profiles isolated', () => {
    const alternate = createQuantityKit({
      registry: createConversionFixture(20),
    })
    const original = createQuantityKit({ registry })
    expect(
      alternate.convert(15, 'currency.rial', 'currency.toman').value,
    ).toEqual(parseNumber('3/4'))
    const result = original.convert(15, 'currency.rial', 'currency.toman')
    expect(result.value).toEqual(parseNumber('3/2'))
    expect(result.provenance).toContainEqual({
      type: 'group',
      id: 'iranian-profile',
      metadata: { source: 'Application fixture', version: '1' },
    })
  })

  it('uses the quoted exchange direction, copies rate metadata, and preserves exact fractions', () => {
    const provenance = {
      source: 'Rate fixture',
      effectiveAt: '2026-11-01T00:00:00Z',
    }
    const rate = context('usd-to-eur', {
      name: 'rate',
      value: '0.92',
      exactness: 'approximate',
      provenance,
    })
    const options = { registry, context: rate }
    const forward = convert(100, 'currency.us-dollar', 'currency.euro', options)
    expect(forward).toMatchObject({
      value: parseNumber(92),
      exactness: 'approximate',
      relationship: 'usd-to-eur',
    })
    expect(
      convert(92, 'currency.euro', 'currency.us-dollar', options).value,
    ).toEqual(parseNumber(100))
    expect(
      convert(1, 'currency.euro', 'currency.us-dollar', options).value,
    ).toEqual({ numerator: '25', denominator: '23' })
    provenance.source = 'Mutated rate fixture'
    expect(forward.provenance).toContainEqual({
      type: 'context',
      id: 'rate',
      exactness: 'approximate',
      metadata: { source: 'Rate fixture', effectiveAt: '2026-11-01T00:00:00Z' },
    })
    expect(() =>
      convert(100, 'currency.us-dollar', 'currency.euro', { registry }),
    ).toThrow(expect.objectContaining({ code: 'MISSING_CONVERSION_CONTEXT' }))
    const reverseRate = context('eur-to-usd', {
      name: 'rate',
      value: '1.08',
      exactness: 'approximate',
    })
    expect(() =>
      convert(100, 'currency.euro', 'currency.us-dollar', {
        registry,
        context: reverseRate,
      }),
    ).toThrow(expect.objectContaining({ code: 'INVALID_CONVERSION_CONTEXT' }))
  })

  it('requires an explicit reverse declaration for a selected quote', () => {
    const relationship = {
      ...registry.getRelationship('usd-to-eur')!,
      id: 'one-way-quote',
      reversible: false,
    }
    const newRegistry = registry.extend({ relationships: [relationship] })
    expect(() =>
      convert(100, 'currency.euro', 'currency.us-dollar', {
        registry: newRegistry,
        relationship: 'one-way-quote',
      }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_REVERSE_CONVERSION' }),
    )
  })
})

describe('custom nonlinear conversion', () => {
  const from = 'count.piece'
  const to = 'count.score'
  const approximate: ConversionRelationship = {
    id: 'scaled-score',
    type: 'nonlinear',
    sourceGroup: 'count',
    targetGroup: 'score',
    parameters: [{ name: 'scale', positive: true }],
    exactness: 'approximate',
    sourceDomain: { minimum: 0, maximum: 10 },
    targetDomain: { maximum: 100 },
    forward: ({ value, parameters }) => {
      expect(Object.isFrozen(value)).toBe(true)
      expect(Object.isFrozen(parameters)).toBe(true)
      expect(Object.isFrozen(parameters[0])).toBe(true)
      expect(parameters[0]?.name).toBe('scale')
      return multiplyExact(multiplyExact(value, value), parameters[0]!.value)
    },
  }

  it('passes normalized values through declared forward and reverse callbacks', () => {
    expect(convert('10/2', from, to, { registry })).toMatchObject({
      value: { numerator: '25', denominator: '1' },
      relationship: 'square-score',
      model: 'nonlinear',
      exactness: 'exact',
    })
    expect(convert(25, to, from, { registry }).value).toEqual(parseNumber(5))
  })

  it('applies relationship domains in the requested direction and validates callback output', () => {
    const newRegistry = registry.extend({ relationships: [approximate] })
    const options = {
      registry: newRegistry,
      relationship: 'scaled-score',
      context: context('scaled-score', {
        name: 'scale',
        value: 2,
        exactness: 'exact',
      }),
    }
    expect(() => convert(11, from, to, { registry })).toThrow(
      expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
    )
    expect(() => convert(101, to, from, { registry })).toThrow(
      expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
    )
    expect(() => convert(8, from, to, options)).toThrow(
      expect.objectContaining({ code: 'OUTSIDE_CONVERSION_DOMAIN' }),
    )
  })

  it('disambiguates only applicable directions and requires declared contextual parameters', () => {
    const newRegistry = registry.extend({ relationships: [approximate] })
    expect(() => convert(5, from, to, { registry: newRegistry })).toThrow(
      expect.objectContaining({ code: 'AMBIGUOUS_CONVERSION' }),
    )
    expect(() =>
      convert(5, from, to, {
        registry: newRegistry,
        relationship: 'scaled-score',
      }),
    ).toThrow(expect.objectContaining({ code: 'MISSING_CONVERSION_CONTEXT' }))
    const options = {
      registry: newRegistry,
      relationship: 'scaled-score',
      context: context('scaled-score', {
        name: 'scale',
        value: '1.25',
        exactness: 'exact',
      }),
    }
    expect(convert(5, from, to, options)).toMatchObject({
      value: parseNumber('31.25'),
      model: 'nonlinear',
      exactness: 'approximate',
    })
    expect(convert(25, to, from, { registry: newRegistry }).value).toEqual(
      parseNumber(5),
    )
    expect(() => convert(25, to, from, options)).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_REVERSE_CONVERSION' }),
    )
  })

  it('rejects fractional JavaScript results and propagates unexpected callback failures', () => {
    const failure = new RangeError('Callback fixture failure.')
    const newRegistry = registry.extend({
      relationships: [
        {
          ...approximate,
          id: 'invalid-output',
          parameters: [],
          forward: () => 0.5,
        },
        {
          ...approximate,
          id: 'unexpected-error',
          parameters: [],
          forward: () => {
            throw failure
          },
        },
      ],
    })
    expect(() =>
      convert(2, from, to, {
        registry: newRegistry,
        relationship: 'invalid-output',
      }),
    ).toThrow(
      expect.objectContaining({ code: 'FRACTIONAL_NUMBER_NOT_SUPPORTED' }),
    )
    expect(() =>
      convert(2, from, to, {
        registry: newRegistry,
        relationship: 'unexpected-error',
      }),
    ).toThrow(failure)
  })

  it('rejects a reverse-only route without trying to infer an inverse', () => {
    const oneWay: ConversionRelationship = {
      ...approximate,
      id: 'one-way-score',
      targetGroup: 'sample-cartons',
      parameters: [],
    }
    const newRegistry = registry.extend({ relationships: [oneWay] })
    expect(() =>
      convert(2, 'count.sample-carton', from, { registry: newRegistry }),
    ).toThrow(
      expect.objectContaining({ code: 'UNSUPPORTED_REVERSE_CONVERSION' }),
    )
    expect(() =>
      convert(2, 'mass.gram', 'volume.milliliter', {
        registry: newRegistry,
        relationship: 'one-way-score',
      }),
    ).toThrow(expect.objectContaining({ code: 'CONVERSION_NOT_AVAILABLE' }))
  })
})
