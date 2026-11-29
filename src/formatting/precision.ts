import { englishScaleName } from '../locales/en/numbers.js'
import { persianScaleName } from '../locales/fa/numbers.js'
import type { LocaleDefinition } from '../locales/types.js'
import {
  compareRationals,
  divideRationals,
  multiplyRationals,
} from '../numeric/arithmetic.js'
import { serializeExactRational, writeDecimal } from '../numeric/decimal.js'
import { readNumericInput } from '../numeric/parse.js'
import { absBigInt, toExactValue, type Rational } from '../numeric/rational.js'
import { quantizeRational, roundedRational } from '../numeric/rounding.js'
import type { ExactValue, NumericInputMetadata } from '../numeric/types.js'
import type { ConversionResult, RegisteredUnit } from '../registry/types.js'
import { QuantityKitFormattingError } from './errors.js'
import type {
  DisplayPlan,
  PreparedValue,
  ResolvedFormatOptions,
} from './types.js'

export function signOf(value: ExactValue): -1 | 0 | 1 {
  return value.numerator === '0' ? 0 : value.numerator.startsWith('-') ? -1 : 1
}

export function unsignedValue(value: ExactValue): ExactValue {
  return value.numerator.startsWith('-')
    ? Object.freeze({
        numerator: value.numerator.slice(1),
        denominator: value.denominator,
      })
    : value
}

export function singleUnitPlan(
  conversion: ConversionResult,
  unit: RegisteredUnit,
  prepared: PreparedValue,
): DisplayPlan {
  return {
    conversion,
    displayed: prepared.value,
    sign: signOf(prepared.value),
    changedByRounding: prepared.changed,
    parts: [
      {
        unit,
        value: unsignedValue(prepared.value),
        ...(prepared.decimal === undefined
          ? {}
          : { decimal: prepared.decimal }),
        ...(prepared.compact === undefined
          ? {}
          : { compact: prepared.compact }),
      },
    ],
  }
}

export function prepareDisplayValue(
  input: ExactValue,
  options: ResolvedFormatOptions,
  locale: LocaleDefinition,
  written?: NumericInputMetadata,
): PreparedValue {
  const original = readNumericInput(input)
  if (options.numberStyle === 'compact')
    return prepareCompact(original, options, locale)
  const places =
    options.decimalPlaces ??
    (options.trailingZeros === 'preserve' && written?.notation === 'decimal'
      ? written.fractionalDigits
      : undefined)
  if (places === undefined) return { value: input, changed: false }
  const rounded = quantizeRational(original, places, options.roundingMode)
  return {
    value: rounded.changed
      ? toExactValue(roundedRational(original, rounded))
      : input,
    changed: rounded.changed,
    decimal: writeDecimal(absBigInt(rounded.scaledInteger), places),
  }
}

function prepareCompact(
  original: Rational,
  options: ResolvedFormatOptions,
  locale: LocaleDefinition,
): PreparedValue {
  const localeName = locale.locale
  const maximum =
    localeName === 'fa-IR' || localeName === 'en-US' || localeName === 'en-GB'
      ? Math.floor((locale.maximumIntegerDigits - 1) / 3)
      : 0
  const whole = absBigInt(original.numerator) / original.denominator
  let index = Math.floor((whole.toString().length - 1) / 3)
  if (index > maximum) return overflow(original, options)

  for (; index <= maximum; index++) {
    const power = index * 3
    const scale = { numerator: 10n ** BigInt(power), denominator: 1n }
    const exactCoefficient = divideRationals(original, scale)
    const rounded =
      options.decimalPlaces === undefined
        ? undefined
        : quantizeRational(
            exactCoefficient,
            options.decimalPlaces,
            options.roundingMode,
          )
    const coefficient =
      rounded === undefined
        ? exactCoefficient
        : roundedRational(exactCoefficient, rounded)
    const unsigned = {
      numerator: absBigInt(coefficient.numerator),
      denominator: coefficient.denominator,
    }
    if (unsigned.numerator / unsigned.denominator >= 1000n) continue

    const displayed = multiplyRationals(coefficient, scale)
    const decimal =
      rounded === undefined
        ? serializeExactRational(unsigned)
        : writeDecimal(absBigInt(rounded.scaledInteger), options.decimalPlaces!)
    const name =
      index === 0
        ? ''
        : localeName === 'fa-IR'
          ? persianScaleName(index)
          : englishScaleName(index)
    return {
      value: toExactValue(displayed),
      changed: compareRationals(displayed, original) !== 0,
      ...(index === 0
        ? { decimal }
        : {
            compact: Object.freeze({
              name: name!,
              power,
              coefficient: toExactValue(unsigned),
              decimal,
            }),
          }),
    }
  }
  return overflow(original, options)
}

function overflow(
  original: Rational,
  options: ResolvedFormatOptions,
): PreparedValue {
  if (options.compactOverflow === 'standard') {
    const value = toExactValue(original)
    if (options.decimalPlaces === undefined) return { value, changed: false }
    const rounded = quantizeRational(
      original,
      options.decimalPlaces,
      options.roundingMode,
    )
    return {
      value: rounded.changed
        ? toExactValue(roundedRational(original, rounded))
        : value,
      changed: rounded.changed,
      decimal: writeDecimal(
        absBigInt(rounded.scaledInteger),
        options.decimalPlaces,
      ),
    }
  }
  throw new QuantityKitFormattingError(
    'UNSUPPORTED_COMPACT_RANGE',
    'The quantity exceeds the named compact scale range for this locale.',
  )
}
