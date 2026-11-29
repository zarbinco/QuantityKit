import { convertWithRegistry } from '../conversion/convert.js'
import { QuantityKitConversionError } from '../conversion/errors.js'
import type { LocaleDefinition } from '../locales/types.js'
import type { NumericInput } from '../numeric/types.js'
import {
  requireUnitRegistry,
  resolveRegistryUnit,
} from '../registry/registry.js'
import type {
  ConversionResult,
  ConversionSettings,
  ExternalUnitId,
  RegisteredUnit,
  UnitReference,
  UnitRegistry,
} from '../registry/types.js'
import { isCanonicalUnitId } from '../registry/unit-id.js'
import { createSpellingOperations } from '../spelling/spelling.js'
import type { SpellingOperations } from '../spelling/types.js'
import { QuantityKitConfigurationError } from './configuration-error.js'

export type { ExternalUnitId } from '../registry/types.js'

export interface QuantityKitOptions {
  readonly locale?: string
  readonly registry?: UnitRegistry
  readonly locales?: readonly LocaleDefinition[]
  readonly unitAliases?: readonly (readonly [
    externalId: ExternalUnitId,
    canonicalUnitId: string,
  ])[]
}

export interface QuantityKit extends SpellingOperations {
  readonly locale: string
  readonly getUnitAlias: (externalId: ExternalUnitId) => string | undefined
  readonly resolveUnit: (reference: UnitReference) => RegisteredUnit
  readonly convert: (
    input: NumericInput,
    from: UnitReference,
    to: UnitReference,
    options?: ConversionSettings,
  ) => ConversionResult
}

const quantityKits = /* @__PURE__ */ new WeakSet<object>()

export function isConfiguredQuantityKit(value: unknown): value is QuantityKit {
  return typeof value === 'object' && value !== null && quantityKits.has(value)
}

export function createQuantityKit(
  options: QuantityKitOptions = {},
): QuantityKit {
  if (
    typeof options !== 'object' ||
    options === null ||
    Array.isArray(options)
  ) {
    throw new QuantityKitConfigurationError(
      'INVALID_OPTIONS',
      'QuantityKit options must be an object with named settings.',
    )
  }

  const locale = readLocale(
    Object.prototype.hasOwnProperty.call(options, 'locale')
      ? options.locale
      : undefined,
  )
  const aliases = readUnitAliases(
    Object.prototype.hasOwnProperty.call(options, 'unitAliases')
      ? options.unitAliases
      : undefined,
  )
  const localeDefinitions = Object.getOwnPropertyDescriptor(options, 'locales')
  if (
    localeDefinitions &&
    !Object.prototype.hasOwnProperty.call(localeDefinitions, 'value')
  ) {
    throw new QuantityKitConfigurationError(
      'INVALID_OPTIONS',
      'The locales option must be a data property.',
    )
  }
  const spelling = createSpellingOperations(locale, localeDefinitions?.value)
  const registrySetting = Object.getOwnPropertyDescriptor(options, 'registry')
  if (
    registrySetting &&
    !Object.prototype.hasOwnProperty.call(registrySetting, 'value')
  ) {
    throw new QuantityKitConversionError(
      'INVALID_REGISTRY',
      'The registry option must be a data property.',
    )
  }
  const registry =
    registrySetting?.value === undefined
      ? undefined
      : requireUnitRegistry(registrySetting.value)
  if (registry !== undefined) checkRegistryAliases(registry, aliases)
  const getUnitAlias = (externalId: ExternalUnitId) => aliases.get(externalId)

  const kit = Object.freeze<QuantityKit>({
    locale,
    getUnitAlias,
    resolveUnit: (reference) =>
      resolveRegistryUnit(
        configuredRegistry(registry),
        reference,
        getUnitAlias,
      ),
    convert: (input, from, to, settings) =>
      convertWithRegistry(
        configuredRegistry(registry),
        input,
        from,
        to,
        settings,
        getUnitAlias,
      ),
    ...spelling,
  })
  quantityKits.add(kit)
  return kit
}

function configuredRegistry(registry: UnitRegistry | undefined): UnitRegistry {
  if (registry === undefined) {
    throw new QuantityKitConversionError(
      'REGISTRY_REQUIRED',
      'Configure a unit registry to resolve or convert units.',
    )
  }
  return registry
}

function checkRegistryAliases(
  registry: UnitRegistry,
  aliases: ReadonlyMap<ExternalUnitId, string>,
): void {
  for (const [alias, target] of aliases) {
    const unit = typeof alias === 'string' ? registry.getUnit(alias) : undefined
    const existing = unit?.id ?? registry.getAlias(alias)
    if (existing !== undefined && existing !== target) {
      throw new QuantityKitConversionError(
        'AMBIGUOUS_UNIT',
        'An instance alias conflicts with a canonical unit or registry alias.',
      )
    }
  }
}

function readLocale(value: unknown): string {
  if (value === undefined) return 'en-US'

  if (typeof value === 'string') {
    try {
      // A valid string input produces exactly one canonical locale identifier.
      return Intl.getCanonicalLocales(value).join('')
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
    }
  }

  throw new QuantityKitConfigurationError(
    'INVALID_LOCALE',
    'Locale must be a valid Unicode locale identifier.',
  )
}

function readUnitAliases(value: unknown): ReadonlyMap<ExternalUnitId, string> {
  const aliases = new Map<ExternalUnitId, string>()
  if (value === undefined) return aliases

  if (!Array.isArray(value)) {
    throw new QuantityKitConfigurationError(
      'INVALID_UNIT_ALIASES',
      'Unit aliases must be an array of pairs.',
    )
  }

  const entries: readonly unknown[] = value
  for (const [index, entry] of entries.entries()) {
    if (!Array.isArray(entry) || entry.length !== 2) {
      throw new QuantityKitConfigurationError(
        'INVALID_UNIT_ALIAS',
        `Unit alias at index ${index} must be a pair.`,
      )
    }

    const [externalId, canonicalUnitId] = entry as readonly unknown[]
    if (!isExternalUnitId(externalId)) {
      throw new QuantityKitConfigurationError(
        'INVALID_UNIT_ALIAS',
        `Unit alias at index ${index} must have a non-blank string or safe integer as its external ID.`,
      )
    }
    if (
      typeof canonicalUnitId !== 'string' ||
      !isCanonicalUnitId(canonicalUnitId)
    ) {
      throw new QuantityKitConfigurationError(
        'INVALID_UNIT_ALIAS',
        `Unit alias at index ${index} must point to a canonical unit ID.`,
      )
    }
    if (aliases.has(externalId)) {
      throw new QuantityKitConfigurationError(
        'DUPLICATE_UNIT_ALIAS',
        `Unit alias at index ${index} repeats an external ID.`,
      )
    }

    aliases.set(externalId, canonicalUnitId)
  }

  return aliases
}

function isExternalUnitId(value: unknown): value is ExternalUnitId {
  return typeof value === 'string'
    ? value.trim().length > 0
    : typeof value === 'number' && Number.isSafeInteger(value)
}
