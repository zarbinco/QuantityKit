import { QuantityKitConversionError } from '../conversion/errors.js'
import { combineDimensions, dimensionsEqual } from '../dimensions/dimensions.js'
import { divideRationals, multiplyRationals } from '../numeric/arithmetic.js'
import { toExactValue, type Rational } from '../numeric/rational.js'
import { UNIT_LIMITS } from '../registry/limits.js'
import {
  getRegistryData,
  normalizeUnitForRegistry,
} from '../registry/registry.js'
import type {
  ConversionExactness,
  PhysicalDimension,
  RegisteredUnit,
  UnitRegistry,
} from '../registry/types.js'
import { isRecord, readList, readOwnData } from '../registry/validation.js'
import {
  readDerivedUnitIdentity,
  type DerivedUnitIdentity,
} from './derived-unit.js'

export interface CompoundUnitFactor {
  readonly unit: string
  readonly exponent: number
}

export interface CompoundUnitDefinition extends DerivedUnitIdentity {
  readonly group: string
  readonly quantityKind: string
  readonly factors: readonly CompoundUnitFactor[]
}

const one: Rational = { numerator: 1n, denominator: 1n }

interface CoherentFactor {
  readonly factor: Rational
  readonly basis: Rational
  exponent: number
}

export function createCompoundUnit(
  registry: UnitRegistry,
  unit: CompoundUnitDefinition,
): RegisteredUnit {
  const data = getRegistryData(registry)
  if (!isRecord(unit))
    throw invalidCompound(
      'A compound unit requires an object with a conversion group and factors.',
    )

  const identity = readDerivedUnitIdentity(unit, 'INVALID_COMPOUND_UNIT')
  const kindId = readOwnData(unit, 'quantityKind', 'INVALID_COMPOUND_UNIT')
  const targetKind = validLookupKey(kindId)
    ? data.quantityKinds.get(kindId)
    : undefined
  if (targetKind === undefined) {
    throw new QuantityKitConversionError(
      'UNKNOWN_QUANTITY_KIND',
      'The compound quantity kind is not registered.',
    )
  }

  const groupId = readOwnData(unit, 'group', 'INVALID_COMPOUND_UNIT')
  const targetGroup = validLookupKey(groupId)
    ? data.groups.get(groupId)
    : undefined
  if (
    targetGroup === undefined ||
    targetGroup.coherentFactor === undefined ||
    targetGroup.domain !== undefined
  ) {
    throw invalidCompound(
      'The target conversion group must have a coherent factor and no reference domain restriction.',
    )
  }
  if (targetGroup.definition.quantityKind !== targetKind.id) {
    throw new QuantityKitConversionError(
      'INCOMPATIBLE_QUANTITY_KINDS',
      'The target group must belong to the specified compound quantity kind.',
    )
  }

  const entries = readList(
    readOwnData(unit, 'factors', 'INVALID_COMPOUND_UNIT'),
    UNIT_LIMITS.compoundFactors,
    'Compound unit factors',
    'INVALID_COMPOUND_UNIT',
  )
  if (entries.length === 0)
    throw invalidCompound('A compound unit requires at least one factor.')

  const dimensions: { dimension: PhysicalDimension; exponent: number }[] = []
  const factors = new Map<string, CoherentFactor>()
  let exactness: ConversionExactness = 'exact'
  for (const entry of entries) {
    const { unit: id, exponent } = readFactor(entry)
    const component = data.units.get(id)
    if (component === undefined) {
      throw new QuantityKitConversionError(
        'UNKNOWN_UNIT',
        'A compound component unit is not registered.',
      )
    }
    const group = data.groups.get(component.definition.group)
    if (
      component.model.type !== 'multiplicative' ||
      component.domain !== undefined ||
      group?.coherentFactor === undefined ||
      group.domain !== undefined
    ) {
      throw invalidCompound(
        'A compound component must be multiplicative, unrestricted, and have a coherent reference factor.',
      )
    }

    // Registered units always belong to an existing quantity kind.
    const kind = data.quantityKinds.get(component.definition.quantityKind)!
    dimensions.push({ dimension: kind.dimension, exponent })
    if (component.definition.exactness === 'approximate')
      exactness = 'approximate'
    const previous = factors.get(id)
    if (previous === undefined) {
      factors.set(id, {
        factor: component.model.factor,
        basis: group.coherentFactor,
        exponent,
      })
    } else {
      previous.exponent += exponent
    }
  }

  if (!dimensionsEqual(combineDimensions(dimensions), targetKind.dimension)) {
    throw new QuantityKitConversionError(
      'INCOMPATIBLE_DIMENSIONS',
      'The compound dimensions must match its declared quantity kind.',
    )
  }

  let coherentFactor = one
  const derivedFrom = [...factors.keys()].sort()
  for (const id of derivedFrom) {
    // Repeated identical factors can cancel without arithmetic.
    const entry = factors.get(id)!
    if (entry.exponent === 0) continue
    if (Math.abs(entry.exponent) > UNIT_LIMITS.arithmeticExponent)
      throw excessiveExponent()
    const component = multiplyRationals(entry.factor, entry.basis)
    coherentFactor = multiplyRationals(
      coherentFactor,
      raiseRational(component, entry.exponent),
    )
  }

  return normalizeUnitForRegistry(registry, {
    ...identity,
    group: targetGroup.definition.id,
    quantityKind: targetKind.id,
    model: {
      type: 'multiplicative',
      factor: toExactValue(
        divideRationals(coherentFactor, targetGroup.coherentFactor),
      ),
    },
    exactness,
    derivedFrom,
  })
}

function readFactor(input: unknown): CompoundUnitFactor {
  if (!isRecord(input))
    throw invalidCompound(
      'A compound factor must specify a unit ID and a nonzero integer exponent.',
    )
  const unit = readOwnData(input, 'unit', 'INVALID_COMPOUND_UNIT')
  const exponent = readOwnData(input, 'exponent', 'INVALID_COMPOUND_UNIT')
  if (
    !validLookupKey(unit) ||
    typeof exponent !== 'number' ||
    !Number.isSafeInteger(exponent) ||
    exponent === 0
  ) {
    throw invalidCompound(
      'A compound factor must specify a unit ID and a nonzero safe integer exponent.',
    )
  }
  if (Math.abs(exponent) > UNIT_LIMITS.arithmeticExponent)
    throw excessiveExponent()
  return { unit, exponent }
}

function validLookupKey(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= UNIT_LIMITS.identifierLength
  )
}

function raiseRational(base: Rational, exponent: number): Rational {
  let product = one
  let factor =
    exponent < 0
      ? { numerator: base.denominator, denominator: base.numerator }
      : base
  let power = Math.abs(exponent)
  // Reuse the rational multiplication limits on every square and product.
  while (power > 0) {
    if (power % 2 === 1) product = multiplyRationals(product, factor)
    power = Math.floor(power / 2)
    if (power > 0) factor = multiplyRationals(factor, factor)
  }
  return product
}

function invalidCompound(message: string): QuantityKitConversionError {
  return new QuantityKitConversionError('INVALID_COMPOUND_UNIT', message)
}

function excessiveExponent(): QuantityKitConversionError {
  return new QuantityKitConversionError(
    'CONVERSION_LIMIT_EXCEEDED',
    `Compound exponents must have magnitude at most ${UNIT_LIMITS.arithmeticExponent}, including repeated factors.`,
  )
}
