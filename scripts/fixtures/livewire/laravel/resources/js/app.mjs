/* global document, window */

import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'
import {
  Alpine,
  Livewire,
} from '../../vendor/livewire/livewire/dist/livewire.esm.js'

const iranian = createIranianRialTomanCatalog({
  aliases: true,
  legacyIrrAlias: true,
})
const registry = createCatalogRegistry({ catalogs: [iranian] })
const kit = createQuantityKit({ registry, locale: 'fa-IR' })
const formatter = createQuantityFormatter({ kit })

Alpine.plugin(createQuantityPlugin({ kit, formatter }))

document.addEventListener('alpine:init', () => {
  window.quantityKitAlpineStarts = (window.quantityKitAlpineStarts ?? 0) + 1
})
Livewire.start()
window.quantityKitFixture = {
  hostAlpine: window.Alpine === Alpine,
  alpineVersion: Alpine.version,
}
