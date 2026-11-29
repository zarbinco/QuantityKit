import type { UnitRegistryOptions } from '../registry/types.js'

export interface UnitCatalog extends UnitRegistryOptions {
  readonly id: string
  readonly dependencies?: readonly UnitCatalog[]
}

export interface CatalogRegistryOptions extends UnitRegistryOptions {
  readonly catalogs?: readonly UnitCatalog[]
}
