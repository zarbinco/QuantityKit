# QuantityKit

[![npm version](https://img.shields.io/npm/v/@zarbinco/quantity-kit)](https://www.npmjs.com/package/@zarbinco/quantity-kit)
[![CI](https://github.com/zarbinco/QuantityKit/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/zarbinco/QuantityKit/actions/workflows/ci.yml)
[![Monthly npm downloads](https://img.shields.io/npm/dm/@zarbinco/quantity-kit)](https://www.npmjs.com/package/@zarbinco/quantity-kit)
[![License](https://img.shields.io/github/license/zarbinco/QuantityKit)](https://github.com/zarbinco/QuantityKit/blob/main/LICENSE)

**Convert. Format. Spell.**

QuantityKit is a TypeScript toolkit for exact unit conversion, number-to-words, and multilingual quantity formatting. It supports Persian, American English, and British English. The core runs locally with zero mandatory runtime dependencies.

## Installation

```sh
npm install @zarbinco/quantity-kit
```

To test a local checkout in another application, build a tarball from the repository.

```sh
npm ci
npm run build
npm pack
```

In a separate application, run `npm install /path/to/zarbinco-quantity-kit-1.0.0.tgz` with the path to the generated archive.

## Bundle size

QuantityKit supports modular imports and tree shaking. The chart shows independent import scenarios from the latest successful `main` build published by CI. Measurements may differ from older npm releases.

![Minified and gzipped browser bundle sizes for seven QuantityKit import scenarios](https://raw.githubusercontent.com/zarbinco/QuantityKit/bundle-report/bundle-size.svg)

[Complete bundle size report (JSON)](https://github.com/zarbinco/QuantityKit/blob/bundle-report/bundle-report.json)

## Number-to-words

```ts
import { spellNumber } from '@zarbinco/quantity-kit'

spellNumber('1500', { locale: 'fa-IR' }) // 'هزار و پانصد'
spellNumber('1500', { locale: 'en-US' }) // 'one thousand five hundred'
```

Output locale and input parsing are independent. See the [number spelling guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/number-spelling.md) for decimal wording, natural fractions, and custom locales.

## Exact unit conversion

```ts
import { createQuantityKit, toDecimalString } from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'

const registry = createCatalogRegistry({ catalogs: [massCatalog] })
const kit = createQuantityKit({
  registry,
  unitAliases: [[25, 'mass.kilogram']],
})
const conversion = kit.convert('1500', 'mass.gram', 'mass.kilogram')

toDecimalString(conversion.value) // '1.5'
conversion.exactness // 'exact'
kit.resolveUnit(25).id // 'mass.kilogram'
```

Register custom units and map application identifiers such as database IDs to canonical units. Conversion supports multiplicative, affine, reciprocal, contextual, and caller-defined nonlinear relationships. [Unit conversion guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/unit-conversion.md)

## Quantity formatting

```ts
import { createQuantityKit, toDecimalString } from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const iranian = createIranianRialTomanCatalog({
  aliases: true,
  legacyIrrAlias: true,
})
const registry = createCatalogRegistry({ catalogs: [massCatalog, iranian] })
const kit = createQuantityKit({ registry, locale: 'fa-IR' })
const formatter = createQuantityFormatter({ kit })

formatter.formatQuantity('1500', 'g', {
  mode: 'mixed',
  units: ['kg', 'g'],
  numberStyle: 'words',
}) // 'یک کیلوگرم و پانصد گرم'

formatter.formatQuantity('1250000', 'TOMAN', {
  numberStyle: 'words',
}) // 'یک میلیون و دویست و پنجاه هزار تومان'

formatter.formatQuantity('1250000', 'TOMAN', {
  numberStyle: 'compact',
}) // '۱٫۲۵ میلیون تومان'

toDecimalString(kit.convert('10000', 'IRR', 'TOMAN').value) // '1000'
```

The Iranian profile explicitly supplies the rial-to-toman relationship for this application. Currency exchange between different currencies requires a relationship and a caller-provided rate. Use `formatQuantityDetailed` when you need exact values, rounding status, direction, or display parts alongside the text. [Formatting guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/quantity-formatting.md) · [Currency profiles and data](https://github.com/zarbinco/QuantityKit/blob/main/docs/currency-data.md)

## Alpine.js and Livewire

Use your application's Alpine instance. This standalone setup adds reactive number spelling:

```js
import Alpine from 'alpinejs'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'

const kit = createQuantityKit({ locale: 'fa-IR' })
Alpine.plugin(createQuantityPlugin({ kit }))
Alpine.start()
```

```html
<div x-data="{ amount: '' }">
  <label for="amount">Amount</label>
  <input id="amount" type="text" inputmode="decimal" x-model="amount" />
  <output lang="fa-IR" dir="rtl" x-text="$quantity.spell(amount)"></output>
</div>
```

With Livewire 3 or 4, register on the Alpine instance exported by Livewire before calling `Livewire.start()`. Pass the formatter and explicitly configure the Iranian profile to format a field in toman. [Alpine setup](https://github.com/zarbinco/QuantityKit/blob/main/docs/alpine.md) · [Livewire setup with the full registration and form](https://github.com/zarbinco/QuantityKit/blob/main/docs/livewire.md)

```html
<span x-text="$quantity.words($wire.amount, 'TOMAN')"></span>
```

## Catalogs and precision

Import selected catalogs to keep browser bundles small, or use `createStandardRegistry()` from `@zarbinco/quantity-kit/catalog/all`. Families include mass, length, area, volume, duration, absolute temperatures and temperature differences, speed, acceleration, pressure, energy, power, force, angle, frequency, density, fuel economy and consumption, storage, data transfer rates, counts, and currencies. Additional SI catalogs include electrical, photometric, radiological, and catalytic quantities and torque. Some prefixed units require explicit construction. [Standard catalogs](https://github.com/zarbinco/QuantityKit/blob/main/docs/standard-catalogs.md) · [Unit reference](https://github.com/zarbinco/QuantityKit/blob/main/docs/unit-reference.md)

Pass numeric strings, BigInts, or safe integer JavaScript numbers. Exact results use immutable, JSON-compatible rational values with string numerators and denominators. Choose a rounding mode when a value cannot fit a requested fixed precision without rounding. [Numeric values, rounding, and limits](https://github.com/zarbinco/QuantityKit/blob/main/docs/numeric-values.md)

`getCurrencyMetadata` exposes `displayDecimalPlaces` for optional presentation decisions. Ordinary values come from CLDR, and metadata-only records return `null`. The formatter applies its explicit precision and rounding options. Named subdivisions use independently documented conversion factors. [Currency metadata and display precision](https://github.com/zarbinco/QuantityKit/blob/main/docs/currency-data.md#display-precision)

## Playground

Run `npm ci` followed by `npm run playground`. The playground serves locally at `http://127.0.0.1:4173/` and lets you try interactive inputs, contextual conversions, formatting options, and structured output. [Playground guide](https://github.com/zarbinco/QuantityKit/blob/main/playground/README.md)

## Compatibility and documentation

The built package provides ES2020 ESM and TypeScript declarations. Browsers need native BigInt and `Intl.getCanonicalLocales`. For development and supported Node.js consumption, use a current patch of Node.js 22 (22.18 or later), 24 (24.11 or later), or 26. This repository's browser, PHP, and Composer verification tools serve development only.

[Architecture and public contracts](https://github.com/zarbinco/QuantityKit/blob/main/docs/architecture.md) · [Contributing and verification commands](https://github.com/zarbinco/QuantityKit/blob/main/CONTRIBUTING.md) · [Release guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/releasing.md) · [Changelog](https://github.com/zarbinco/QuantityKit/blob/main/CHANGELOG.md)

## License

Original QuantityKit source is available under the [MIT License](LICENSE). Third-party data remains subject to its applicable licenses and attribution requirements. [Third-party notices](THIRD_PARTY_NOTICES.md)
