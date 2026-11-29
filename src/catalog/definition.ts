import type { UnitCatalog } from './types.js'

export type { UnitCatalog } from './types.js'

// Built-in definitions are authored data. Dependencies keep their catalog identity across compositions.
export function defineCatalog(catalog: UnitCatalog): UnitCatalog {
  const { dependencies, ...definitions } = catalog
  return Object.freeze({
    ...freezeData(definitions),
    ...(dependencies === undefined
      ? {}
      : { dependencies: Object.freeze([...dependencies]) }),
  })
}

function freezeData<T>(value: T): T {
  if (Array.isArray(value)) return Object.freeze(value.map(freezeData)) as T
  if (typeof value !== 'object' || value === null) return value
  return Object.freeze(
    Object.fromEntries(
      Object.entries(value).map(([key, item]: [string, unknown]) => [
        key,
        freezeData(item),
      ]),
    ),
  ) as T
}
