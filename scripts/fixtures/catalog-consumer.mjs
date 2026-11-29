import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import {
  convert,
  createCompoundUnit,
  createPrefixedUnit,
  createQuantityKit,
  resolveUnit,
  toDecimalString,
} from '@zarbinco/quantity-kit'
import {
  createQuantityPlugin,
  QuantityKitAlpineError,
} from '@zarbinco/quantity-kit/alpine'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { areaCatalog } from '@zarbinco/quantity-kit/catalog/area'
import {
  createCurrencyCatalog,
  createIranianRialTomanCatalog,
  iranianRialTomanCatalog,
} from '@zarbinco/quantity-kit/catalog/currency'
import { getCurrencyMetadata } from '@zarbinco/quantity-kit/catalog/currency-metadata'
import { lengthCatalog } from '@zarbinco/quantity-kit/catalog/length'
import {
  createUnitLocalizer,
  getUnitName,
} from '@zarbinco/quantity-kit/catalog/localization'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import {
  createCustomQuantityFormatter,
  createQuantityFormatter,
} from '@zarbinco/quantity-kit/formatting'

const registry = createCatalogRegistry({
  catalogs: [massCatalog, lengthCatalog, areaCatalog],
})
assert.equal(resolveUnit('g', { registry }).id, 'mass.gram')
assert.equal(
  toDecimalString(convert(1500, 'g', 'kg', { registry }).value),
  '1.5',
)
assert.equal(
  createQuantityKit({ registry }).resolveUnit('kg').id,
  'mass.kilogram',
)

const kilogram = registry.getUnit('mass.kilogram')
assert.ok(kilogram)
const prefixed = createPrefixedUnit(
  registry,
  'mass.gram',
  { system: 'si', symbol: 'q' },
  { id: 'mass.sample-quectogram' },
)
assert.ok(prefixed)
const squareMeter = registry.getUnit('area.square-meter')
assert.ok(squareMeter)
const compound = createCompoundUnit(registry, {
  id: 'area.sample-square-centimeter',
  quantityKind: squareMeter.quantityKind,
  group: squareMeter.group,
  factors: [{ unit: 'length.centimeter', exponent: 2 }],
})
assert.equal(
  toDecimalString(
    convert(1, 'area.square-meter', compound.id, {
      registry: registry.extend({ units: [compound] }),
    }).value,
  ),
  '10000',
)

const standard = createStandardRegistry({ catalogs: [iranianRialTomanCatalog] })
assert.equal(
  toDecimalString(convert(1500, 'g', 'kg', { registry: standard }).value),
  '1.5',
)
assert.equal(
  toDecimalString(
    convert(15, 'currency.rial', 'currency.toman', { registry: standard })
      .value,
  ),
  '1.5',
)
const usdMetadata = getCurrencyMetadata('USD')
assert.ok(usdMetadata)
assert.equal(usdMetadata.displayDecimalPlaces, 2)
assert.equal(getCurrencyMetadata('IRR')?.displayDecimalPlaces, 0)
assert.equal(getCurrencyMetadata('XAU')?.displayDecimalPlaces, null)
assert.equal(getCurrencyMetadata('AUD')?.numericCode, '036')
assert.equal('minorUnitExponent' in usdMetadata, false)
assert.ok(Object.isFrozen(usdMetadata))
assert.deepEqual(JSON.parse(JSON.stringify(usdMetadata)), usdMetadata)
assert.equal(
  getUnitName('length.meter', { locale: 'en-GB', value: '2' }),
  'metres',
)
assert.equal(
  getUnitName('mass.kilogram', { locale: 'fa-IR', value: '2' }),
  'کیلوگرم',
)

const selectedCurrencies = createCatalogRegistry({
  catalogs: [
    createCurrencyCatalog(['USD', 'AZN']),
    createCurrencyCatalog(['AZN', 'USD', 'AZN']),
  ],
})
assert.equal(
  resolveUnit('AZN', { registry: selectedCurrencies }).id,
  'currency.azn',
)
assert.equal(getCurrencyMetadata('AZN')?.numericCode, '944')

const legacy = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
  ],
})
assert.equal(
  toDecimalString(convert(15, 'IRR', 'TOMAN', { registry: legacy }).value),
  '1.5',
)
assert.equal(standard.resolveUnit('IRR').id, 'currency.irr')
assert.equal(
  legacy.resolveUnit({ scheme: 'iso-4217', code: 'IRR' }).id,
  'currency.irr',
)

const quettagram = createPrefixedUnit(
  registry,
  'mass.gram',
  { system: 'si', symbol: 'Q' },
  { id: 'mass.quettagram' },
)
assert.equal(
  getUnitName(quettagram.id, { locale: 'en-GB', value: '2' }),
  'quettagrams',
)
assert.equal(getUnitName(quettagram.id, { display: 'symbol' }), 'Qg')
assert.equal(
  getUnitName(quettagram.id, { locale: 'en-GB', display: 'short', value: '2' }),
  'quettagrams',
)
assert.equal(
  getUnitName(quettagram.id, { locale: 'de-DE', fallback: 'symbol' }),
  'Qg',
)

const formatter = createQuantityFormatter({
  kit: createQuantityKit({ registry: legacy, locale: 'fa-IR' }),
})
assert.equal(
  formatter.formatQuantity(10_000, 'IRR', {
    mode: 'target',
    to: 'TOMAN',
    numberStyle: 'words',
  }),
  'هزار تومان',
)
const split = formatter.decomposeQuantity('1999.6', 'g', {
  units: ['kg', 'g'],
  decimalPlaces: 0,
  roundingMode: 'half-up',
})
assert.deepEqual(split.displayParts, [
  { unit: 'mass.kilogram', value: { numerator: '2', denominator: '1' } },
])
assert.equal(split.changedByRounding, true)

const customLocalizer = createUnitLocalizer([
  {
    unit: 'mass.kilogram',
    locale: 'en-US',
    long: { one: 'parcel', other: 'parcels' },
  },
])
const customFormatter = createCustomQuantityFormatter({
  registry,
  unitLocalizer: customLocalizer,
})
const exact = customFormatter.formatQuantityDetailed('1500', 'g', {
  mode: 'target',
  to: 'kg',
})
assert.equal(exact.text, '1.5 parcels')
assert.deepEqual(
  exact.conversion.value,
  convert('1500', 'g', 'kg', { registry }).value,
)
assert.deepEqual(JSON.parse(JSON.stringify(exact)), exact)

const names = new Map()
let registrations = 0
const alpine = {
  magic(name, resolve) {
    registrations++
    names.set(name, resolve)
  },
}
const alpineKit = createQuantityKit({
  registry: legacy,
  locale: 'fa-IR',
  unitAliases: [[25, 'mass.kilogram']],
})
const alpineFormatter = createQuantityFormatter({ kit: alpineKit })
const plugin = createQuantityPlugin({
  kit: alpineKit,
  formatter: alpineFormatter,
})
plugin(alpine)
plugin(alpine)
assert.equal(registrations, 1)
const quantity = names.get('quantity')()
assert.equal(quantity.words('2', 25), 'دو کیلوگرم')
assert.equal(
  quantity.words('10000', 'IRR', { mode: 'target', to: 'TOMAN' }),
  'هزار تومان',
)
assert.equal(quantity.words('12.', 25), '')
assert.deepEqual(quantity.inspect('12.', 25), { status: 'incomplete' })
assert.deepEqual(
  quantity.convert('1500', 'g', 25),
  alpineKit.convert('1500', 'g', 25),
)
const alpineSplit = quantity.formatDetailed('1500', 'g', {
  mode: 'mixed',
  units: ['kg', 'g'],
})
assert.deepEqual(JSON.parse(JSON.stringify(alpineSplit)), alpineSplit)
assert.ok(Object.isFrozen(quantity))
createQuantityPlugin({ kit: createQuantityKit(), magicName: 'numberQuantity' })(
  alpine,
)
const numbers = names.get('numberQuantity')()
assert.equal(
  numbers.spell('9007199254740993'),
  numbers.inspectNumber('9007199254740993').result.text,
)
assert.throws(
  () => numbers.words(1, 'g'),
  (error) =>
    error instanceof QuantityKitAlpineError &&
    error.code === 'FORMATTER_REQUIRED',
)
assert.equal(typeof globalThis.document, 'undefined')

const installed = JSON.parse(
  readFileSync(
    new URL(
      './node_modules/@zarbinco/quantity-kit/package.json',
      import.meta.url,
    ),
    'utf8',
  ),
)
for (const entry of Object.keys(installed.exports)) {
  const exports = await import('@zarbinco/quantity-kit' + entry.slice(1))
  assert.ok(
    Object.keys(exports).length > 0,
    'Expected runtime exports from ' + entry,
  )
}
