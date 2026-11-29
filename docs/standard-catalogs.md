# Standard catalogs

Import a family from `@zarbinco/quantity-kit/catalog/<family>` and pass its catalog to `createCatalogRegistry`. Use `@zarbinco/quantity-kit/catalog/all` for the combined catalog. Both factories return the same `UnitRegistry` type used by the root conversion, resolution, prefix, and compound APIs.

```ts
import { convert, resolveUnit, toDecimalString } from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { lengthCatalog } from '@zarbinco/quantity-kit/catalog/length'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'

const registry = createCatalogRegistry({
  catalogs: [lengthCatalog, massCatalog],
  aliases: [[25, 'mass.kilogram']],
})

toDecimalString(convert('1500', 'g', 25, { registry }).value) // '1.5'
resolveUnit({ scheme: 'ucum', code: '[mi_i]' }, { registry }).id // 'length.mile'
```

`createCatalogRegistry({ catalogs, quantityKinds, groups, units, relationships, aliases })` accepts selected catalogs together with ordinary registry options. Dependencies are included once. Equivalent ordinary currency selections compose in any order, including repeated codes and overlapping selections. Conflicting definitions, circular dependencies, and invalid definitions produce registry errors. Use `createStandardRegistry(options?)` for the combined set with optional additions or `registry.extend(options)` for an isolated extension of an existing registry.

## Entry points and supported definitions

| Subpath                      | Export                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `catalog/mass`               | `massCatalog`                                                                    |
| `catalog/length`             | `lengthCatalog`                                                                  |
| `catalog/area`               | `areaCatalog`                                                                    |
| `catalog/volume`             | `volumeCatalog`                                                                  |
| `catalog/duration`           | `durationCatalog`                                                                |
| `catalog/temperature`        | `temperatureCatalog`                                                             |
| `catalog/speed`              | `speedCatalog`                                                                   |
| `catalog/acceleration`       | `accelerationCatalog`                                                            |
| `catalog/pressure`           | `pressureCatalog`                                                                |
| `catalog/energy`             | `energyCatalog`                                                                  |
| `catalog/power`              | `powerCatalog`                                                                   |
| `catalog/force`              | `forceCatalog`                                                                   |
| `catalog/digital-storage`    | `digitalStorageCatalog`                                                          |
| `catalog/data-transfer-rate` | `dataTransferRateCatalog`                                                        |
| `catalog/angle`              | `angleCatalog`                                                                   |
| `catalog/frequency`          | `frequencyCatalog`                                                               |
| `catalog/density`            | `densityCatalog`, `densityBridgeCatalog`                                         |
| `catalog/fuel`               | `fuelCatalog`                                                                    |
| `catalog/count`              | `countCatalog`, `createPackagingCatalog`                                         |
| `catalog/currency`           | `currencyCatalog`, `createCurrencyCatalog`, Iranian profile and exchange helpers |
| `catalog/additional-si`      | `additionalSiCatalog`                                                            |

The SI supplement includes electric current, amount of substance, luminous intensity, electric charge, voltage, resistance, conductance, capacitance, inductance, magnetic flux and flux density, luminous flux, illuminance, activity, absorbed dose, equivalent dose, catalytic activity, and torque. You can look up each canonical ID, alias, code, model, and name in the [supported-unit reference](unit-reference.md) or inspect a registry with `listUnits()` and `getUnit(id)`.

Aliases are explicit and case-sensitive. For example, `mg` is a milligram and `Mg` is a megagram. Select a regional canonical ID or qualified alias for ambiguous units such as tons, ounces, gallons, and cups. The catalog covers US liquid and Imperial volume and international customary length and area. US dry measures, the US nutrition-labeling cup, and historical US survey units need separate definitions if an application uses them. An English or Persian locale does not implicitly select a measurement system.

UCUM codes are explicit lookups with a verified definition match. Some otherwise familiar codes differ from the catalog definition, including UCUM's `AU` and `[cup_m]` versus the IAU astronomical unit and the 250 mL metric cup. The reference shows supported mappings. [UCUM](https://ucum.org/ucum) · [IAU Resolution B2](https://www.iau.org/static/resolutions/IAU2012_English.pdf)

## Relationships requiring explicit context

Absolute temperatures and temperature intervals have different quantity kinds. Absolute conversions use affine models and enforce the absolute-zero domain. Interval conversions use scale factors. Both return exact results for exact inputs. Degree, turn, gradian, arcminute, and arcsecond conversions are exact. Radian conversions use π truncated to 20 decimal places and carry approximate exactness. Mercury-column units and boiler horsepower carry approximate exactness because their factors come from rounded NIST tables.

`convert(20, 'km/L', 'L/100 km', { registry })` returns exactly `5` with the fuel catalog. The reciprocal relationship rejects zero and operands outside its domain. `mpg (US)` and `mpg (Imp)` use their respective gallon definitions.

Add `densityBridgeCatalog` to enable a reversible mass–volume relationship. It includes the mass, volume, and density catalogs as dependencies. Supply a positive density and its unit. For example, `convert('1000', 'g', 'mL', { registry, context })` gives `1250` mL with the following context. The result inherits the measurement's approximate exactness.

```ts
const context = {
  relationship: 'mass-volume-density',
  parameters: [
    { name: 'density', value: '0.8', unit: 'g/mL', exactness: 'approximate' },
  ],
} as const
```

Add `createPackagingCatalog({ product: 'brand-a', unitId: 'packaging.brand-a-carton' })` to convert a product's package to pieces or back. Supply `relationship: 'packaging-brand-a'` and the positive whole `pieces-per-package` context parameter. Other products use separate IDs and contexts. The count catalog includes fixed definitions such as `count.dozen` and `count.gross`.

Each ordinary currency has its own conversion group. Select a subset with `createCurrencyCatalog(['USD', 'AZN', 'GEL'])` or import `getCurrencyMetadata` independently. Select an Iranian profile for the application’s records and pass explicit quotes for cross-currency conversion. [Currency coverage, legacy IRR aliases, and exchange](currency-data.md)

## Unit names and symbols

```ts
import {
  createUnitLocalizer,
  getUnitLocalization,
  getUnitName,
} from '@zarbinco/quantity-kit/catalog/localization'

getUnitName('length.meter', { locale: 'en-US', value: '2' }) // 'meters'
getUnitName('length.meter', { locale: 'en-GB', value: '2' }) // 'metres'
getUnitName('length.meter', { locale: 'fa-IR', value: '2' }) // 'متر'
getUnitName('currency.gbp-penny', { value: '1.0' }) // 'pence'
getUnitName('mass.kilogram', { display: 'symbol' }) // 'kg'
getUnitLocalization('length.meter', 'en-GB')?.long.one // 'metre'

const localizer = createUnitLocalizer([
  {
    unit: 'packaging.brand-a-carton',
    locale: 'en-GB',
    long: { one: 'carton', other: 'cartons' },
    short: { other: 'ctn' },
  },
])
localizer.getUnitName('packaging.brand-a-carton', {
  locale: 'en-GB',
  value: '2',
})
// 'cartons'
```

Use the canonical ID and pass the displayed decimal string so visible trailing zeros inform plural selection. You can pass a plural `category` directly, which is also useful with custom locales. The default lookup uses the `one` form. Persian standalone unit nouns use one form across cardinal values. Lookup supports `fa` and `en` as aliases for `fa-IR` and `en-US`. Set `display` to `long`, `short`, or `symbol`. A missing short form uses the localized long form. A missing localization throws by default. Select `fallback: 'symbol'` or `fallback: 'id'` if the application wants one of those representations. `getUnitLocalization` returns `undefined` for a missing localized record. Custom names are snapshotted and scoped to their localizer.

## Prefixed units and compound names

Registered digital units cover all 24 SI and ten IEC prefix scales. Every prefixable standard base has names and symbols for the complete applicable range, from quecto to quetta and kibi to quebi. Some units are available on demand. Use `registry.getUnit(id)` to check for an existing definition and derive and register a missing unit with `createPrefixedUnit` and `registry.extend`. The canonical ID uses the English prefix name and the existing base name, such as `mass.quettagram` or `length.quectometer`. Kilogram uses the kilo prefix on gram. For temperature intervals use the localized symbol from `getUnitName(id, { display: 'symbol' })` as the derived identity's explicit `symbol`. It places `Δ` before the prefixed kelvin symbol as a QuantityKit display convention. The SI uses `K` for both temperature and intervals. [BIPM SI prefixes](https://www.bipm.org/en/measurement-units/si-prefixes/) · [CGPM resolution on the kelvin](https://www.bipm.org/en/-/resolution-cgpm-13-3) · [IEC 80000-13:2025](https://webstore.iec.ch/en/publication/87379)

```ts
import {
  convert,
  createPrefixedUnit,
  toDecimalString,
} from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { getUnitName } from '@zarbinco/quantity-kit/catalog/localization'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'

const registry = createCatalogRegistry({ catalogs: [massCatalog] })
const unit = createPrefixedUnit(
  registry,
  'mass.gram',
  { system: 'si', symbol: 'Q' },
  { id: 'mass.quettagram' },
)
const extended = registry.extend({ units: [unit] })
toDecimalString(convert(1, unit.id, 'g', { registry: extended }).value)
// '1000000000000000000000000000000'
getUnitName(unit.id, { locale: 'en-GB', value: '2' }) // 'quettagrams'
getUnitName(unit.id, { display: 'symbol' }) // 'Qg'
```

For `area.square-quettameter` or `volume.cubic-quettameter`, derive and register `length.quettameter` first. Then call `createCompoundUnit` with `factors: [{ unit: 'length.quettameter', exponent: 2 }]` for square metres or exponent `3` for cubic metres. One square quettametre equals 10⁶⁰ square metres and one cubic quettametre equals 10⁹⁰ cubic metres. The English display name retains regional spelling and Persian names use a consistent transliteration policy for rare prefixes. The transliterations describe QuantityKit's display convention. User-defined canonical IDs and units can supply names through `createUnitLocalizer`.

Generated names cover bases that the catalog explicitly declares prefixable. Affine Celsius and Fahrenheit units use their declared definitions. Name lookup uses the documented canonical patterns independently of registry contents. If an application uses one of those IDs with custom semantics or wording, supply its explicit name through `createUnitLocalizer`.

## Sources and maintenance

Individual definitions carry their provenance and source notes. The primary physical references include the BIPM SI Brochure, NIST Handbook 44 and SP 811, the UK Weights and Measures Act, UCUM, IEC 80000-13, IAU Resolution B2, and the US Energy Information Administration petroleum barrel definition. Translations are maintained in the repository. Currency code verification and Unicode attribution follow the [currency source procedure](currency-data.md). [SI Brochure](https://www.bipm.org/en/si-brochure-9) · [NIST Handbook 44](https://www.nist.gov/pml/owm/nist-handbook-44-current-edition) · [NIST SP 811](https://www.nist.gov/pml/special-publication-811) · [UK Weights and Measures Act](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1) · [EIA glossary](https://www.eia.gov/tools/glossary/index.php?id=Barrel)

For a new unit, verify the exact definition and regional scope, reuse existing factors and prefix machinery where applicable, then add the canonical ID, explicit aliases, valid codes, and names for all three locales. Add independent anchors and rerun the integrity tests, package verification, and reference generator.
