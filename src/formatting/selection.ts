import { QuantityKitConversionError } from '../conversion/errors.js'
import { checkDomain } from '../conversion/reference.js'
import type { QuantityKit } from '../core/create-quantity-kit.js'
import {
  compareRationals,
  divideRationals,
  multiplyRationals,
  subtractRationals,
} from '../numeric/arithmetic.js'
import { toDecimalString } from '../numeric/decimal.js'
import {
  absBigInt,
  readRationalObject,
  toExactValue,
  type Rational,
} from '../numeric/rational.js'
import type { ExactValue } from '../numeric/types.js'
import type {
  ConversionResult,
  RegisteredUnit,
  UnitReference,
} from '../registry/types.js'
import { QuantityKitFormattingError } from './errors.js'
import { signOf, singleUnitPlan } from './precision.js'
import type {
  DisplayPlan,
  PlannedPart,
  PreparedValue,
  ResolvedFormatOptions,
} from './types.js'

interface DisplayUnit {
  readonly unit: RegisteredUnit
  readonly factor: Rational
}

interface AutomaticCandidate extends DisplayUnit {
  readonly conversion: ConversionResult
}

type Prepare = (
  value: ExactValue,
  unit: RegisteredUnit,
  retainWritten: boolean,
) => PreparedValue

export function createDisplayPlan(
  kit: QuantityKit,
  input: ExactValue,
  source: RegisteredUnit,
  options: ResolvedFormatOptions,
  references: readonly UnitReference[],
  prepare: Prepare,
): DisplayPlan {
  displayUnit(source, source.group)
  const units = references.map((reference) =>
    displayUnit(kit.resolveUnit(reference), source.group),
  )
  if (options.mode === 'auto') {
    units.sort((left, right) => compareRationals(right.factor, left.factor))
  }
  checkOrder(units, options.mode === 'mixed')
  const start = positionOf(kit, units, options.maximumUnit) ?? 0
  const end = positionOf(kit, units, options.minimumUnit) ?? units.length - 1
  if (start > end)
    throw invalidChain('The maximum display unit must be at least the minimum.')

  const permitted = units.slice(start, end + 1)
  const zeroPosition = positionOf(kit, permitted, options.zeroUnit)
  const zeroUnit =
    zeroPosition === undefined ? undefined : permitted[zeroPosition]!.unit
  if (options.mode === 'auto') {
    return selectAutomatic(
      kit,
      input,
      source,
      options,
      permitted,
      zeroUnit,
      prepare,
    )
  }
  return decompose(kit, input, source, options, permitted, zeroUnit, prepare)
}

function displayUnit(unit: RegisteredUnit, group: string): DisplayUnit {
  const { model } = unit
  if (
    unit.group !== group ||
    unit.exactness !== 'exact' ||
    model.type !== 'multiplicative'
  ) {
    throw new QuantityKitFormattingError(
      'INCOMPATIBLE_DISPLAY_UNITS',
      'Display units must use exact multiplicative conversions in the source unit’s group.',
    )
  }
  return { unit, factor: readRationalObject(model.factor) }
}

function checkOrder(units: readonly DisplayUnit[], mixed: boolean): void {
  for (let index = 1; index < units.length; index++) {
    const larger = units[index - 1]!
    const smaller = units[index]!
    if (compareRationals(larger.factor, smaller.factor) <= 0) {
      throw invalidChain(
        'Display units must have distinct scales in descending order.',
      )
    }
    if (
      mixed &&
      divideRationals(larger.factor, smaller.factor).denominator !== 1n
    ) {
      throw invalidChain(
        'Adjacent mixed display units must have integral scale ratios.',
      )
    }
  }
}

function positionOf(
  kit: QuantityKit,
  units: readonly DisplayUnit[],
  reference: UnitReference | undefined,
): number | undefined {
  if (reference === undefined) return undefined
  const { id } = kit.resolveUnit(reference)
  const index = units.findIndex(({ unit }) => unit.id === id)
  if (index < 0)
    throw invalidChain(
      'Display unit bounds and zero units must belong to the permitted chain.',
    )
  return index
}

function selectAutomatic(
  kit: QuantityKit,
  input: ExactValue,
  source: RegisteredUnit,
  options: ResolvedFormatOptions,
  units: readonly DisplayUnit[],
  zeroUnit: RegisteredUnit | undefined,
  prepare: Prepare,
): DisplayPlan {
  const zero = signOf(input) === 0
  const threshold = readRationalObject(options.threshold)
  const sourcePosition = units.findIndex(({ unit }) => unit.id === source.id)
  const preferredZero = zeroUnit ?? (sourcePosition < 0 ? undefined : source)
  if (zero && preferredZero !== undefined) {
    const conversion = kit.convert(input, source.id, preferredZero.id)
    return singleUnitPlan(
      conversion,
      preferredZero,
      prepare(conversion.value, preferredZero, conversion.model === 'identity'),
    )
  }

  const eligible: AutomaticCandidate[] = []
  let domainError: QuantityKitConversionError | undefined
  for (const entry of units) {
    const conversion = tryConversion(kit, input, source, entry.unit)
    if (conversion instanceof QuantityKitConversionError) {
      domainError ??= conversion
      continue
    }
    eligible.push({ ...entry, conversion })
    if (!zero && compareRationals(magnitude(conversion.value), threshold) >= 0)
      break
  }

  // If no unit reaches the threshold, the last feasible conversion is the smallest.
  let current = eligible.pop()
  if (current === undefined) throw domainError!
  let prepared = prepare(
    current.conversion.value,
    current.unit,
    current.conversion.model === 'identity',
  )

  // Only promote upward, and always prepare the next amount from its exact conversion.
  for (
    let index = eligible.length - 1;
    index >= 0 && prepared.changed;
    index--
  ) {
    const larger = eligible[index]!
    const boundary = multiplyRationals(
      divideRationals(larger.factor, current.factor),
      threshold,
    )
    if (compareRationals(magnitude(prepared.value), boundary) < 0) break
    const candidate = prepare(
      larger.conversion.value,
      larger.unit,
      larger.conversion.model === 'identity',
    )
    if (compareRationals(magnitude(candidate.value), threshold) < 0) break
    current = larger
    prepared = candidate
  }
  return singleUnitPlan(current.conversion, current.unit, prepared)
}

function tryConversion(
  kit: QuantityKit,
  input: ExactValue,
  source: RegisteredUnit,
  target: RegisteredUnit,
): ConversionResult | QuantityKitConversionError {
  try {
    return kit.convert(input, source.id, target.id)
  } catch (error) {
    if (
      error instanceof QuantityKitConversionError &&
      error.code === 'OUTSIDE_CONVERSION_DOMAIN'
    )
      return error
    throw error
  }
}

function decompose(
  kit: QuantityKit,
  input: ExactValue,
  source: RegisteredUnit,
  options: ResolvedFormatOptions,
  units: readonly DisplayUnit[],
  zeroUnit: RegisteredUnit | undefined,
  prepare: Prepare,
): DisplayPlan {
  const smallest = units[units.length - 1]!
  const conversion = kit.convert(input, source.id, smallest.unit.id)
  const prepared = prepare(conversion.value, smallest.unit, false)
  const sign = signOf(prepared.value)
  const parts: PlannedPart[] = []
  let remainder = magnitude(prepared.value)
  if (sign === 0) {
    const unit =
      zeroUnit ??
      units.find(({ unit }) => unit.id === source.id)?.unit ??
      smallest.unit
    parts.push(
      mixedPart(
        unit,
        remainder,
        sign,
        unit.id === smallest.unit.id ? options.decimalPlaces : undefined,
      ),
    )
  } else {
    for (const entry of units) {
      const final = entry === smallest
      const ratio = final
        ? undefined
        : divideRationals(entry.factor, smallest.factor)
      const value =
        ratio === undefined
          ? remainder
          : whole(divideRationals(remainder, ratio))
      if (options.showZeroParts || value.numerator !== 0n) {
        parts.push(
          mixedPart(
            entry.unit,
            value,
            sign,
            final ? options.decimalPlaces : undefined,
          ),
        )
      }
      if (ratio !== undefined && value.numerator !== 0n)
        remainder = subtractRationals(
          remainder,
          multiplyRationals(value, ratio),
        )
    }
  }
  return {
    conversion,
    displayed: prepared.value,
    sign,
    parts,
    changedByRounding: prepared.changed,
  }
}

function mixedPart(
  unit: RegisteredUnit,
  magnitude: Rational,
  sign: DisplayPlan['sign'],
  decimalPlaces: number | undefined,
): PlannedPart {
  if (unit.domain !== undefined) {
    // Group bounds apply to the complete exact conversion. A part uses its own unit bounds.
    const { minimum, maximum } = unit.domain
    const signed =
      sign < 0 ? { ...magnitude, numerator: -magnitude.numerator } : magnitude
    checkDomain(
      signed,
      {
        ...(minimum === undefined
          ? {}
          : { minimum: readRationalObject(minimum) }),
        ...(maximum === undefined
          ? {}
          : { maximum: readRationalObject(maximum) }),
      },
      unit.id,
    )
  }
  const value = toExactValue(magnitude)
  return {
    unit,
    value,
    ...(decimalPlaces !== undefined
      ? {
          decimal: toDecimalString(value, { decimalPlaces }),
        }
      : {}),
  }
}

function whole(value: Rational): Rational {
  return { numerator: value.numerator / value.denominator, denominator: 1n }
}

function magnitude(value: ExactValue): Rational {
  const rational = readRationalObject(value)
  return {
    numerator: absBigInt(rational.numerator),
    denominator: rational.denominator,
  }
}

function invalidChain(message: string): QuantityKitFormattingError {
  return new QuantityKitFormattingError('INVALID_DISPLAY_CHAIN', message)
}
