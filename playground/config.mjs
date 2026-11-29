import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { createPackagingCatalog } from '@zarbinco/quantity-kit/catalog/count'
import {
  createCurrencyExchangeRelationship,
  createIranianRialTomanCatalog,
} from '@zarbinco/quantity-kit/catalog/currency'
import { densityBridgeCatalog } from '@zarbinco/quantity-kit/catalog/density'
import { createUnitLocalizer } from '@zarbinco/quantity-kit/catalog/localization'
import {
  createQuantityFormatter,
  STANDARD_DISPLAY_PREFERENCES,
} from '@zarbinco/quantity-kit/formatting'

const carton = 'inventory.carton'
const packaging = createPackagingCatalog({ product: 'stock', unitId: carton })
const packageRelationship = packaging.relationships[0]
const densityRelationship = densityBridgeCatalog.relationships[0]
const exchange = createCurrencyExchangeRelationship({
  sourceCurrency: 'USD',
  targetCurrency: 'EUR',
  reversible: true,
})

const registry = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
    densityBridgeCatalog,
    packaging,
  ],
  relationships: [exchange],
})
export const kit = createQuantityKit({
  registry,
  unitAliases: [[25, 'mass.kilogram']],
})
const unitLocalizer = createUnitLocalizer([
  { unit: carton, locale: 'en-US', long: { one: 'carton', other: 'cartons' } },
  { unit: carton, locale: 'en-GB', long: { one: 'carton', other: 'cartons' } },
  { unit: carton, locale: 'fa-IR', long: { other: 'کارتن' } },
])
export const formatter = createQuantityFormatter({ kit, unitLocalizer })

const externalUnits = [
  { id: '@database', label: 'Database ID 25 · kilogram', reference: 25 },
  { id: '@legacy-rial', label: 'Legacy IRR · rial', reference: 'IRR' },
  { id: '@toman', label: 'TOMAN · toman', reference: 'TOMAN' },
]

const aliases = {
  label: 'Configured aliases',
  units: externalUnits.map(({ id, label }) => ({ id, label })),
}

function unitReference(id) {
  return externalUnits.find((alias) => alias.id === id)?.reference ?? id
}

const defaultState = {
  operation: 'quantity',
  value: '1500',
  inputLocale: '',
  sourceUnit: 'mass.gram',
  locale: 'en-US',
  mode: 'target',
  targetUnit: 'mass.kilogram',
  chain: '',
  preference: '',
  showZeroParts: false,
  numberStyle: 'both',
  unitDisplay: 'long',
  numberingSystem: 'locale',
  grouping: true,
  fractionDisplay: 'decimal',
  decimalStyle: 'digits',
  largeNumberPolicy: 'error',
  decimalPlaces: '',
  roundingMode: '',
  trailingZeros: 'trim',
  compactOverflow: 'standard',
  packageSize: '24',
  exchangeRate: '0.92',
  quoteSource: 'Playground example quote',
  quoteDate: '',
  density: '0.8',
  densityUnit: 'density.kilogram-per-liter',
}

export const presets = [
  ['spell', 'Number to words', { operation: 'number', value: '1234567.89' }],
  [
    'persian-toman',
    'Persian toman amount',
    {
      value: '۱۲٬۳۴۵',
      inputLocale: 'fa-IR',
      sourceUnit: '@toman',
      locale: 'fa-IR',
      mode: 'preserve',
      numberStyle: 'words',
    },
  ],
  [
    'legacy-rial',
    'Legacy rial to toman',
    {
      value: '10000',
      sourceUnit: '@legacy-rial',
      targetUnit: 'currency.toman',
      locale: 'fa-IR',
      numberStyle: 'words',
    },
  ],
  [
    'mixed-rial',
    'Mixed rial and toman',
    {
      value: '15',
      sourceUnit: '@legacy-rial',
      locale: 'fa-IR',
      mode: 'mixed',
      chain: 'currency.toman, currency.rial',
      numberStyle: 'words',
    },
  ],
  ['mass-target', 'Gram to kilogram', {}],
  [
    'mass-mixed',
    'Mixed mass units',
    {
      value: '1500.125',
      mode: 'mixed',
      chain: 'mass.kilogram, mass.gram, mass.milligram',
      numberStyle: 'digits',
    },
  ],
  [
    'distance-auto',
    'Automatic distance units',
    {
      value: '1250',
      sourceUnit: 'length.meter',
      locale: 'en-GB',
      mode: 'auto',
      numberStyle: 'digits',
    },
  ],
  [
    'volume-mixed',
    'Liters and milliliters',
    {
      value: '3250',
      sourceUnit: 'volume.milliliter',
      mode: 'mixed',
      chain: 'volume.liter, volume.milliliter',
      numberStyle: 'digits',
    },
  ],
  [
    'duration-mixed',
    'Mixed duration',
    {
      value: '3665',
      sourceUnit: 'duration.second',
      mode: 'mixed',
      chain: 'duration.hour, duration.minute, duration.second',
      numberStyle: 'digits',
    },
  ],
  [
    'temperature',
    'Celsius to Fahrenheit',
    {
      value: '20',
      sourceUnit: 'temperature.celsius',
      targetUnit: 'temperature.fahrenheit',
      unitDisplay: 'symbol',
      numberStyle: 'digits',
    },
  ],
  [
    'digital',
    'Decimal and binary storage',
    {
      value: '1',
      sourceUnit: 'digital-storage.gigabyte',
      targetUnit: 'digital-storage.gibibyte',
      numberStyle: 'digits',
      decimalPlaces: '6',
      roundingMode: 'half-even',
    },
  ],
  [
    'fraction',
    'Natural fractions',
    {
      value: '1/2',
      sourceUnit: 'mass.kilogram',
      mode: 'preserve',
      numberStyle: 'words',
      decimalStyle: 'natural',
    },
  ],
  [
    'compact',
    'Compact monetary amount',
    {
      value: '1234567',
      sourceUnit: '@toman',
      locale: 'fa-IR',
      mode: 'preserve',
      numberStyle: 'compact',
      decimalPlaces: '2',
      roundingMode: 'half-even',
    },
  ],
  [
    'large',
    'Very large integer',
    { operation: 'number', value: '1e75', largeNumberPolicy: 'power-sum' },
  ],
  [
    'database',
    'Custom database unit ID',
    {
      value: '2',
      sourceUnit: '@database',
      mode: 'preserve',
      numberStyle: 'digits',
    },
  ],
  [
    'packaging',
    'Context-dependent packaging',
    {
      value: '3',
      sourceUnit: carton,
      targetUnit: 'count.piece',
      numberStyle: 'digits',
    },
  ],
  [
    'exchange',
    'Caller-provided currency exchange',
    {
      value: '100',
      sourceUnit: 'currency.usd',
      targetUnit: 'currency.eur',
      numberStyle: 'digits',
    },
  ],
  [
    'density',
    'Density-based conversion',
    {
      value: '2',
      sourceUnit: 'mass.kilogram',
      targetUnit: 'volume.liter',
      numberStyle: 'digits',
    },
  ],
]

export const defaultPreset = 'mass-target'
export const preferences = Object.keys(STANDARD_DISPLAY_PREFERENCES)
export const locales = [
  ['en-US', 'English (US)'],
  ['en-GB', 'English (UK)'],
  ['fa-IR', 'Persian (Iran)'],
]

export function presetState(id) {
  return { ...defaultState, ...presets.find(([key]) => key === id)?.[2] }
}

const familyNames = {
  'absolute-temperature': 'Temperature',
  currency: 'Currency',
  'digital-storage': 'Digital storage',
  'data-transfer-rate': 'Data transfer rate',
  'fuel-economy': 'Fuel economy',
  'fuel-consumption': 'Fuel consumption',
  'temperature-difference': 'Temperature difference',
}

function familyName(id) {
  return (
    familyNames[id] ??
    `${id[0].toUpperCase()}${id.slice(1).replaceAll('-', ' ')}`
  )
}

const searchIndex = new Map()
const unitsById = new Map()
for (const unit of registry.listUnits()) {
  unitsById.set(unit.id, unit)
  const family = familyName(unit.quantityKind)
  const names = locales.map(([locale]) =>
    unitLocalizer.getUnitLocalization(unit.id, locale),
  )
  const searchable = [unit.id, unit.symbol, family, unit.group]
  for (const name of names) {
    if (name) searchable.push(...Object.values(name.long), name.symbol)
  }
  const entry = {
    id: unit.id,
    group: unit.group,
    label: [
      names[0]?.long.one ?? names[0]?.long.other ?? unit.id,
      unit.symbol,
      unit.id,
    ]
      .filter((label, index, items) => label && items.indexOf(label) === index)
      .join(' · '),
    search: searchable.filter(Boolean).join(' ').toLowerCase(),
  }
  if (!searchIndex.has(family)) searchIndex.set(family, [])
  searchIndex.get(family).push(entry)
}

const indexedFamilies = [...searchIndex].sort(([a], [b]) => a.localeCompare(b))

export function filterFamilies(query, group) {
  const terms = query.toLowerCase().trim().split(/\s+/u).filter(Boolean)
  const aliasUnits = aliases.units.filter(({ label }) =>
    terms.every((term) => label.toLowerCase().includes(term)),
  )
  const matches = [{ ...aliases, units: group ? [] : aliasUnits }]
  for (const [label, units] of indexedFamilies) {
    const found = units.filter(
      (unit) =>
        (!group || unit.group === group) &&
        terms.every((term) => unit.search.includes(term)),
    )
    if (found.length) matches.push({ label, units: found })
  }
  return matches.filter(({ units }) => units.length > 0)
}

export function selectedUnit(id) {
  const alias = aliases.units.find((entry) => entry.id === id)
  if (alias) return alias
  for (const [, units] of indexedFamilies) {
    const unit = units.find((entry) => entry.id === id)
    if (unit) return unit
  }
  return undefined
}

export function unitGroup(id) {
  if (id.startsWith('@')) return kit.resolveUnit(unitReference(id)).group
  return unitsById.get(id)?.group
}

const contextRules = [
  {
    kind: 'packaging',
    id: packageRelationship.id,
    groups: [packageRelationship.sourceGroup, packageRelationship.targetGroup],
    parameter: (state) => ({
      name: 'pieces-per-package',
      value: state.packageSize,
      exactness: 'exact',
    }),
  },
  {
    kind: 'exchange',
    id: exchange.id,
    groups: [exchange.sourceGroup, exchange.targetGroup],
    parameter: (state) => ({
      name: 'rate',
      value: state.exchangeRate,
      exactness: 'approximate',
      provenance: {
        ...(state.quoteSource && { source: state.quoteSource }),
        ...(state.quoteDate && { effectiveAt: state.quoteDate }),
      },
    }),
  },
  {
    kind: 'density',
    id: densityRelationship.id,
    groups: [densityRelationship.sourceGroup, densityRelationship.targetGroup],
    parameter: (state) => ({
      name: 'density',
      value: state.density,
      unit: state.densityUnit,
      exactness: 'exact',
    }),
  },
]

export function contextRule(state) {
  if (state.operation !== 'quantity' || state.mode !== 'target')
    return undefined
  const from = unitGroup(state.sourceUnit)
  const to = unitGroup(state.targetUnit)
  return contextRules.find(
    ({ groups: [a, b] }) =>
      (a === from && b === to) || (b === from && a === to),
  )
}

export function makeRequest(state) {
  const numberOnly = state.operation === 'number'
  const options = { locale: state.locale }
  if (state.inputLocale) options.inputLocale = state.inputLocale
  if (state.decimalPlaces !== '') {
    options.decimalPlaces = /^\d{1,4}$/u.test(state.decimalPlaces)
      ? Number(state.decimalPlaces)
      : state.decimalPlaces
    if (state.roundingMode) options.roundingMode = state.roundingMode
  }
  if (state.trailingZeros !== 'trim' && state.decimalPlaces === '') {
    options.trailingZeros = state.trailingZeros
  }

  const words =
    numberOnly || state.numberStyle === 'words' || state.numberStyle === 'both'
  if (words) {
    options.decimalStyle = state.decimalStyle
    options.largeNumberPolicy = state.largeNumberPolicy
  }
  if (numberOnly) return { value: state.value, options, numberOnly }

  options.mode = state.mode
  options.numberStyle = state.numberStyle
  options.unitDisplay = state.unitDisplay
  if (state.numberStyle !== 'words') {
    options.numberingSystem = state.numberingSystem
    options.grouping = state.grouping
    if (state.numberStyle !== 'compact')
      options.fractionDisplay = state.fractionDisplay
  }
  if (state.numberStyle === 'compact')
    options.compactOverflow = state.compactOverflow
  if (state.mode === 'target') {
    if (state.targetUnit) options.to = unitReference(state.targetUnit)
    const rule = contextRule(state)
    if (rule) {
      options.relationship = rule.id
      options.context = {
        relationship: rule.id,
        parameters: [rule.parameter(state)],
      }
    }
  }
  if (state.mode === 'mixed') {
    if (state.chain.trim())
      options.units = state.chain.split(',').map((unit) => unit.trim())
    if (state.showZeroParts) options.showZeroParts = true
  }
  if (state.mode === 'auto' && state.preference)
    options.preference = state.preference

  return {
    value: state.value,
    unit: unitReference(state.sourceUnit),
    options,
    numberOnly,
  }
}

export function inspect(api, { value, unit, options, numberOnly }) {
  return numberOnly
    ? api.inspectNumber(value, options)
    : api.inspect(value, unit, options)
}

export function exampleCode({ value, unit, options, numberOnly }) {
  const operation = numberOnly
    ? 'kit.spellNumberDetailed'
    : 'formatter.formatQuantityDetailed'
  const values = numberOnly ? [value, options] : [value, unit, options]
  const args = values.map(
    (argument) =>
      `  ${JSON.stringify(argument, null, 2).replaceAll('\n', '\n  ')}`,
  )
  return `${operation}(\n${args.join(',\n')}\n)`
}
