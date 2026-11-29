/* global window, document, performance */

import Alpine from 'alpinejs'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { createPackagingCatalog } from '@zarbinco/quantity-kit/catalog/count'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const registry = createStandardRegistry({
  catalogs: [
    createPackagingCatalog({
      product: 'browser',
      unitId: 'packaging.browser-carton',
    }),
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
  ],
})
const kit = createQuantityKit({
  registry,
  locale: 'fa-IR',
  unitAliases: [
    [25, 'mass.kilogram'],
    ['25', 'mass.gram'],
  ],
})
const formatter = createQuantityFormatter({ kit })
Alpine.plugin(createQuantityPlugin({ kit, formatter }))
Alpine.plugin(createQuantityPlugin({ kit, magicName: 'numbers' }))

const state = Alpine.reactive({
  amount: '10',
  unit: 'g',
  settings: { locale: 'fa-IR', numberStyle: 'words', mode: 'preserve' },
  exact: { numerator: '3', denominator: '2' },
  code: { scheme: 'ucum', code: 'g' },
  packaging: {
    mode: 'target',
    to: 'piece',
    locale: 'en-US',
    context: {
      relationship: 'packaging-browser',
      parameters: [
        { name: 'pieces-per-package', value: '24', exactness: 'exact' },
      ],
    },
  },
  spell: '1250000',
  second: '20',
  plain: '',
  show: true,
  rows: [
    { id: 'a', amount: '1', unit: 'kg', locale: 'en-US' },
    { id: 'b', amount: '5', unit: 'g', locale: 'fa-IR' },
  ],
})
Alpine.data('quantityForm', () => ({ state }))

function captureRegistration() {
  let access
  createQuantityPlugin({ kit, formatter })({
    magic(_name, factory) {
      access = factory
    },
  })
  return access
}

async function benchmark() {
  const access = captureRegistration()
  const magic = access()
  const workloads = [
    ['Plugin creation and host registration', () => captureRegistration()],
    ['Magic accessor', () => access()],
    [
      'Core Persian monetary words',
      () =>
        formatter.inspectQuantity('1250000', 'TOMAN', { numberStyle: 'words' }),
    ],
    ['Adapter Persian monetary words', () => magic.words('1250000', 'TOMAN')],
    [
      'Adapter English monetary words',
      () => magic.words('1250000', 'USD', { locale: 'en-US' }),
    ],
    [
      'Adapter changing units',
      (i) => magic.words('1500', i % 2 === 0 ? 'g' : 'kg'),
    ],
    [
      'Adapter mixed mass',
      () => magic.words('1500', 'g', { mode: 'mixed', units: ['kg', 'g'] }),
    ],
    ['Adapter compact amount', () => magic.compact('1250000', 'TOMAN')],
    ['Adapter empty input', () => magic.words('', 'TOMAN')],
    ['Adapter incomplete input', () => magic.words('12.', 'TOMAN')],
    ['Adapter invalid input', () => magic.words('abc', 'TOMAN')],
    [
      'Adapter large exact input',
      () => magic.digits('123456789012345678901234567890', 'g'),
    ],
    [
      'Adapter two independent amounts',
      () => [magic.words('1500', 'TOMAN'), magic.digits('2', 'kg')],
    ],
  ]
  function measureDirect([name, operation]) {
    const iterations = 500
    for (let i = 0; i < 100; i++) operation(i)
    const samples = Array.from({ length: 5 }, () => {
      const started = performance.now()
      for (let i = 0; i < iterations; i++) operation(i)
      return ((performance.now() - started) * 1000) / iterations
    }).sort((a, b) => a - b)
    return { name, iterations, warmup: 100, rounds: 5, medianUs: samples[2] }
  }
  state.settings = { locale: 'fa-IR', numberStyle: 'words', mode: 'preserve' }
  state.unit = 'TOMAN'
  state.amount = '1250000'
  const typed = [
    '',
    '1',
    '12',
    '125',
    '1250',
    '12500',
    '125000',
    '1250000',
    '12.',
    'abc',
  ]
  const plainOutput = document.querySelector('#benchmark-plain')
  const formattedOutput = document.querySelector('#output')
  const secondaryOutput = document.querySelector('#secondary')
  const directOutput = document.createElement('output')
  const reactiveWorkloads = [
    [
      'Alpine state, nextTick, and plain DOM text',
      (i) => {
        state.plain = typed[i % typed.length]
        return plainOutput
      },
    ],
    [
      'Alpine unit changes and DOM text',
      (i) => {
        state.unit = i % 2 ? 'IRR' : 'TOMAN'
        return formattedOutput
      },
    ],
    [
      'Alpine typing with formatting and validation',
      (i) => {
        state.amount = typed[i % typed.length]
        return formattedOutput
      },
    ],
    [
      'Alpine two independent input updates',
      (i) => {
        const value = typed[i % typed.length]
        state.amount = value
        state.second = value
        return secondaryOutput
      },
    ],
  ]
  workloads.push([
    'Direct detached DOM text write and read',
    (i) => {
      directOutput.textContent = typed[i % typed.length]
      return directOutput.textContent
    },
  ])
  const medians = workloads.map(measureDirect)
  for (const [name, update] of reactiveWorkloads) {
    const measure = async (i) => {
      const output = update(i)
      await Alpine.nextTick()
      return output.textContent
    }
    for (let i = 0; i < 10; i++) await measure(i)
    const samples = []
    for (let batch = 0; batch < 5; batch++) {
      const started = performance.now()
      for (let i = 0; i < 30; i++) await measure(i)
      samples.push(((performance.now() - started) * 1000) / 30)
    }
    samples.sort((a, b) => a - b)
    medians.push({
      name,
      iterations: 30,
      warmup: 10,
      rounds: 5,
      medianUs: samples[2],
    })
  }
  return medians
}

window.quantityFixture = { state, alpineVersion: Alpine.version, benchmark }
Alpine.start()
