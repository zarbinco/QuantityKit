import { defineCatalog } from './definition.js'
import { informationUnits } from './information-units.js'

const { referenceUnit, units, aliases } = /* @__PURE__ */ informationUnits(
  'digital-storage',
  false,
)

export const digitalStorageCatalog = /* @__PURE__ */ defineCatalog({
  id: 'digital-storage',
  quantityKinds: [{ id: 'digital-storage', dimension: {} }],
  groups: [
    { id: 'digital-storage', quantityKind: 'digital-storage', referenceUnit },
  ],
  units,
  aliases,
})
