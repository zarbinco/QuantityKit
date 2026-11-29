import { describe, expect, it, vi } from 'vitest'
import { createStandardRegistry } from '../../src/catalog/all.js'
import { createUnitLocalizer } from '../../src/catalog/localization.js'
import { createQuantityFormatter } from '../../src/formatting/index.js'
import {
  createQuantityKit,
  parseNumber,
  QuantityKitNumericError,
  spellNumber,
  type LocaleDefinition,
} from '../../src/index.js'

const registry = createStandardRegistry()
const formatter = createQuantityFormatter({ registry })

describe('localized digits', () => {
  it.each([
    ['en-US', 'locale', '12,345.60 kilograms'],
    ['fa-IR', 'locale', '۱۲٬۳۴۵٫۶۰ کیلوگرم'],
    ['fa-IR', 'latn', '12٬345٫60 کیلوگرم'],
    ['en-GB', 'arab', '١٢,٣٤٥.٦٠ kilograms'],
    ['en-US', 'arabext', '۱۲,۳۴۵.۶۰ kilograms'],
  ] as const)(
    'uses %s punctuation with %s glyphs',
    (locale, numberingSystem, expected) => {
      expect(
        formatter.formatQuantity('12345.60', 'kg', {
          locale,
          numberingSystem,
          trailingZeros: 'preserve',
        }),
      ).toBe(expected)
    },
  )

  it('formats negative values without inserting direction controls', () => {
    const result = formatter.formatQuantityDetailed('-1234.56', 'kg', {
      locale: 'fa-IR',
      grouping: false,
      unitDisplay: 'symbol',
    })
    expect(result.text).toBe('−۱۲۳۴٫۵۶ kg')
    expect(result.direction).toBe('rtl')
    expect(result.text).not.toMatch(
      /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u,
    )
    expect(result.displayParts[0]?.text).toBe('۱۲۳۴٫۵۶ kg')
    expect(result.sign).toBe(-1)
  })

  it('preserves every digit of a large quantity', () => {
    expect(
      formatter.formatQuantity('123456789012345678901234567890', 'g'),
    ).toBe('123,456,789,012,345,678,901,234,567,890 grams')
  })

  it('can render an exact ratio without approximating a repeating decimal', () => {
    const result = formatter.formatQuantityDetailed('1/3', 'kg', {
      mode: 'target',
      to: 'g',
      fractionDisplay: 'ratio',
      unitDisplay: 'symbol',
    })
    expect(result.text).toBe('1,000/3 g')
    expect(result.displayed).toEqual({ numerator: '1000', denominator: '3' })
    expect(result.changedByRounding).toBe(false)
    expect(() => formatter.formatQuantity('1/3', 'kg')).toThrow(
      expect.objectContaining({ code: 'NON_TERMINATING_DECIMAL' }),
    )
  })
})

describe('written fraction grammar', () => {
  it.each([
    ['1/2', 'kg', 'en-US', 'half a kilogram'],
    ['1/4', 'kg', 'en-US', 'a quarter of a kilogram'],
    ['2/3', 'kg', 'en-US', 'two thirds of a kilogram'],
    ['1/2', 'h', 'en-GB', 'half an hour'],
    ['1/2', 'USD', 'en-US', 'half a US dollar'],
    ['3/2', 'kg', 'en-US', 'one and a half kilograms'],
    ['7/11', 'kg', 'en-US', 'seven over eleven of one kilogram'],
    ['1/2', 'kg', 'fa-IR', 'نیم کیلوگرم'],
    ['1/4', 'kg', 'fa-IR', 'یک چهارم کیلوگرم'],
    ['2/3', 'kg', 'fa-IR', 'دو سوم کیلوگرم'],
    ['3/2', 'kg', 'fa-IR', 'یک و نیم کیلوگرم'],
  ])('describes %s %s in %s', (value, unit, locale, expected) => {
    expect(
      formatter.formatQuantity(value, unit, {
        locale,
        numberStyle: 'words',
        decimalStyle: 'natural',
      }),
    ).toBe(expected)
  })

  it('keeps standalone number spelling independent of unit grammar', () => {
    expect(spellNumber('1/2', { decimalStyle: 'natural' })).toBe('one half')
    expect(spellNumber('1/4', { decimalStyle: 'natural' })).toBe('one quarter')
  })

  it('uses one with custom unit names whose articles it does not know', () => {
    const custom = createQuantityFormatter({
      registry,
      unitLocalizer: createUnitLocalizer([
        {
          unit: 'mass.kilogram',
          locale: 'en-US',
          long: { one: 'heavy unit', other: 'heavy units' },
        },
      ]),
    })
    expect(
      custom.formatQuantity('0.5', 'kg', {
        numberStyle: 'words',
        decimalStyle: 'natural',
      }),
    ).toBe('one half of one heavy unit')
  })
})

describe('display precision and unit forms', () => {
  it('uses the displayed decimal and visible fractional digits for English unit forms', () => {
    expect(
      formatter.formatQuantity('1.0', 'kg', { trailingZeros: 'preserve' }),
    ).toBe('1.0 kilograms')
    expect(formatter.formatQuantity('1.0', 'kg')).toBe('1 kilogram')
    expect(
      formatter.formatQuantity('0.99', 'ft', {
        decimalPlaces: 0,
        roundingMode: 'half-up',
      }),
    ).toBe('1 foot')
    expect(
      formatter.formatQuantity('1.99', 'ft', {
        decimalPlaces: 0,
        roundingMode: 'half-up',
      }),
    ).toBe('2 feet')
    expect(
      formatter.formatQuantity('2', 'area.square-foot', {
        numberStyle: 'words',
      }),
    ).toBe('two square feet')
    expect(
      formatter.formatQuantity('2', 'km/h', {
        numberStyle: 'words',
        locale: 'en-GB',
      }),
    ).toBe('two kilometres per hour')
  })

  it('derives both representations from the same exact displayed amount and precision', () => {
    const options = {
      mode: 'target',
      to: 'kg',
      locale: 'fa-IR',
      numberStyle: 'both',
      decimalPlaces: 2,
    } as const
    const result = formatter.formatQuantityDetailed(1500, 'g', options)
    expect(result.text).toBe('۱٫۵۰ کیلوگرم (یک ممیز پنج صفر کیلوگرم)')
    expect(result.numericText).toBe('۱٫۵۰ کیلوگرم')
    expect(result.writtenText).toBe('یک ممیز پنج صفر کیلوگرم')
    expect(result.displayParts[0]?.value).toEqual(parseNumber('1.5'))
    expect(result.text).toBe(formatter.formatQuantity(1500, 'g', options))
    expect(Object.isFrozen(result.displayParts)).toBe(true)
    expect(Object.isFrozen(result.displayParts[0])).toBe(true)
  })

  it('uses the whole compact quantity for inflection', () => {
    expect(
      formatter.formatQuantity(1000000, 'g', { numberStyle: 'compact' }),
    ).toBe('1 million grams')
  })
})

describe('mixed quantity wording', () => {
  const mode = { mode: 'mixed', units: ['h', 'min', 's'] } as const

  it('joins in English with a serial comma and uses an explicit Persian conjunction', () => {
    expect(
      formatter.formatQuantity('3665', 's', { ...mode, numberStyle: 'words' }),
    ).toBe('one hour, one minute, and five seconds')
    expect(
      formatter.formatQuantity('3665', 's', {
        ...mode,
        numberStyle: 'words',
        locale: 'fa-IR',
      }),
    ).toBe('یک ساعت و یک دقیقه و پنج ثانیه')
    expect(
      formatter.formatQuantity('3665', 's', { ...mode, unitDisplay: 'symbol' }),
    ).toBe('1 h 1 min 5 s')
  })

  it('adds one sign to each complete representation', () => {
    const result = formatter.formatQuantityDetailed('-1500', 'g', {
      mode: 'mixed',
      units: ['kg', 'g'],
      numberStyle: 'both',
    })
    expect(result.numericText).toBe('-1 kilogram and 500 grams')
    expect(result.writtenText).toBe(
      'negative one kilogram and five hundred grams',
    )
    expect(result.sign).toBe(-1)
    expect(result.displayParts.map(({ value }) => value)).toEqual([
      parseNumber(1),
      parseNumber(500),
    ])
  })

  it('qualifies minor-unit names when the major currency is absent', () => {
    expect(
      formatter.formatQuantity('12.34', 'USD', {
        mode: 'mixed',
        units: ['USD', 'currency.usd-cent'],
        numberStyle: 'words',
      }),
    ).toBe('twelve US dollars and thirty-four cents')
    expect(
      formatter.formatQuantity('12.34', 'EUR', {
        mode: 'mixed',
        units: ['EUR', 'currency.eur-cent'],
        numberStyle: 'words',
      }),
    ).toBe('twelve euros and thirty-four cents')
    expect(
      formatter.formatQuantity('34', 'currency.usd-cent', {
        numberStyle: 'words',
      }),
    ).toBe('thirty-four US cents')
    expect(
      formatter.formatQuantity('1.125', 'KWD', {
        mode: 'mixed',
        units: ['KWD', 'currency.kwd-fils'],
        numberStyle: 'words',
      }),
    ).toBe('one Kuwaiti dinar and one hundred twenty-five fils')
  })
})

describe('custom locale rendering', () => {
  const locale: LocaleDefinition = {
    locale: 'ar-XB',
    direction: 'rtl',
    maximumIntegerDigits: 24,
    negativeSign: 'neg',
    decimalSeparator: 'dot',
    mixedConjunction: 'plus',
    ratioSeparator: 'over',
    multiplication: 'times',
    tenToPower: 'ten-to',
    addition: 'plus',
    digitWords: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'],
    spellInteger: (digits) => `n${digits}`,
    spellFraction: ({ style, denominator, mixed }) =>
      style === 'natural' && denominator === '2' && mixed ? 'half' : undefined,
    selectPluralCategory: ({ fractionalDigits }) =>
      fractionalDigits === '' ? 'one' : 'few',
  }
  const localizer = createUnitLocalizer([
    {
      unit: 'mass.gram',
      locale: 'ar-XB',
      long: { one: 'grain', few: 'graina', other: 'grains' },
    },
    {
      unit: 'mass.kilogram',
      locale: 'ar-XB',
      long: { one: 'kgrain', other: 'kgrains' },
    },
  ])
  const natural = { numberStyle: 'words', decimalStyle: 'natural' } as const

  function createCustomKit(definition = locale) {
    return createQuantityKit({
      registry,
      locale: definition.locale,
      locales: [definition],
    })
  }

  const kit = createCustomKit()
  const custom = createQuantityFormatter({ kit, unitLocalizer: localizer })

  it('uses the configured locale direction, callbacks, and custom noun categories', () => {
    const fractional = custom.formatQuantityDetailed('12.5', 'g', {
      numberStyle: 'both',
    })
    expect(fractional.locale).toBe(locale.locale)
    expect(fractional.direction).toBe('rtl')
    expect(fractional.text).toBe('12.5 graina (n12 dot d5 graina)')
    expect(
      custom.formatQuantity('-1500', 'g', {
        mode: 'mixed',
        units: ['kg', 'g'],
        numberStyle: 'words',
      }),
    ).toBe('neg n1 kgrain plus n500 grain')
  })

  it.each([
    ['0.5', 'n1 over n2', 'graina'],
    ['9/4', 'n9 over n4', 'graina'],
    ['3/2', 'n1 plus half', 'graina'],
    ['-3/2', 'neg n1 plus half', 'graina'],
    ['1/3', 'n1 over n3', 'grains'],
    ['4/3', 'n4 over n3', 'grains'],
    ['1', 'n1', 'grain'],
  ])(
    'selects the custom noun form for %s in natural wording',
    (value, words, name) => {
      expect(kit.spellNumber(value, { decimalStyle: 'natural' })).toBe(words)
      expect(custom.formatQuantity(value, 'g', natural)).toBe(
        `${words} ${name}`,
      )
    },
  )

  it('agrees with standalone cardinal and decimal-word noun selection', () => {
    expect(kit.selectPluralCategory('0.5')).toBe('few')
    expect(custom.formatQuantity('0.5', 'g', { numberStyle: 'words' })).toBe(
      'n0 dot d5 graina',
    )
    expect(custom.formatQuantity('0.5', 'g', natural)).toBe('n1 over n2 graina')
  })

  it('selects grammatical forms for fractional mixed-unit remainders', () => {
    expect(
      custom.formatQuantity('1000.5', 'g', {
        ...natural,
        mode: 'mixed',
        units: ['kg', 'g'],
      }),
    ).toBe('n1 kgrain plus n1 over n2 graina')
  })

  it('uses the same exact decimal operands for both representations of a negative fraction', () => {
    const selectPluralCategory = vi.fn(locale.selectPluralCategory)
    const observed = createQuantityFormatter({
      kit: createCustomKit({ ...locale, selectPluralCategory }),
      unitLocalizer: localizer,
    })
    const result = observed.formatQuantityDetailed('-1.50', 'g', {
      ...natural,
      numberStyle: 'both',
      trailingZeros: 'preserve',
    })
    expect(result).toMatchObject({
      numericText: '-1.50 graina',
      writtenText: 'neg n1 plus half graina',
      text: '-1.50 graina (neg n1 plus half graina)',
      displayed: { numerator: '-3', denominator: '2' },
    })
    expect(selectPluralCategory.mock.calls).toEqual([
      [{ integerDigits: '1', fractionalDigits: '50' }],
      [{ integerDigits: '1', fractionalDigits: '50' }],
    ])
  })

  it('uses the other form without fabricating operands for exact ratios outside decimal representation', () => {
    const selectPluralCategory = vi.fn(locale.selectPluralCategory)
    const observed = createQuantityFormatter({
      kit: createCustomKit({
        ...locale,
        maximumIntegerDigits: 2048,
        selectPluralCategory,
      }),
      unitLocalizer: localizer,
    })
    const result = observed.formatQuantityDetailed('-1/3', 'g', {
      ...natural,
      numberStyle: 'both',
      fractionDisplay: 'ratio',
    })
    expect(result.text).toBe('-1/3 grains (neg n1 over n3 grains)')

    const denominator = (2n ** 4500n).toString()
    expect(
      observed.formatQuantity({ numerator: '1', denominator }, 'g', natural),
    ).toBe(`n1 over n${denominator} grains`)
    expect(selectPluralCategory).not.toHaveBeenCalled()
  })

  it('propagates an error thrown by a custom grammatical callback', () => {
    const failure = new QuantityKitNumericError(
      'NON_TERMINATING_DECIMAL',
      'Custom plural callback failure',
    )
    const failing = createQuantityFormatter({
      kit: createCustomKit({
        ...locale,
        selectPluralCategory: () => {
          throw failure
        },
      }),
      unitLocalizer: localizer,
    })
    expect(() => failing.formatQuantity('1/2', 'g', natural)).toThrow(failure)
  })

  it('keeps grammar isolated across kits using the same custom locale identifier', () => {
    const other = createQuantityFormatter({
      kit: createCustomKit({ ...locale, selectPluralCategory: () => 'other' }),
      unitLocalizer: localizer,
    })
    expect(other.formatQuantity('1/2', 'g', natural)).toBe('n1 over n2 grains')
    expect(custom.formatQuantity('1/2', 'g', natural)).toBe('n1 over n2 graina')
  })

  it('rejects markup and oversized text returned by custom localizers', () => {
    for (const [name, code] of [
      ['<b>gram</b>', 'INVALID_UNIT_LOCALIZATION'],
      ['g'.repeat(65_537), 'FORMATTING_LIMIT_EXCEEDED'],
    ] as const) {
      const custom = createQuantityFormatter({
        registry,
        unitLocalizer: {
          getUnitLocalization: () => undefined,
          getUnitName: () => name,
        },
      })
      expect(() => custom.formatQuantity(1, 'g')).toThrow(
        expect.objectContaining({ code }),
      )
    }
  })
})
