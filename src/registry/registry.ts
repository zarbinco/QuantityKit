import { QuantityKitConversionError } from '../conversion/errors.js'
import {
  readGroup,
  readQuantityKind,
  readStandardCode,
  readUnit,
  readUnitId,
  standardCodeKey,
  type GroupData,
  type UnitData,
} from './definitions.js'
import { UNIT_LIMITS } from './limits.js'
import { readRelationship, type RelationshipData } from './relationships.js'
import type {
  ExternalUnitId,
  QuantityKindDefinition,
  RegisteredRelationship,
  RegisteredUnit,
  UnitReference,
  UnitRegistry,
  UnitRegistryOptions,
} from './types.js'
import { isRecord, readList, readOwnData } from './validation.js'

interface RegistryData {
  readonly quantityKinds: ReadonlyMap<string, QuantityKindDefinition>
  readonly groups: ReadonlyMap<string, GroupData>
  readonly units: ReadonlyMap<string, UnitData>
  readonly relationships: ReadonlyMap<string, RelationshipData>
  readonly aliases: ReadonlyMap<ExternalUnitId, string>
  readonly standards: ReadonlyMap<string, string>
}

type AliasLookup = (reference: ExternalUnitId) => string | undefined
type DefinitionList =
  'quantityKinds' | 'groups' | 'units' | 'relationships' | 'aliases'

const ownedRegistries = /* @__PURE__ */ new WeakMap<
  UnitRegistry,
  RegistryData
>()
const noRelationships: readonly RegisteredRelationship[] =
  /* @__PURE__ */ Object.freeze([])

export function createUnitRegistry(
  options?: UnitRegistryOptions,
): UnitRegistry {
  return buildRegistry(options)
}

export function requireUnitRegistry(value: unknown): UnitRegistry {
  requireRegistryData(value)
  return value as UnitRegistry
}

export function getRegistryData(registry: UnitRegistry): RegistryData {
  return requireRegistryData(registry)
}

function requireRegistryData(value: unknown): RegistryData {
  if (value === undefined) {
    throw new QuantityKitConversionError(
      'REGISTRY_REQUIRED',
      'A unit registry is required for this operation.',
    )
  }
  const data = isRecord(value)
    ? ownedRegistries.get(value as UnitRegistry)
    : undefined
  if (data === undefined) {
    throw new QuantityKitConversionError(
      'INVALID_REGISTRY',
      'Use a registry created by createUnitRegistry.',
    )
  }
  return data
}

export function resolveUnit(
  reference: UnitReference,
  options: { readonly registry: UnitRegistry },
): RegisteredUnit {
  if (options !== undefined && !isRecord(options)) {
    throw new QuantityKitConversionError(
      'INVALID_CONVERSION_OPTIONS',
      'Unit resolution options must be an object.',
    )
  }
  const registry = requireUnitRegistry(
    options === undefined
      ? undefined
      : readOwnData(options, 'registry', 'INVALID_CONVERSION_OPTIONS'),
  )
  return registry.resolveUnit(reference)
}

export function resolveRegistryUnit(
  registry: UnitRegistry,
  reference: UnitReference,
  getAlias?: AliasLookup,
): RegisteredUnit {
  return resolveFromData(getRegistryData(registry), reference, getAlias)
}

export function normalizeUnitForRegistry(
  registry: UnitRegistry,
  input: unknown,
): RegisteredUnit {
  const data = getRegistryData(registry)
  const { definition } = readUnit(input, data.quantityKinds, data.groups)
  validateNewUnit(definition, data.units, data.aliases, data.standards)
  return definition
}

function buildRegistry(
  options: unknown = {},
  previous?: RegistryData,
): UnitRegistry {
  if (!isRecord(options)) {
    throw new QuantityKitConversionError(
      'INVALID_REGISTRY',
      'Unit registry options must be an object.',
    )
  }

  const quantityKinds = new Map(previous?.quantityKinds)
  const groups = new Map(previous?.groups)
  const units = new Map(previous?.units)
  const aliases = new Map(previous?.aliases)
  const standards = new Map(previous?.standards)
  const relationships = new Map(previous?.relationships)

  for (const entry of readRegistryList(
    options,
    'quantityKinds',
    quantityKinds.size,
  )) {
    const kind = readQuantityKind(entry)
    if (quantityKinds.has(kind.id)) throw duplicateDefinition('quantity kind')
    quantityKinds.set(kind.id, kind)
  }

  for (const entry of readRegistryList(options, 'groups', groups.size)) {
    const group = readGroup(entry, quantityKinds)
    if (groups.has(group.definition.id))
      throw duplicateDefinition('conversion group')
    groups.set(group.definition.id, group)
  }

  for (const entry of readRegistryList(options, 'units', units.size)) {
    const unit = readUnit(entry, quantityKinds, groups)
    const { definition } = unit
    validateNewUnit(definition, units, aliases, standards)
    units.set(definition.id, unit)
    for (const code of definition.standardCodes ?? [])
      standards.set(standardCodeKey(code), definition.id)
  }

  for (const { definition: group } of groups.values()) {
    const reference = units.get(group.referenceUnit)
    if (
      reference === undefined ||
      reference.definition.group !== group.id ||
      reference.definition.exactness !== 'exact' ||
      reference.model.type !== 'multiplicative' ||
      reference.model.factor.numerator !== reference.model.factor.denominator
    ) {
      throw new QuantityKitConversionError(
        'INVALID_CONVERSION_GROUP',
        'A conversion group must have its own exact multiplicative reference unit with factor one.',
      )
    }
  }

  for (const entry of readRegistryList(options, 'aliases', aliases.size)) {
    const [externalId, canonicalId] = readAlias(entry)
    if (aliases.has(externalId))
      throw duplicateDefinition('external unit alias')
    if (
      typeof externalId === 'string' &&
      units.has(externalId) &&
      externalId !== canonicalId
    ) {
      throw ambiguousAlias()
    }
    aliases.set(externalId, canonicalId)
  }

  for (const entry of readRegistryList(
    options,
    'relationships',
    relationships.size,
  )) {
    const relationship = readRelationship(entry, groups, units)
    if (relationships.has(relationship.definition.id))
      throw duplicateDefinition('conversion relationship')
    relationships.set(relationship.definition.id, relationship)
  }

  return finishRegistry({
    quantityKinds,
    groups,
    units,
    aliases,
    standards,
    relationships,
  })
}

function finishRegistry(data: RegistryData): UnitRegistry {
  const { quantityKinds, groups, units, aliases, relationships } = data
  const unitList = Object.freeze(
    Array.from(units.values(), ({ definition }) => definition),
  )
  const byEndpoints = indexRelationships(relationships)
  const registry: UnitRegistry = Object.freeze({
    getQuantityKind: (id: string) => quantityKinds.get(id),
    getGroup: (id: string) => groups.get(id)?.definition,
    getUnit: (id: string) => units.get(id)?.definition,
    getRelationship: (id: string) => relationships.get(id)?.definition,
    getAlias: (id: ExternalUnitId) => aliases.get(id),
    listUnits: () => unitList,
    findRelationships: (source: string, target: string) =>
      (typeof source === 'string' &&
      typeof target === 'string' &&
      source.length <= UNIT_LIMITS.identifierLength &&
      target.length <= UNIT_LIMITS.identifierLength
        ? byEndpoints.get(endpointKey(source, target))
        : undefined) ?? noRelationships,
    resolveUnit: (reference: UnitReference) => resolveFromData(data, reference),
    areUnitsCompatible: (from: UnitReference, to: UnitReference) =>
      resolveFromData(data, from).group === resolveFromData(data, to).group,
    extend: (options: UnitRegistryOptions) => buildRegistry(options, data),
  })
  ownedRegistries.set(registry, data)
  return registry
}

function readRegistryList(
  options: object,
  key: DefinitionList,
  existing: number,
): readonly unknown[] {
  return readList(
    readOwnData(options, key, 'INVALID_REGISTRY'),
    UNIT_LIMITS[key] - existing,
    key,
    'INVALID_REGISTRY',
  )
}

function validateNewUnit(
  unit: RegisteredUnit,
  units: ReadonlyMap<string, UnitData>,
  aliases: ReadonlyMap<ExternalUnitId, string>,
  standards: ReadonlyMap<string, string>,
): void {
  if (units.has(unit.id)) {
    throw new QuantityKitConversionError(
      'DUPLICATE_UNIT',
      'A canonical unit identifier was registered more than once.',
    )
  }
  const alias = aliases.get(unit.id)
  if (alias !== undefined && alias !== unit.id) throw ambiguousAlias()

  const unitCodes = new Set<string>()
  for (const standard of unit.standardCodes ?? []) {
    const key = standardCodeKey(standard)
    if (unitCodes.has(key) || standards.has(key)) {
      throw new QuantityKitConversionError(
        'AMBIGUOUS_UNIT',
        'A standard unit code was registered more than once.',
      )
    }
    unitCodes.add(key)
  }
}

function readAlias(input: unknown): readonly [ExternalUnitId, string] {
  const code = 'INVALID_REGISTRY'
  if (!Array.isArray(input) || readOwnData(input, 'length', code) !== 2) {
    throw new QuantityKitConversionError(
      code,
      'Each registry alias must be a pair of external and canonical identifiers.',
    )
  }
  const externalId = readOwnData(input, '0', code)
  if (
    !(typeof externalId === 'number' && Number.isSafeInteger(externalId)) &&
    !(
      typeof externalId === 'string' &&
      externalId.length <= UNIT_LIMITS.identifierLength &&
      externalId.trim() !== ''
    )
  ) {
    throw new QuantityKitConversionError(
      code,
      'An external unit identifier must be a safe integer or bounded nonblank string.',
    )
  }
  return [externalId, readUnitId(readOwnData(input, '1', code), code)]
}

function resolveFromData(
  data: RegistryData,
  reference: UnitReference,
  getAlias?: AliasLookup,
): RegisteredUnit {
  let id: string | undefined
  if (typeof reference === 'string' || typeof reference === 'number') {
    const canonical =
      typeof reference === 'string' && data.units.has(reference)
        ? reference
        : undefined
    const registryAlias = data.aliases.get(reference)
    const localAlias = getAlias?.(reference)
    if (
      localAlias !== undefined &&
      ((canonical !== undefined && canonical !== localAlias) ||
        (registryAlias !== undefined && registryAlias !== localAlias))
    ) {
      throw ambiguousAlias()
    }
    id = canonical ?? localAlias ?? registryAlias
  } else if (isRecord(reference)) {
    id = data.standards.get(standardCodeKey(readStandardCode(reference)))
  }
  const unit = id === undefined ? undefined : data.units.get(id)?.definition
  if (unit === undefined) {
    throw new QuantityKitConversionError(
      'UNKNOWN_UNIT',
      'The unit reference does not resolve to a registered unit.',
    )
  }
  return unit
}

function indexRelationships(
  relationships: ReadonlyMap<string, RelationshipData>,
): ReadonlyMap<string, readonly RegisteredRelationship[]> {
  const pairs = new Map<string, RegisteredRelationship[]>()
  for (const { definition } of relationships.values()) {
    const key = endpointKey(definition.sourceGroup, definition.targetGroup)
    const candidates = pairs.get(key)
    if (candidates === undefined) pairs.set(key, [definition])
    else candidates.push(definition)
  }
  for (const candidates of pairs.values()) Object.freeze(candidates)
  return pairs
}

function endpointKey(source: string, target: string): string {
  return source < target ? `${source}:${target}` : `${target}:${source}`
}

function duplicateDefinition(type: string): QuantityKitConversionError {
  return new QuantityKitConversionError(
    'DUPLICATE_DEFINITION',
    `A ${type} was registered more than once.`,
  )
}

function ambiguousAlias(): QuantityKitConversionError {
  return new QuantityKitConversionError(
    'AMBIGUOUS_UNIT',
    'An external unit identifier conflicts with another unit mapping.',
  )
}
