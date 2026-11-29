/* global window */

import Alpine from '@alpinejs/csp'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'

const kit = createQuantityKit({ locale: 'fa-IR' })
Alpine.plugin(createQuantityPlugin({ kit }))
Alpine.data('amountInWords', () => ({
  amount: '10',
  get words() {
    return this.$quantity.spell(this.amount)
  },
}))
window.quantityCspVersion = Alpine.version
Alpine.start()
