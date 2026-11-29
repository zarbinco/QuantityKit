import { defineCatalog } from '../definition.js'

export const currencyQuantityKind = 'currency'

export const currencyBasisCatalog = /* @__PURE__ */ defineCatalog({
  id: 'currency-basis',
  quantityKinds: [{ id: currencyQuantityKind, dimension: {} }],
})
