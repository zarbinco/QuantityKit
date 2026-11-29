import {
  QuantityKitConversionError,
  type ConversionErrorCode,
} from '../conversion/errors.js'
import { normalizeDimension } from '../dimensions/dimensions.js'
import { compareRationals } from '../numeric/arithmetic.js'
import { readNumericInput } from '../numeric/parse.js'
import { toExactValue, type Rational } from '../numeric/rational.js'
import type { ExactValue } from '../numeric/types.js'
import { UNIT_LIMITS } from './limits.js'
import type {
  ConversionDomain,
  ConversionExactness,
  ConversionModel,
  PrefixSystem,
  Provenance,
  QuantityKindDefinition,
  RegisteredConversionGroup,
  RegisteredUnit,
  StandardUnitCode,
} from './types.js'
import { isCanonicalUnitId } from './unit-id.js'
import { isRecord, readList, readOwnData } from './validation.js'

export type RationalDomain = ConversionDomain<Rational>

interface DomainData {
  readonly definition: ConversionDomain<ExactValue>
  readonly bounds: RationalDomain
}

export interface GroupData {
  readonly definition: RegisteredConversionGroup
  readonly coherentFactor?: Rational
  readonly domain?: RationalDomain
}

export interface UnitData {
  readonly definition: RegisteredUnit
  readonly model: ConversionModel<Rational>
  readonly domain?: RationalDomain
}

const namePattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u

export function readQuantityKind(input: unknown): QuantityKindDefinition {
  if (!isRecord(input))
    throw new QuantityKitConversionError(
      'INVALID_UNIT_DEFINITION',
      'A quantity kind must be an object.',
    )

  return Object.freeze({
    id: readName(
      readOwnData(input, 'id'),
      'Quantity-kind identifier',
      'INVALID_UNIT_DEFINITION',
    ),
    dimension: normalizeDimension(
      readOwnData(input, 'dimension', 'INVALID_DIMENSION'),
    ),
  })
}

export function readGroup(
  input: unknown,
  kinds: ReadonlyMap<string, QuantityKindDefinition>,
): GroupData {
  const code = 'INVALID_CONVERSION_GROUP'
  if (!isRecord(input))
    throw new QuantityKitConversionError(
      code,
      'A conversion group must be an object.',
    )

  const id = readName(
    readOwnData(input, 'id', code),
    'Conversion-group identifier',
    code,
  )
  const quantityKind = readKnownKind(
    readOwnData(input, 'quantityKind', code),
    kinds,
  )
  const referenceUnit = readUnitId(
    readOwnData(input, 'referenceUnit', code),
    code,
  )
  const coherentInput = readOwnData(input, 'coherentFactor', code)
  const coherentFactor =
    coherentInput === undefined ? undefined : readPositiveFactor(coherentInput)
  const domain = readDomain(readOwnData(input, 'domain', code), code)
  const provenance = readProvenance(
    readOwnData(input, 'provenance', code),
    code,
  )

  return {
    definition: Object.freeze({
      id,
      quantityKind,
      referenceUnit,
      ...(coherentFactor === undefined
        ? {}
        : { coherentFactor: toExactValue(coherentFactor) }),
      ...(domain === undefined ? {} : { domain: domain.definition }),
      ...(provenance === undefined ? {} : { provenance }),
    }),
    ...(coherentFactor === undefined ? {} : { coherentFactor }),
    ...(domain === undefined ? {} : { domain: domain.bounds }),
  }
}

export function readUnit(
  input: unknown,
  kinds: ReadonlyMap<string, QuantityKindDefinition>,
  groups: ReadonlyMap<string, GroupData>,
): UnitData {
  const code = 'INVALID_UNIT_DEFINITION'
  if (!isRecord(input))
    throw new QuantityKitConversionError(
      code,
      'A unit definition must be an object.',
    )

  const id = readUnitId(readOwnData(input, 'id'), code)
  const quantityKind = readKnownKind(readOwnData(input, 'quantityKind'), kinds)
  const group = readName(
    readOwnData(input, 'group'),
    'Conversion-group identifier',
    'INVALID_CONVERSION_GROUP',
  )
  const registeredGroup = groups.get(group)
  if (registeredGroup === undefined) {
    throw new QuantityKitConversionError(
      'INVALID_CONVERSION_GROUP',
      'A unit must belong to a registered conversion group.',
    )
  }
  if (registeredGroup.definition.quantityKind !== quantityKind) {
    throw new QuantityKitConversionError(
      'INCOMPATIBLE_QUANTITY_KINDS',
      'A unit and its conversion group must have the same quantity kind.',
    )
  }

  const model = readModel(
    readOwnData(input, 'model', 'INVALID_CONVERSION_MODEL'),
  )
  const exactness = readExactness(readOwnData(input, 'exactness'), code)
  const domain = readDomain(readOwnData(input, 'domain'), code)
  const standardCodes = readStandardCodes(
    readOwnData(input, 'standardCodes', 'INVALID_STANDARD_CODE'),
  )
  const symbol = readText(readOwnData(input, 'symbol'), 'Unit symbol', code)
  const prefixes = readPrefixes(readOwnData(input, 'prefixes'))
  const prefixed = readOptionalBoolean(
    readOwnData(input, 'prefixed'),
    'The prefixed flag',
    code,
  )
  const provenance = readProvenance(readOwnData(input, 'provenance'), code)
  const derivedFrom = readDerivedUnits(readOwnData(input, 'derivedFrom'))

  if (
    prefixes !== undefined &&
    prefixes.length > 0 &&
    (prefixed || model.type === 'affine')
  ) {
    throw new QuantityKitConversionError(
      code,
      'An affine or already-prefixed unit cannot accept prefixes.',
    )
  }

  return {
    definition: Object.freeze({
      id,
      quantityKind,
      group,
      model: serializeModel(model),
      exactness,
      ...(domain === undefined ? {} : { domain: domain.definition }),
      ...(standardCodes === undefined ? {} : { standardCodes }),
      ...(symbol === undefined ? {} : { symbol }),
      ...(prefixes === undefined ? {} : { prefixes }),
      ...(prefixed === undefined ? {} : { prefixed }),
      ...(provenance === undefined ? {} : { provenance }),
      ...(derivedFrom === undefined ? {} : { derivedFrom }),
    }),
    model,
    ...(domain === undefined ? {} : { domain: domain.bounds }),
  }
}

export function readName(
  input: unknown,
  label: string,
  code: ConversionErrorCode,
): string {
  if (
    typeof input !== 'string' ||
    input.length > UNIT_LIMITS.identifierLength ||
    !namePattern.test(input)
  ) {
    throw new QuantityKitConversionError(
      code,
      `${label} must be a bounded lowercase ASCII name with optional hyphens.`,
    )
  }
  return input
}

export function readUnitId(input: unknown, code: ConversionErrorCode): string {
  if (
    typeof input !== 'string' ||
    input.length > UNIT_LIMITS.identifierLength ||
    !isCanonicalUnitId(input)
  ) {
    throw new QuantityKitConversionError(
      code,
      'A canonical unit identifier must be a bounded lowercase namespaced identifier.',
    )
  }
  return input
}

function readKnownKind(
  input: unknown,
  kinds: ReadonlyMap<string, QuantityKindDefinition>,
): string {
  const id = readName(
    input,
    'Quantity-kind identifier',
    'UNKNOWN_QUANTITY_KIND',
  )
  if (!kinds.has(id)) {
    throw new QuantityKitConversionError(
      'UNKNOWN_QUANTITY_KIND',
      'The quantity kind is not registered.',
    )
  }
  return id
}

export function readExactness(
  input: unknown,
  code: ConversionErrorCode,
): ConversionExactness {
  if (input !== 'exact' && input !== 'approximate') {
    throw new QuantityKitConversionError(
      code,
      'Exactness must be declared as exact or approximate.',
    )
  }
  return input
}

export function readOptionalBoolean(
  input: unknown,
  label: string,
  code: ConversionErrorCode,
): boolean | undefined {
  if (input !== undefined && typeof input !== 'boolean') {
    throw new QuantityKitConversionError(code, `${label} must be a boolean.`)
  }
  return input
}

export function readPositiveFactor(input: unknown): Rational {
  const value = readNumericInput(input)
  if (value.numerator <= 0n) {
    throw new QuantityKitConversionError(
      'INVALID_CONVERSION_FACTOR',
      'A conversion factor or scale must be positive.',
    )
  }
  return value
}

export function readDomain(
  input: unknown,
  code: ConversionErrorCode,
): DomainData | undefined {
  if (input === undefined) return undefined
  if (!isRecord(input))
    throw new QuantityKitConversionError(
      code,
      'A conversion domain must be an object of inclusive bounds.',
    )

  const min = readOwnData(input, 'minimum', code)
  const max = readOwnData(input, 'maximum', code)
  if (min === undefined && max === undefined) return undefined

  const minimum = min === undefined ? undefined : readNumericInput(min)
  const maximum = max === undefined ? undefined : readNumericInput(max)
  if (
    minimum !== undefined &&
    maximum !== undefined &&
    compareRationals(minimum, maximum) > 0
  ) {
    throw new QuantityKitConversionError(
      code,
      'A domain minimum cannot exceed its maximum.',
    )
  }
  return {
    definition: Object.freeze({
      ...(minimum === undefined ? {} : { minimum: toExactValue(minimum) }),
      ...(maximum === undefined ? {} : { maximum: toExactValue(maximum) }),
    }),
    bounds: {
      ...(minimum === undefined ? {} : { minimum }),
      ...(maximum === undefined ? {} : { maximum }),
    },
  }
}

export function readProvenance(
  input: unknown,
  code: ConversionErrorCode = 'INVALID_UNIT_DEFINITION',
): Provenance | undefined {
  if (input === undefined) return undefined
  if (!isRecord(input))
    throw new QuantityKitConversionError(
      code,
      'Provenance must be an object with named properties.',
    )

  const source = readText(
    readOwnData(input, 'source', code),
    'Provenance source',
    code,
  )
  const version = readText(
    readOwnData(input, 'version', code),
    'Provenance version',
    code,
  )
  const effectiveAt = readText(
    readOwnData(input, 'effectiveAt', code),
    'Provenance effective time',
    code,
  )
  const note = readText(
    readOwnData(input, 'note', code),
    'Provenance note',
    code,
  )
  return Object.freeze({
    ...(source === undefined ? {} : { source }),
    ...(version === undefined ? {} : { version }),
    ...(effectiveAt === undefined ? {} : { effectiveAt }),
    ...(note === undefined ? {} : { note }),
  })
}

function readText(
  input: unknown,
  label: string,
  code: ConversionErrorCode,
): string | undefined {
  if (input === undefined) return undefined
  if (
    typeof input !== 'string' ||
    input.length > UNIT_LIMITS.metadataLength ||
    input.trim() === ''
  ) {
    throw new QuantityKitConversionError(
      code,
      `${label} must be nonblank text of at most ${UNIT_LIMITS.metadataLength} characters.`,
    )
  }
  return input
}

function readModel(input: unknown): ConversionModel<Rational> {
  const code = 'INVALID_CONVERSION_MODEL'
  if (isRecord(input)) {
    const type = readOwnData(input, 'type', code)
    if (type === 'multiplicative') {
      return {
        type,
        factor: readPositiveFactor(readOwnData(input, 'factor', code)),
      }
    }
    if (type === 'affine') {
      return {
        type,
        scale: readPositiveFactor(readOwnData(input, 'scale', code)),
        offset: readNumericInput(readOwnData(input, 'offset', code)),
      }
    }
  }
  throw new QuantityKitConversionError(
    code,
    'A unit model must be multiplicative or affine.',
  )
}

function serializeModel(
  model: ConversionModel<Rational>,
): ConversionModel<ExactValue> {
  return model.type === 'multiplicative'
    ? Object.freeze({ type: model.type, factor: toExactValue(model.factor) })
    : Object.freeze({
        type: model.type,
        scale: toExactValue(model.scale),
        offset: toExactValue(model.offset),
      })
}

export function readStandardCode(input: unknown): StandardUnitCode {
  if (!isRecord(input)) throw invalidStandardCode()

  const scheme = readOwnData(input, 'scheme', 'INVALID_STANDARD_CODE')
  const code = readOwnData(input, 'code', 'INVALID_STANDARD_CODE')
  if (
    typeof code !== 'string' ||
    code.length === 0 ||
    code.length > UNIT_LIMITS.standardCodeLength
  )
    throw invalidStandardCode()
  if (scheme === 'iso-4217' && /^[A-Z]{3}$/u.test(code))
    return Object.freeze({ scheme, code })
  if (scheme === 'ucum' && /^[!-~]+$/u.test(code))
    return Object.freeze({ scheme, code })
  throw invalidStandardCode()
}

function invalidStandardCode(): QuantityKitConversionError {
  return new QuantityKitConversionError(
    'INVALID_STANDARD_CODE',
    'A standard unit code must be a case-sensitive UCUM code or three uppercase ISO 4217 letters.',
  )
}

export function standardCodeKey({ scheme, code }: StandardUnitCode): string {
  return `${scheme}:${code}`
}

function readStandardCodes(
  input: unknown,
): readonly StandardUnitCode[] | undefined {
  if (input === undefined) return undefined
  return Object.freeze(
    readList(
      input,
      UNIT_LIMITS.standardCodesPerUnit,
      'Standard unit codes',
      'INVALID_STANDARD_CODE',
    ).map(readStandardCode),
  )
}

function readPrefixes(input: unknown): readonly PrefixSystem[] | undefined {
  if (input === undefined) return undefined
  const code = 'INVALID_UNIT_DEFINITION'
  const prefixes = readList(input, 2, 'Unit prefix systems', code).map(
    (prefix) => {
      if (prefix !== 'si' && prefix !== 'binary') {
        throw new QuantityKitConversionError(
          code,
          'A unit prefix system must be si or binary.',
        )
      }
      return prefix
    },
  )
  if (new Set(prefixes).size !== prefixes.length) {
    throw new QuantityKitConversionError(
      code,
      'A unit cannot repeat a prefix system.',
    )
  }
  return Object.freeze(prefixes)
}

function readDerivedUnits(input: unknown): readonly string[] | undefined {
  if (input === undefined) return undefined
  const code = 'INVALID_UNIT_DEFINITION'
  const units = readList(
    input,
    UNIT_LIMITS.compoundFactors,
    'Source units',
    code,
  )
  return Object.freeze(units.map((unit) => readUnitId(unit, code)))
}
