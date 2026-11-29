import type { UnitRegistry } from '../registry/types.js'
import { accelerationCatalog } from './acceleration.js'
import { additionalSiCatalog } from './additional-si.js'
import { angleCatalog } from './angle.js'
import { areaCatalog } from './area.js'
import { countCatalog } from './count.js'
import { buildCatalogRegistry } from './create-catalog-registry.js'
import { currencyCatalog } from './currency.js'
import { dataTransferRateCatalog } from './data-transfer-rate.js'
import { densityCatalog } from './density.js'
import { digitalStorageCatalog } from './digital-storage.js'
import { durationCatalog } from './duration.js'
import { energyCatalog } from './energy.js'
import { forceCatalog } from './force.js'
import { frequencyCatalog } from './frequency.js'
import { fuelCatalog } from './fuel.js'
import { lengthCatalog } from './length.js'
import { massCatalog } from './mass.js'
import { powerCatalog } from './power.js'
import { pressureCatalog } from './pressure.js'
import { speedCatalog } from './speed.js'
import { temperatureCatalog } from './temperature.js'
import type { CatalogRegistryOptions, UnitCatalog } from './types.js'
import { volumeCatalog } from './volume.js'

export const standardCatalogs: readonly UnitCatalog[] =
  /* @__PURE__ */ Object.freeze([
    accelerationCatalog,
    additionalSiCatalog,
    angleCatalog,
    areaCatalog,
    countCatalog,
    currencyCatalog,
    dataTransferRateCatalog,
    densityCatalog,
    digitalStorageCatalog,
    durationCatalog,
    energyCatalog,
    forceCatalog,
    frequencyCatalog,
    fuelCatalog,
    lengthCatalog,
    massCatalog,
    powerCatalog,
    pressureCatalog,
    speedCatalog,
    temperatureCatalog,
    volumeCatalog,
  ])

export function createStandardRegistry(
  options?: CatalogRegistryOptions,
): UnitRegistry {
  return buildCatalogRegistry(options, standardCatalogs)
}
