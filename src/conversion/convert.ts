import { dimensionsEqual } from '../dimensions/dimensions.js'
import { divideRationals, multiplyRationals } from '../numeric/arithmetic.js'
import { readNumericInput } from '../numeric/parse.js'
import { toExactValue, type Rational } from '../numeric/rational.js'
import type { NumericInput, NumericInputLocale } from '../numeric/types.js'
import { UNIT_LIMITS } from '../registry/limits.js'
import {
  getRegistryData,
  requireUnitRegistry,
  resolveRegistryUnit,
} from '../registry/registry.js'
import type {
  ConversionOptions,
  ConversionProvenanceEntry,
  ConversionResult,
  ConversionSettings,
  ExternalUnitId,
  RegisteredRelationship,
  RegisteredUnit,
  UnitReference,
  UnitRegistry,
} from '../registry/types.js'
import { isRecord, readOwnData } from '../registry/validation.js'
import {
  rejectUnusedContext,
  resolveContext,
  type ResolvedParameter,
} from './context.js'
import { QuantityKitConversionError } from './errors.js'
import {
  checkDomain,
  classify,
  fromReference,
  groupProvenance,
  provenanceEntry,
  toReference,
  unitProvenance,
  type RelationshipRecord,
} from './reference.js'

type AliasLookup = (id: ExternalUnitId) => string | undefined
const optionsError = 'INVALID_CONVERSION_OPTIONS'

export function convert(
  input: NumericInput,
  from: UnitReference,
  to: UnitReference,
  options: ConversionOptions,
): ConversionResult {
  const settings = readOptions(options)
  const registry = requireUnitRegistry(
    readOwnData(settings, 'registry', optionsError),
  )
  return convertWithRegistry(registry, input, from, to, options)
}

export function convertWithRegistry(
  registry: UnitRegistry,
  input: NumericInput,
  from: UnitReference,
  to: UnitReference,
  settings?: ConversionSettings,
  getAlias?: AliasLookup,
): ConversionResult {
  const options = readOptions(settings)
  const requestedLocale = readOwnData(options, 'inputLocale', optionsError)
  const relationshipOption = readRelationshipOption(options)
  const context = readOwnData(options, 'context', optionsError)
  const data = getRegistryData(registry)
  const source = resolveRegistryUnit(registry, from, getAlias)
  const target = resolveRegistryUnit(registry, to, getAlias)
  const sourceUnit = data.units.get(source.id)!
  const targetUnit = data.units.get(target.id)!
  const sourceGroup = data.groups.get(source.group)!
  // The numeric reader validates an explicitly supplied input locale.
  const original = readNumericInput(
    input,
    requestedLocale === undefined
      ? undefined
      : { locale: requestedLocale as NumericInputLocale },
  )

  if (source.group === target.group) {
    rejectUnusedContext(context)
    if (relationshipOption !== undefined) {
      throw new QuantityKitConversionError(
        optionsError,
        'A relationship applies only between different conversion groups.',
      )
    }
    if (source.id === target.id) {
      if (sourceGroup.domain === undefined)
        checkDomain(original, sourceUnit.domain, source.id)
      else toReference(original, sourceUnit, sourceGroup)
      return finishConversion(
        source,
        target,
        original,
        original,
        'identity',
        [],
      )
    }

    const reference = toReference(original, sourceUnit, sourceGroup)
    const value = fromReference(reference, targetUnit, sourceGroup)
    const model =
      source.model.type === 'affine' || target.model.type === 'affine'
        ? 'affine'
        : 'multiplicative'
    return finishConversion(source, target, original, value, model, [
      unitProvenance(sourceUnit),
      groupProvenance(sourceGroup),
      unitProvenance(targetUnit),
    ])
  }

  const relationship = selectRelationship(
    registry,
    source,
    target,
    relationshipOption,
  )
  const record = data.relationships.get(relationship.id)!
  const reverse = relationship.sourceGroup !== source.group
  const parameterDefinitions =
    relationship.type === 'contextual'
      ? [relationship.parameter]
      : relationship.type === 'nonlinear'
        ? (relationship.parameters ?? [])
        : []
  const parameters = resolveContext(
    context,
    relationship.id,
    parameterDefinitions,
    { registry, data, getAlias },
  )
  const sourceReference = toReference(original, sourceUnit, sourceGroup)
  checkDomain(
    sourceReference,
    reverse ? record.targetDomain : record.sourceDomain,
    relationship.id,
  )
  const targetReference = applyRelationship(
    sourceReference,
    record,
    parameters,
    reverse,
  )
  checkDomain(
    targetReference,
    reverse ? record.sourceDomain : record.targetDomain,
    relationship.id,
  )

  const targetGroup = data.groups.get(target.group)!
  checkDomain(targetReference, targetGroup.domain, target.group)
  const value = fromReference(targetReference, targetUnit, targetGroup)
  const provenance = [
    unitProvenance(sourceUnit),
    groupProvenance(sourceGroup),
    provenanceEntry(
      'relationship',
      relationship.id,
      relationship.provenance,
      relationship.exactness,
    ),
    ...parameters.flatMap((parameter) => parameter.provenance),
    groupProvenance(targetGroup),
    unitProvenance(targetUnit),
  ]
  return finishConversion(
    source,
    target,
    original,
    value,
    relationship.type,
    provenance,
    relationship.id,
  )
}

function readOptions(options: unknown): object {
  if (options === undefined) return {}
  if (!isRecord(options)) {
    throw new QuantityKitConversionError(
      optionsError,
      'Conversion options must be an object.',
    )
  }
  return options
}

function readRelationshipOption(options: object): string | undefined {
  const id = readOwnData(options, 'relationship', optionsError)
  if (id === undefined) return undefined
  if (
    typeof id !== 'string' ||
    id.length > UNIT_LIMITS.identifierLength ||
    id.trim().length === 0
  ) {
    throw new QuantityKitConversionError(
      optionsError,
      'The relationship option must be a bounded, nonblank identifier.',
    )
  }
  return id
}

function selectRelationship(
  registry: UnitRegistry,
  source: RegisteredUnit,
  target: RegisteredUnit,
  id: string | undefined,
): RegisteredRelationship {
  if (id !== undefined) {
    const relationship = registry.getRelationship(id)
    if (
      relationship === undefined ||
      !(
        (relationship.sourceGroup === source.group &&
          relationship.targetGroup === target.group) ||
        (relationship.targetGroup === source.group &&
          relationship.sourceGroup === target.group)
      )
    ) {
      throw new QuantityKitConversionError(
        'CONVERSION_NOT_AVAILABLE',
        'The selected relationship does not connect the requested conversion groups.',
      )
    }
    if (
      relationship.sourceGroup !== source.group &&
      !allowsReverse(relationship)
    )
      unsupportedReverse()
    return relationship
  }

  const relationships = registry.findRelationships(source.group, target.group)
  const applicable = relationships.filter(
    (relationship) =>
      relationship.sourceGroup === source.group || allowsReverse(relationship),
  )
  if (applicable.length > 1) {
    throw new QuantityKitConversionError(
      'AMBIGUOUS_CONVERSION',
      'Choose a relationship for these conversion groups.',
    )
  }
  const [relationship] = applicable
  if (relationship !== undefined) return relationship
  if (relationships.length > 0) unsupportedReverse()
  return incompatible(registry, source, target)
}

function allowsReverse(relationship: RegisteredRelationship): boolean {
  return relationship.type === 'nonlinear'
    ? relationship.reverse !== undefined
    : relationship.reversible === true
}

function unsupportedReverse(): never {
  throw new QuantityKitConversionError(
    'UNSUPPORTED_REVERSE_CONVERSION',
    'No selected relationship declares a reverse conversion.',
  )
}

function incompatible(
  registry: UnitRegistry,
  source: RegisteredUnit,
  target: RegisteredUnit,
): never {
  const sourceKind = registry.getQuantityKind(source.quantityKind)!
  const targetKind = registry.getQuantityKind(target.quantityKind)!
  if (!dimensionsEqual(sourceKind.dimension, targetKind.dimension)) {
    throw new QuantityKitConversionError(
      'INCOMPATIBLE_DIMENSIONS',
      'The units have different dimensions and no direct conversion relationship.',
    )
  }
  if (source.quantityKind !== target.quantityKind) {
    throw new QuantityKitConversionError(
      'INCOMPATIBLE_QUANTITY_KINDS',
      'The units have different quantity kinds and no direct conversion relationship.',
    )
  }
  throw new QuantityKitConversionError(
    'INCOMPATIBLE_CONVERSION_GROUPS',
    'The units use different conversion groups and have no direct conversion relationship.',
  )
}

function applyRelationship(
  source: Rational,
  record: RelationshipRecord,
  parameters: readonly ResolvedParameter[],
  reverse: boolean,
): Rational {
  const relationship = record.definition
  switch (relationship.type) {
    case 'reciprocal':
      return divideRationals(record.factor!, source)
    case 'contextual': {
      const factor = parameters[0]!.value
      // Multiplication by zero has no inverse.
      if (
        factor.numerator === 0n &&
        (relationship.reversible === true ||
          relationship.operation === 'divide')
      ) {
        throw new QuantityKitConversionError(
          'INVALID_CONVERSION_CONTEXT',
          'This contextual conversion requires a nonzero factor.',
        )
      }
      const multiply = (relationship.operation === 'multiply') !== reverse
      return multiply
        ? multiplyRationals(source, factor)
        : divideRationals(source, factor)
    }
    case 'nonlinear': {
      const callback = reverse ? relationship.reverse! : relationship.forward
      return readNumericInput(
        callback(
          Object.freeze({
            value: toExactValue(source),
            parameters: Object.freeze(
              parameters.map((parameter) => parameter.callbackValue),
            ),
          }),
        ),
      )
    }
  }
}

function finishConversion(
  source: RegisteredUnit,
  target: RegisteredUnit,
  original: Rational,
  value: Rational,
  model: ConversionResult['model'],
  provenance: ConversionProvenanceEntry[],
  relationship?: string,
): ConversionResult {
  const exactOriginal = toExactValue(original)
  return Object.freeze({
    original: exactOriginal,
    value: value === original ? exactOriginal : toExactValue(value),
    from: source.id,
    to: target.id,
    model,
    exactness: classify(provenance),
    ...(relationship === undefined ? {} : { relationship }),
    provenance: Object.freeze(provenance),
  })
}
