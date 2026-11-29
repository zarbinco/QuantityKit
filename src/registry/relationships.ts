import { QuantityKitConversionError } from '../conversion/errors.js'
import { toExactValue, type Rational } from '../numeric/rational.js'
import {
  readDomain,
  readExactness,
  readName,
  readOptionalBoolean,
  readPositiveFactor,
  readProvenance,
  readUnitId,
  type GroupData,
  type RationalDomain,
  type UnitData,
} from './definitions.js'
import { UNIT_LIMITS } from './limits.js'
import type {
  ContextParameter,
  ConversionCallback,
  RegisteredRelationship,
} from './types.js'
import { isRecord, readList, readOwnData } from './validation.js'

export interface RelationshipData {
  readonly definition: RegisteredRelationship
  readonly factor?: Rational
  readonly sourceDomain?: RationalDomain
  readonly targetDomain?: RationalDomain
}

const errorCode = 'INVALID_CONVERSION_RELATIONSHIP'

export function readRelationship(
  input: unknown,
  groups: ReadonlyMap<string, GroupData>,
  units: ReadonlyMap<string, UnitData>,
): RelationshipData {
  if (!isRecord(input))
    throw invalidRelationship('A conversion relationship must be an object.')
  const option = (key: string): unknown => readOwnData(input, key, errorCode)
  const id = readName(option('id'), 'Relationship identifier', errorCode)
  const sourceGroup = readName(
    option('sourceGroup'),
    'Source group identifier',
    errorCode,
  )
  const targetGroup = readName(
    option('targetGroup'),
    'Target group identifier',
    errorCode,
  )
  const exactness = readExactness(option('exactness'), errorCode)
  if (
    sourceGroup === targetGroup ||
    !groups.has(sourceGroup) ||
    !groups.has(targetGroup)
  ) {
    throw invalidRelationship(
      'A conversion relationship must connect two distinct registered groups.',
    )
  }

  const sourceDomain = readDomain(option('sourceDomain'), errorCode)
  const targetDomain = readDomain(option('targetDomain'), errorCode)
  const provenance = readProvenance(option('provenance'), errorCode)
  const shared = {
    id,
    sourceGroup,
    targetGroup,
    exactness,
    ...(sourceDomain === undefined
      ? {}
      : { sourceDomain: sourceDomain.definition }),
    ...(targetDomain === undefined
      ? {}
      : { targetDomain: targetDomain.definition }),
    ...(provenance === undefined ? {} : { provenance }),
  }

  const domains = {
    ...(sourceDomain === undefined
      ? {}
      : { sourceDomain: sourceDomain.bounds }),
    ...(targetDomain === undefined
      ? {}
      : { targetDomain: targetDomain.bounds }),
  }

  const type = option('type')
  if (type === 'reciprocal') {
    const factor = readPositiveFactor(option('factor'))
    const reversible = readOptionalBoolean(
      option('reversible'),
      'The reversible flag',
      errorCode,
    )
    return {
      definition: Object.freeze({
        ...shared,
        type,
        factor: toExactValue(factor),
        ...(reversible === undefined ? {} : { reversible }),
      }),
      factor,
      ...domains,
    }
  }
  if (type === 'contextual') {
    const operation = option('operation')
    if (operation !== 'multiply' && operation !== 'divide') {
      throw invalidRelationship(
        'A contextual operation must multiply or divide by its parameter.',
      )
    }
    const parameter = readParameter(option('parameter'), units)
    const reversible = readOptionalBoolean(
      option('reversible'),
      'The reversible flag',
      errorCode,
    )
    return {
      definition: Object.freeze({
        ...shared,
        type,
        operation,
        parameter,
        ...(reversible === undefined ? {} : { reversible }),
      }),
      ...domains,
    }
  }
  if (type === 'nonlinear') {
    const forward = option('forward')
    const reverse = option('reverse')
    if (
      typeof forward !== 'function' ||
      (reverse !== undefined && typeof reverse !== 'function')
    ) {
      throw invalidRelationship(
        'A nonlinear relationship requires a forward function and may declare a reverse function.',
      )
    }
    const parameters = readParameters(option('parameters'), units)
    return {
      definition: Object.freeze({
        ...shared,
        type,
        forward: forward as ConversionCallback,
        ...(reverse === undefined
          ? {}
          : { reverse: reverse as ConversionCallback }),
        ...(parameters === undefined ? {} : { parameters }),
      }),
      ...domains,
    }
  }
  throw invalidRelationship(
    'A relationship must be reciprocal, contextual, or nonlinear.',
  )
}

function readParameters(
  input: unknown,
  units: ReadonlyMap<string, UnitData>,
): readonly ContextParameter[] | undefined {
  if (input === undefined) return undefined
  const parameters = readList(
    input,
    UNIT_LIMITS.contextParameters,
    'Context parameters',
    errorCode,
  )
  const names = new Set<string>()
  return Object.freeze(
    parameters.map((entry) => {
      const parameter = readParameter(entry, units)
      if (names.has(parameter.name))
        throw invalidRelationship(
          'A relationship cannot repeat a context parameter name.',
        )
      names.add(parameter.name)
      return parameter
    }),
  )
}

function readParameter(
  input: unknown,
  units: ReadonlyMap<string, UnitData>,
): ContextParameter {
  if (!isRecord(input))
    throw invalidRelationship('A context parameter must be an object.')
  const name = readName(
    readOwnData(input, 'name', errorCode),
    'Context parameter name',
    errorCode,
  )
  const unitInput = readOwnData(input, 'unit', errorCode)
  const unit =
    unitInput === undefined ? undefined : readUnitId(unitInput, errorCode)
  if (unit !== undefined && !units.has(unit))
    throw invalidRelationship('A context parameter unit must be registered.')
  const positive = readOptionalBoolean(
    readOwnData(input, 'positive', errorCode),
    'The positive flag',
    errorCode,
  )
  return Object.freeze({
    name,
    ...(unit === undefined ? {} : { unit }),
    ...(positive === undefined ? {} : { positive }),
  })
}

function invalidRelationship(message: string): QuantityKitConversionError {
  return new QuantityKitConversionError(errorCode, message)
}
