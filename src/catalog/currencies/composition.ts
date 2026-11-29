import type { UnitCatalog } from '../types.js'

// Only catalogs created by the currency factories receive these identity markers.
const currencySelections = /* @__PURE__ */ new WeakMap<
  object,
  readonly UnitCatalog[]
>()
const officialIrrAliases = /* @__PURE__ */ new WeakMap<object, object>()
const legacyIrrProfiles = /* @__PURE__ */ new WeakSet<object>()

export function rememberCurrencySelection(catalog: UnitCatalog): UnitCatalog {
  currencySelections.set(catalog, catalog.dependencies ?? [])
  return catalog
}

export function equivalentCurrencySelections(
  left: object,
  right: object,
): boolean {
  const first = currencySelections.get(left)
  const second = currencySelections.get(right)
  return (
    first !== undefined &&
    second !== undefined &&
    first.length === second.length &&
    first.every((definition, index) => definition === second[index])
  )
}

export function rememberOfficialIrrCatalog(catalog: UnitCatalog): UnitCatalog {
  const alias = catalog.aliases?.find(
    ([externalId, unit]) => externalId === 'IRR' && unit === 'currency.irr',
  )
  if (alias !== undefined) officialIrrAliases.set(catalog, alias)
  return catalog
}

export function isOfficialIrrAlias(catalog: object, alias: unknown): boolean {
  const officialAlias = officialIrrAliases.get(catalog)
  return officialAlias !== undefined && officialAlias === alias
}

export function rememberLegacyIrrProfile(catalog: UnitCatalog): UnitCatalog {
  legacyIrrProfiles.add(catalog)
  return catalog
}

export function usesLegacyIrrAlias(catalog: object): boolean {
  return legacyIrrProfiles.has(catalog)
}
