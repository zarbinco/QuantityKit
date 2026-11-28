import { serializeExactRational, writeDecimal } from '../numeric/decimal.js'
import type { Rational } from '../numeric/rational.js'
import { quantizeRational, roundedRational } from '../numeric/rounding.js'
import type { NumericInputMetadata, RoundingMode } from '../numeric/types.js'
import type { ResolvedPrecisionOptions } from './types.js'

interface ResolvedValue {
  readonly value: Rational
  readonly changed: boolean
}

export function resolveDisplayedValue(
  original: Rational,
  metadata: NumericInputMetadata | undefined,
  options: ResolvedPrecisionOptions,
): ResolvedValue & { readonly displayedDecimal: string } {
  const writtenPlaces =
    options.trailingZeros === 'preserve' && metadata?.notation === 'decimal'
      ? metadata.fractionalDigits
      : undefined
  const places = options.decimalPlaces ?? writtenPlaces
  if (places === undefined) {
    return {
      value: original,
      changed: false,
      displayedDecimal: serializeExactRational(original),
    }
  }

  const result = resolveQuantizedValue(original, places, options.roundingMode)
  return {
    value: result.value,
    changed: result.changed,
    displayedDecimal: writeDecimal(result.scaledInteger, places),
  }
}

export function resolveNaturalValue(
  original: Rational,
  options: ResolvedPrecisionOptions,
): ResolvedValue {
  if (options.decimalPlaces === undefined)
    return { value: original, changed: false }

  // A precision request must be exact or expressly rounded even if no decimal is displayed.
  return resolveQuantizedValue(
    original,
    options.decimalPlaces,
    options.roundingMode,
  )
}

function resolveQuantizedValue(
  original: Rational,
  places: number,
  mode: RoundingMode | undefined,
): ResolvedValue & { readonly scaledInteger: bigint } {
  const quantized = quantizeRational(original, places, mode)
  return {
    value: roundedRational(original, quantized),
    changed: quantized.changed,
    scaledInteger: quantized.scaledInteger,
  }
}
