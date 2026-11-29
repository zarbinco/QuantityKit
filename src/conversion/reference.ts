import {
  addRationals,
  compareRationals,
  divideRationals,
  multiplyRationals,
  subtractRationals,
} from '../numeric/arithmetic.js'
import type { Rational } from '../numeric/rational.js'
import type { getRegistryData } from '../registry/registry.js'
import type {
  ConversionDomain,
  ConversionExactness,
  ConversionProvenanceEntry,
  Provenance,
} from '../registry/types.js'
import { QuantityKitConversionError } from './errors.js'

export type RegistryData = ReturnType<typeof getRegistryData>
export type UnitRecord = NonNullable<ReturnType<RegistryData['units']['get']>>
export type GroupRecord = NonNullable<ReturnType<RegistryData['groups']['get']>>
export type RelationshipRecord = NonNullable<
  ReturnType<RegistryData['relationships']['get']>
>

export function checkDomain(
  value: Rational,
  domain: ConversionDomain<Rational> | undefined,
  id: string,
): void {
  if (
    (domain?.minimum !== undefined &&
      compareRationals(value, domain.minimum) < 0) ||
    (domain?.maximum !== undefined &&
      compareRationals(value, domain.maximum) > 0)
  ) {
    throw new QuantityKitConversionError(
      'OUTSIDE_CONVERSION_DOMAIN',
      `The value is outside the conversion domain for ${id}.`,
    )
  }
}

export function toReference(
  value: Rational,
  unit: UnitRecord,
  group: GroupRecord,
): Rational {
  checkDomain(value, unit.domain, unit.definition.id)
  const model = unit.model
  const reference =
    unit.definition.id === group.definition.referenceUnit
      ? value
      : model.type === 'multiplicative'
        ? multiplyRationals(value, model.factor)
        : addRationals(multiplyRationals(value, model.scale), model.offset)
  checkDomain(reference, group.domain, group.definition.id)
  return reference
}

export function fromReference(
  value: Rational,
  unit: UnitRecord,
  group: GroupRecord,
): Rational {
  const model = unit.model
  const converted =
    unit.definition.id === group.definition.referenceUnit
      ? value
      : model.type === 'multiplicative'
        ? divideRationals(value, model.factor)
        : divideRationals(subtractRationals(value, model.offset), model.scale)
  checkDomain(converted, unit.domain, unit.definition.id)
  return converted
}

export function unitProvenance(unit: UnitRecord): ConversionProvenanceEntry {
  const { id, exactness, provenance } = unit.definition
  return provenanceEntry('unit', id, provenance, exactness)
}

export function groupProvenance(group: GroupRecord): ConversionProvenanceEntry {
  const { id, provenance } = group.definition
  return provenanceEntry('group', id, provenance)
}

export function provenanceEntry(
  type: ConversionProvenanceEntry['type'],
  id: string,
  metadata?: Provenance,
  exactness?: ConversionExactness,
): ConversionProvenanceEntry {
  return Object.freeze({
    type,
    id,
    ...(exactness === undefined ? {} : { exactness }),
    ...(metadata === undefined ? {} : { metadata }),
  })
}

export function classify(
  provenance: readonly ConversionProvenanceEntry[],
): ConversionExactness {
  return provenance.some(({ exactness }) => exactness === 'approximate')
    ? 'approximate'
    : 'exact'
}
