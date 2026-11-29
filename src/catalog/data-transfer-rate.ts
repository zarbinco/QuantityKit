import { defineCatalog } from './definition.js'
import { informationUnits } from './information-units.js'

const { referenceUnit, units, aliases } = /* @__PURE__ */ informationUnits(
  'data-transfer-rate',
  true,
)

export const dataTransferRateCatalog = /* @__PURE__ */ defineCatalog({
  id: 'data-transfer-rate',
  quantityKinds: [{ id: 'data-transfer-rate', dimension: { time: -1 } }],
  groups: [
    {
      id: 'data-transfer-rate',
      quantityKind: 'data-transfer-rate',
      referenceUnit,
    },
  ],
  units,
  aliases,
})
