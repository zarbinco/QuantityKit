import { readNumericInput } from '../numeric/parse.js'
import { toExactValue, type Rational } from '../numeric/rational.js'
import { readProvenance } from '../registry/definitions.js'
import { UNIT_LIMITS } from '../registry/limits.js'
import { resolveRegistryUnit } from '../registry/registry.js'
import type {
  ContextParameter,
  ConversionProvenanceEntry,
  ExternalUnitId,
  ResolvedContextValue,
  UnitReference,
  UnitRegistry,
} from '../registry/types.js'
import { isRecord, readList, readOwnData } from '../registry/validation.js'
import { QuantityKitConversionError } from './errors.js'
import {
  checkDomain,
  classify,
  fromReference,
  groupProvenance,
  provenanceEntry,
  toReference,
  unitProvenance,
  type RegistryData,
} from './reference.js'

const contextError = 'INVALID_CONVERSION_CONTEXT'

interface ContextEnvironment {
  readonly registry: UnitRegistry
  readonly data: RegistryData
  readonly getAlias: ((id: ExternalUnitId) => string | undefined) | undefined
}

export interface ResolvedParameter {
  readonly value: Rational
  readonly callbackValue: ResolvedContextValue
  readonly provenance: readonly ConversionProvenanceEntry[]
}

export function resolveContext(
  context: unknown,
  relationship: string,
  parameters: readonly ContextParameter[],
  environment: ContextEnvironment,
): readonly ResolvedParameter[] {
  if (parameters.length === 0) {
    rejectUnusedContext(context)
    return []
  }
  if (context === undefined) missingContext()
  if (
    !isRecord(context) ||
    readOwnData(context, 'relationship', contextError) !== relationship
  ) {
    invalidContext(
      'The context must identify the selected conversion relationship.',
    )
  }

  const raw = readList(
    readOwnData(context, 'parameters', contextError),
    UNIT_LIMITS.contextParameters,
    'Context parameters',
    contextError,
  )
  const values = new Map<string, object>()
  for (const entry of raw) {
    if (!isRecord(entry))
      invalidContext('Each context parameter must be an object.')
    const name = readOwnData(entry, 'name', contextError)
    if (
      typeof name !== 'string' ||
      !parameters.some((parameter) => parameter.name === name)
    ) {
      invalidContext(
        'The context contains a parameter that is not used by this relationship.',
      )
    }
    if (values.has(name))
      invalidContext('A context parameter occurs more than once.')
    values.set(name, entry)
  }
  return parameters.map((parameter) => {
    const input = values.get(parameter.name)
    if (input === undefined) missingContext()
    return resolveParameter(input, parameter, environment)
  })
}

export function rejectUnusedContext(context: unknown): void {
  if (context !== undefined)
    invalidContext('This conversion does not use contextual values.')
}

function resolveParameter(
  input: object,
  expected: ContextParameter,
  environment: ContextEnvironment,
): ResolvedParameter {
  const exactness = readOwnData(input, 'exactness', contextError)
  if (exactness !== 'exact' && exactness !== 'approximate') {
    invalidContext(
      'Each context value must be classified as exact or approximate.',
    )
  }
  const scalar = readOwnData(input, 'value', contextError)
  if (scalar === undefined)
    invalidContext('A context parameter requires a numeric value.')
  const original = readNumericInput(scalar)
  const metadata = readProvenance(
    readOwnData(input, 'provenance', contextError),
    contextError,
  )
  const provenance = [
    provenanceEntry('context', expected.name, metadata, exactness),
  ]
  const unit = readOwnData(input, 'unit', contextError)
  const value = normalizeParameterUnit(
    original,
    unit,
    expected.unit,
    environment,
    provenance,
  )
  if (expected.positive && value.numerator <= 0n) {
    invalidContext('A positive value is required for this context parameter.')
  }

  return {
    value,
    provenance,
    callbackValue: Object.freeze({
      name: expected.name,
      value: toExactValue(value),
      exactness: classify(provenance),
      ...(expected.unit === undefined ? {} : { unit: expected.unit }),
      ...(metadata === undefined ? {} : { provenance: metadata }),
    }),
  }
}

function normalizeParameterUnit(
  value: Rational,
  supplied: unknown,
  expected: string | undefined,
  { registry, data, getAlias }: ContextEnvironment,
  provenance: ConversionProvenanceEntry[],
): Rational {
  if (expected === undefined) {
    if (supplied !== undefined)
      invalidContext('This context parameter does not accept a unit.')
    return value
  }
  if (supplied === undefined)
    invalidContext('This context parameter requires a unit reference.')

  const sourceId = resolveContextUnit(registry, supplied, getAlias)
  const source = data.units.get(sourceId)!
  const target = data.units.get(expected)!
  if (source.definition.group !== target.definition.group) {
    invalidContext(
      'The supplied context unit is incompatible with the parameter unit.',
    )
  }
  const group = data.groups.get(source.definition.group)!
  if (sourceId === expected) {
    if (group.domain === undefined) checkDomain(value, source.domain, sourceId)
    else toReference(value, source, group)
    return value
  }

  const reference = toReference(value, source, group)
  const normalized = fromReference(reference, target, group)
  provenance.push(
    unitProvenance(source),
    groupProvenance(group),
    unitProvenance(target),
  )
  return normalized
}

function resolveContextUnit(
  registry: UnitRegistry,
  reference: unknown,
  getAlias: ContextEnvironment['getAlias'],
): string {
  try {
    // The registry validates the complete reference at runtime.
    return resolveRegistryUnit(registry, reference as UnitReference, getAlias)
      .id
  } catch (error) {
    if (error instanceof QuantityKitConversionError) {
      invalidContext('The context unit reference is unknown or ambiguous.')
    }
    throw error
  }
}

function invalidContext(message: string): never {
  throw new QuantityKitConversionError(contextError, message)
}

function missingContext(): never {
  throw new QuantityKitConversionError(
    'MISSING_CONVERSION_CONTEXT',
    'Supply all context parameters required by this conversion relationship.',
  )
}
