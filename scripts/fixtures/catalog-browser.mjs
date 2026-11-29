/* global document, navigator */

import {
  convert,
  createPrefixedUnit,
  createQuantityKit,
  resolveUnit,
  toDecimalString,
} from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import {
  createCurrencyCatalog,
  createCurrencyExchangeRelationship,
  createIranianRialTomanCatalog,
} from '@zarbinco/quantity-kit/catalog/currency'
import { getCurrencyMetadata } from '@zarbinco/quantity-kit/catalog/currency-metadata'
import {
  createUnitLocalizer,
  getUnitName,
} from '@zarbinco/quantity-kit/catalog/localization'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import {
  createCustomQuantityFormatter,
  createQuantityFormatter,
} from '@zarbinco/quantity-kit/formatting'

function equal(actual, expected, label) {
  if (actual !== expected)
    throw new Error(`${label} should return ${expected}. Received ${actual}.`)
}

function rejects(operation, code) {
  try {
    operation()
  } catch (error) {
    equal(error.code, code, 'Conversion error')
    return
  }
  throw new Error(`The conversion should have reported ${code}.`)
}

function decimal(input, source, target, options) {
  return toDecimalString(convert(input, source, target, options).value)
}

function runChecks() {
  const mass = createCatalogRegistry({ catalogs: [massCatalog] })
  equal(
    decimal(1500, 'g', 'kg', { registry: mass }),
    '1.5',
    'Selected mass catalog',
  )
  equal(
    resolveUnit({ scheme: 'ucum', code: 'kg' }, { registry: mass }).id,
    'mass.kilogram',
    'UCUM resolution',
  )
  const prefixed = createPrefixedUnit(
    mass,
    'mass.gram',
    { system: 'si', symbol: 'h' },
    { id: 'mass.browser-hectogram' },
  )
  const extended = mass.extend({ units: [prefixed] })
  equal(
    decimal(2, prefixed.id, 'g', { registry: extended }),
    '200',
    'Registry extension',
  )
  equal(mass.getUnit(prefixed.id), undefined, 'Registry isolation')

  const quote = createCurrencyExchangeRelationship({
    sourceCurrency: 'USD',
    targetCurrency: 'EUR',
    reversible: true,
  })
  const legacy = createIranianRialTomanCatalog({
    aliases: true,
    legacyIrrAlias: true,
  })
  const defaults = createStandardRegistry()
  equal(
    defaults.getUnit('currency.toman'),
    undefined,
    'Explicit Iranian profile selection',
  )
  const registry = createStandardRegistry({
    catalogs: [legacy],
    relationships: [quote],
  })
  equal(
    decimal(1, 'length.inch', 'length.centimeter', { registry }),
    '2.54',
    'Exact length conversion',
  )
  equal(
    decimal(0, 'temperature.celsius', 'temperature.fahrenheit', { registry }),
    '32',
    'Affine temperature conversion',
  )
  equal(
    decimal(20, 'km/L', 'L/100 km', { registry }),
    '5',
    'Reciprocal fuel conversion',
  )
  equal(
    decimal(15, 'currency.rial', 'IRT', { registry }),
    '1.5',
    'Legacy monetary profile',
  )
  equal(decimal(15, 'IRR', 'TOMAN', { registry }), '1.5', 'Legacy string alias')
  equal(defaults.resolveUnit('IRR').id, 'currency.irr', 'Default IRR alias')
  equal(
    registry.resolveUnit({ scheme: 'iso-4217', code: 'IRR' }).id,
    'currency.irr',
    'Official IRR identity',
  )
  const selected = createCatalogRegistry({
    catalogs: [
      createCurrencyCatalog(['USD', 'AZN']),
      createCurrencyCatalog(['AZN', 'USD']),
    ],
  })
  equal(
    selected.resolveUnit('AZN').id,
    'currency.azn',
    'Equivalent currency composition',
  )
  equal(
    getCurrencyMetadata('AZN')?.numericCode,
    '944',
    'Expanded currency metadata',
  )
  equal(
    decimal(1, 'GBP', 'currency.gbp-penny', { registry }),
    '100',
    'Fixed currency subdivision',
  )
  equal(
    getCurrencyMetadata('BHD')?.displayDecimalPlaces,
    3,
    'CLDR display precision',
  )
  const rialMetadata = getCurrencyMetadata('IRR')
  equal(rialMetadata?.displayDecimalPlaces, 0, 'CLDR rial display precision')
  equal('minorUnitExponent' in rialMetadata, false, 'Obsolete metadata field')
  equal(
    getCurrencyMetadata('XAU')?.displayDecimalPlaces,
    null,
    'Metadata-only display precision',
  )
  equal(registry.getUnit('currency.xau'), undefined, 'Metadata-only code')

  const kit = createQuantityKit({
    registry,
    locale: 'fa-IR',
    unitAliases: [[25, 'mass.kilogram']],
  })
  equal(
    toDecimalString(
      kit.convert('۱٬۵۰۰', 'g', 25, { inputLocale: 'fa-IR' }).value,
    ),
    '1.5',
    'Localized input with a numeric alias',
  )
  equal(
    getUnitName('mass.kilogram', { locale: 'fa-IR', value: '2' }),
    'کیلوگرم',
    'Persian unit name',
  )
  equal(
    getUnitName('length.meter', { locale: 'en-GB', value: '2' }),
    'metres',
    'British English unit name',
  )
  equal(
    getUnitName('mass.quettagram', { locale: 'en-US', value: '2' }),
    'quettagrams',
    'Generated long prefix name',
  )
  equal(
    getUnitName('mass.quettagram', { display: 'symbol' }),
    'Qg',
    'Generated prefix symbol',
  )
  equal(
    getUnitName('currency.gbp-penny', { locale: 'en-US', value: '2' }),
    'pence',
    'Currency plural',
  )

  rejects(
    () => convert(100, 'USD', 'EUR', { registry }),
    'MISSING_CONVERSION_CONTEXT',
  )
  const parameter = { name: 'rate', value: '0.92', exactness: 'approximate' }
  const context = { relationship: quote.id, parameters: [parameter] }
  const result = convert(100, 'USD', 'EUR', { registry, context })
  equal(toDecimalString(result.value), '92', 'Contextual exchange')
  equal(result.exactness, 'approximate', 'Quote exactness')
  equal(
    decimal(92, 'EUR', 'USD', { registry, context }),
    '100',
    'Declared inverse exchange',
  )
  rejects(
    () =>
      convert(100, 'USD', 'EUR', {
        registry,
        context: {
          relationship: quote.id,
          parameters: [{ ...parameter, value: '0' }],
        },
      }),
    'INVALID_CONVERSION_CONTEXT',
  )

  const formatter = createQuantityFormatter({ kit })
  const mixedOptions = {
    mode: 'mixed',
    units: ['t', 'kg', 'g'],
    numberStyle: 'words',
  }
  const mixed = formatter.formatQuantityDetailed('1500', 'g', mixedOptions)
  equal(mixed.text, 'یک کیلوگرم و پانصد گرم', 'Persian mixed formatting')
  equal(mixed.direction, 'rtl', 'Quantity text direction')
  equal(
    JSON.parse(JSON.stringify(mixed)).displayParts[1].value.numerator,
    '500',
    'Serialized mixed quantity',
  )
  equal(
    formatter.formatQuantity(10_000, 'IRR', {
      mode: 'target',
      to: 'TOMAN',
      numberStyle: 'words',
    }),
    'هزار تومان',
    'Legacy money formatting',
  )
  equal(
    formatter.inspectQuantity('۱۲٫', 'g', { inputLocale: 'fa-IR' }).status,
    'incomplete',
    'Localized quantity inspection',
  )
  equal(
    formatter.formatQuantityDetailed(100, 'USD', {
      mode: 'target',
      to: 'EUR',
      context,
    }).conversion.exactness,
    'approximate',
    'Formatting preserves approximate quote',
  )

  const unitLocalizer = createUnitLocalizer([
    {
      unit: 'mass.kilogram',
      locale: 'en-US',
      long: { one: 'parcel', other: 'parcels' },
    },
  ])
  const customFormatter = createCustomQuantityFormatter({
    registry: mass,
    unitLocalizer,
  })
  equal(
    customFormatter.formatQuantity('1500', 'g', { mode: 'target', to: 'kg' }),
    '1.5 parcels',
    'Cross-entry custom localizer',
  )
}

const marker = document.getElementById('quantitykit-result')
try {
  runChecks()
  marker.textContent = `Passed in ${navigator.userAgent}`
} catch (error) {
  marker.textContent = `Failed: ${error.message}`
}
