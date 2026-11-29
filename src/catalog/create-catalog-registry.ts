import { QuantityKitConversionError } from '../conversion/errors.js'
import { UNIT_LIMITS } from '../registry/limits.js'
import { createUnitRegistry } from '../registry/registry.js'
import type { UnitRegistry, UnitRegistryOptions } from '../registry/types.js'
import { isRecord, readList, readOwnData } from '../registry/validation.js'
import {
  equivalentCurrencySelections,
  isOfficialIrrAlias,
  usesLegacyIrrAlias,
} from './currencies/composition.js'
import type { CatalogRegistryOptions, UnitCatalog } from './types.js'

const catalogLimit = UNIT_LIMITS.quantityKinds

export function createCatalogRegistry(
  options?: CatalogRegistryOptions,
): UnitRegistry {
  return buildCatalogRegistry(options)
}

export function buildCatalogRegistry(
  options: unknown = {},
  defaults: readonly UnitCatalog[] = [],
): UnitRegistry {
  if (!isRecord(options))
    throw invalidCatalog('Catalog registry options must be an object.')

  const supplied = readList(
    readOwnData(options, 'catalogs', 'INVALID_REGISTRY'),
    catalogLimit,
    'Catalogs',
    'INVALID_REGISTRY',
  )
  const catalogs = collectCatalogs([...defaults, ...supplied])
  const sources = [...catalogs, options]
  return createUnitRegistry({
    quantityKinds: combine(sources, 'quantityKinds', true),
    groups: combine(sources, 'groups', true),
    units: combine(sources, 'units'),
    relationships: combine(sources, 'relationships'),
    aliases: combine(
      sources,
      'aliases',
      false,
      catalogs.some(usesLegacyIrrAlias) ? isOfficialIrrAlias : undefined,
    ),
  })
}

function collectCatalogs(entries: readonly unknown[]): readonly object[] {
  const byId = new Map<string, object>()
  const visiting = new Set<string>()

  function visit(entry: unknown): void {
    if (!isRecord(entry)) throw invalidCatalog('A catalog must be an object.')
    const id = readOwnData(entry, 'id', 'INVALID_REGISTRY')
    if (
      typeof id !== 'string' ||
      id.length > UNIT_LIMITS.identifierLength ||
      !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(id)
    ) {
      throw invalidCatalog(
        'A catalog identifier must use lowercase ASCII letters, digits, or interior hyphens.',
      )
    }

    const previous = byId.get(id)
    if (previous !== undefined) {
      if (previous !== entry && !equivalentCurrencySelections(previous, entry))
        throw new QuantityKitConversionError(
          'DUPLICATE_DEFINITION',
          `Different catalogs use the identifier ${id}.`,
        )
      if (visiting.has(id))
        throw invalidCatalog(`Catalog ${id} has a circular dependency.`)
      return
    }
    if (byId.size >= catalogLimit)
      throw new QuantityKitConversionError(
        'CONVERSION_LIMIT_EXCEEDED',
        `A registry can combine at most ${catalogLimit} catalogs.`,
      )

    byId.set(id, entry)
    visiting.add(id)
    const dependencies = readList(
      readOwnData(entry, 'dependencies', 'INVALID_REGISTRY'),
      catalogLimit,
      'Catalog dependencies',
      'INVALID_REGISTRY',
    )
    for (const dependency of dependencies) visit(dependency)
    visiting.delete(id)
  }

  for (const entry of entries) visit(entry)
  return [...byId.keys()].sort().map((id) => byId.get(id)!)
}

function combine<Key extends keyof UnitRegistryOptions>(
  sources: readonly object[],
  key: Key,
  shareIdentities = false,
  omit?: (source: object, definition: unknown) => boolean,
): NonNullable<UnitRegistryOptions[Key]> {
  const combined: unknown[] = []
  const owner = new Map<unknown, object>()
  const limit = UNIT_LIMITS[key]
  for (const source of sources) {
    const definitions = readList(
      readOwnData(source, key, 'INVALID_REGISTRY'),
      limit,
      key,
      'INVALID_REGISTRY',
    )
    for (const definition of definitions) {
      if (omit?.(source, definition)) continue
      if (shareIdentities) {
        const previous = owner.get(definition)
        if (previous !== undefined && previous !== source) continue
        owner.set(definition, source)
      }
      if (combined.length >= limit)
        throw new QuantityKitConversionError(
          'CONVERSION_LIMIT_EXCEEDED',
          `Catalog composition exceeds the ${key} limit of ${limit}.`,
        )
      combined.push(definition)
    }
  }
  // The registry validates each untrusted definition in the combined lists.
  return combined as NonNullable<UnitRegistryOptions[Key]>
}

function invalidCatalog(message: string): QuantityKitConversionError {
  return new QuantityKitConversionError('INVALID_REGISTRY', message)
}
