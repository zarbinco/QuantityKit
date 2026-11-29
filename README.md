# QuantityKit

**Convert. Format. Spell.**

QuantityKit is a precision-first TypeScript toolkit for exact arithmetic, registered unit conversion, quantity formatting, and number spelling in Persian, American English, and British English. Use it to validate amounts, convert application units, preserve large numbers across JSON, and display quantities as digits or words.

The core runs locally in modern browsers and Node.js without framework or runtime package dependencies. It represents exact values as immutable, JSON-compatible rationals and applies rounding at explicit boundaries.

## Current API

The package is private. It provides opt-in standard catalogs, customizable unit registries, and exact localized formatting through `@zarbinco/quantity-kit/formatting`.

### Exact unit conversion

```ts
import { createQuantityKit, toDecimalString } from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'

const registry = createCatalogRegistry({ catalogs: [massCatalog] })
const kit = createQuantityKit({
  registry,
  unitAliases: [[25, 'mass.kilogram']],
})
const result = kit.convert('۱٬۵۰۰', 'mass.gram', 25, { inputLocale: 'fa-IR' })
toDecimalString(result.value) // '1.5'
result.exactness // 'exact'
```

Choose individual families or use `createStandardRegistry()` from `@zarbinco/quantity-kit/catalog/all`. `getUnitName` from `@zarbinco/quantity-kit/catalog/localization` supplies standalone names and symbols. The currency metadata entry can be used independently of conversion. [Standard catalogs](https://github.com/zarbinco/QuantityKit/blob/main/docs/standard-catalogs.md) · [Supported units](https://github.com/zarbinco/QuantityKit/blob/main/docs/unit-reference.md)

Select ordinary currencies with `createCurrencyCatalog(['USD', 'AZN', 'GEL'])` from `@zarbinco/quantity-kit/catalog/currency`. For legacy databases that store rials under the string `IRR`, choose the Iranian profile with `legacyIrrAlias: true`. The ISO 4217 reference keeps its official identity. [Currency data and examples](https://github.com/zarbinco/QuantityKit/blob/main/docs/currency-data.md)

`createUnitRegistry()` starts empty for applications that author their own definitions. Registries distinguish quantity kinds, dimensions, and reference groups. They support affine temperatures, reciprocal fuel economy, caller-supplied density or exchange rates, and custom nonlinear relationships. [Unit Conversion guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/unit-conversion.md)

### Format a quantity

```ts
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const registry = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
  ],
})
const kit = createQuantityKit({
  locale: 'fa-IR',
  registry,
  unitAliases: [[25, 'mass.kilogram']],
})
const formatter = createQuantityFormatter({
  kit,
  preferences: { kitchen: ['kg', 'g'] },
})

formatter.formatQuantity('1500', 'g') // '۱٬۵۰۰ گرم'
formatter.formatQuantity('1500', 'g', { numberStyle: 'both' })
// '۱٬۵۰۰ گرم (هزار و پانصد گرم)'
formatter.formatQuantity('1500', 'g', {
  mode: 'target',
  to: 25,
  numberStyle: 'words',
  decimalStyle: 'natural',
}) // 'یک و نیم کیلوگرم'
formatter.formatQuantity('1500', 'g', {
  mode: 'auto',
  locale: 'en-GB',
  unitDisplay: 'symbol',
}) // '1.5 kg'
formatter.formatQuantity('1500', 'g', {
  mode: 'mixed',
  preference: 'kitchen',
  numberStyle: 'words',
}) // 'یک کیلوگرم و پانصد گرم'
formatter.formatQuantity('1250000', 'TOMAN', { numberStyle: 'compact' })
// '۱٫۲۵ میلیون تومان'
formatter.formatQuantity('10000', 'IRR', {
  mode: 'target',
  to: 'TOMAN',
  numberStyle: 'words',
}) // 'هزار تومان'
formatter.inspectQuantity('۱۲٫', 'g', { inputLocale: 'fa-IR' }).status
// 'incomplete'
```

Use `formatQuantityDetailed` for exact converted and displayed values, direction, rounding status, and immutable display parts. Use `decomposeQuantity` for exact mixed components without text rendering. Both factories accept selected catalogs or an application registry. [Quantity Formatting guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/quantity-formatting.md)

### Numbers in words

```ts
import {
  createQuantityKit,
  inspectNumberSpelling,
  selectPluralCategory,
  spellNumber,
  spellNumberDetailed,
} from '@zarbinco/quantity-kit'

spellNumber('125', { locale: 'en-US' }) // 'one hundred twenty-five'
spellNumber('-125', { locale: 'en-GB' }) // 'minus one hundred and twenty-five'
spellNumber('1500', { locale: 'fa-IR' }) // 'هزار و پانصد'
spellNumber('1e63') // 'one vigintillion'

spellNumber('1.05') // 'one point zero five'
spellNumber('1.05', { decimalStyle: 'place-value' }) // 'one and five hundredths'
spellNumber('3/2', { decimalStyle: 'natural' }) // 'one and a half'
spellNumber('۱٬۲۵۰', { inputLocale: 'fa-IR' }) // 'one thousand two hundred fifty'

const rounded = spellNumberDetailed('1.005', {
  decimalPlaces: 2,
  roundingMode: 'half-even',
})
rounded.text // 'one point zero zero'
rounded.displayedDecimal // '1.00'
rounded.changed // true
selectPluralCategory('1.00') // 'other'

const kit = createQuantityKit({ locale: 'fa-IR' })
kit.spellNumber('1500') // 'هزار و پانصد'
inspectNumberSpelling('۱۲٫', { inputLocale: 'fa-IR' }) // { status: 'incomplete' }
```

Register an application-defined `LocaleDefinition` with `createQuantityKit({ locales: [definition] })` and select its locale on that instance. The [Number Spelling guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/number-spelling.md) includes a complete registration example, decimal policies, limits, and error codes.

### Exact numbers

```ts
import {
  addExact,
  compareExact,
  inspectNumericInput,
  parseNumber,
  roundExact,
  toDecimalString,
} from '@zarbinco/quantity-kit'

parseNumber('1.25') // { numerator: '5', denominator: '4' }
parseNumber('9007199254740993') // { numerator: '9007199254740993', denominator: '1' }
parseNumber(9007199254740993n) // the same exact integer
parseNumber('1/3') // { numerator: '1', denominator: '3' }
parseNumber('۱٬۲۵۰٫۷۵', { locale: 'fa-IR' }) // { numerator: '5003', denominator: '4' }
parseNumber('1,250.75', { locale: 'en-GB' }) // the same exact value

toDecimalString(addExact('0.1', '0.2')) // '0.3'
compareExact('1/3', '0.34') // -1

const rounded = roundExact('1.005', { decimalPlaces: 2, mode: 'half-up' })
toDecimalString(rounded.original) // '1.005'
toDecimalString(rounded.value, { decimalPlaces: 2 }) // '1.01'
rounded.changed // true

inspectNumericInput('۱۲٫', { locale: 'fa-IR' }) // { status: 'incomplete' }
```

Use decimal strings for fractions written in decimal notation. A fractional JavaScript `number` may already carry binary floating-point approximation. The exact numeric API accepts only safe integers as `number` inputs. Input locale is an explicit parsing option, and decimal serialization returns canonical text. See the [Numeric Values guide](https://github.com/zarbinco/QuantityKit/blob/main/docs/numeric-values.md) for all operations, grammar, errors, and limits.

### Instance configuration

```ts
import { createQuantityKit, isCanonicalUnitId } from '@zarbinco/quantity-kit'

const kit = createQuantityKit({
  locale: 'fa-ir',
  unitAliases: [
    [25, 'mass.kilogram'],
    ['KG01', 'mass.kilogram'],
  ],
})

kit.locale // 'fa-IR'
kit.getUnitAlias(25) // 'mass.kilogram'
kit.getUnitAlias('25') // undefined
isCanonicalUnitId('mass.kilogram') // true
```

- `createQuantityKit(options?)` creates a frozen instance with its own alias mappings. The default locale is `en-US`.
- `getUnitAlias(externalId)` returns the explicitly mapped identifier, or `undefined` if there is no mapping. String keys retain their case and whitespace, and numeric keys must be safe integers.
- `isCanonicalUnitId(value)` checks the syntax of a unit identifier. Catalog membership is outside the scope of this check.
- `QuantityKitConfigurationError` exposes a stable `code` for invalid instance options. See the [configuration and error contracts](https://github.com/zarbinco/QuantityKit/blob/main/docs/architecture.md#public-api-and-errors) for details.

Locale identifiers are validated and canonicalized using `Intl.getCanonicalLocales`. This instance locale defaults the output language for spelling. Numeric and conversion input locales remain explicit.

### Alpine.js and Livewire

Install the adapter on the application's Alpine instance to expose reactive formatting through `$quantity`.

```js
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'

Alpine.plugin(createQuantityPlugin({ kit, formatter }))
```

```html
<div x-data="{ amount: '' }">
  <label for="weight">Weight in grams</label>
  <input id="weight" type="text" inputmode="decimal" x-model="amount" />
  <output
    lang="fa-IR"
    dir="rtl"
    x-text="$quantity.words(amount, 'g', { locale: 'fa-IR' })"
  ></output>
</div>
```

For Livewire 3 and 4, register on its bundled Alpine export before `Livewire.start()`. Ordinary `wire:model` can feed `$quantity.words($wire.amount, 'TOMAN')` with an explicitly selected toman profile. Local formatting runs in the browser. Form submission and server validation belong to the host application. [Alpine setup and API](https://github.com/zarbinco/QuantityKit/blob/main/docs/alpine.md) · [Livewire setup and verification](https://github.com/zarbinco/QuantityKit/blob/main/docs/livewire.md)

Run `npm run playground` to experiment locally with quantities, precision, context, and structured results. [Playground guide](https://github.com/zarbinco/QuantityKit/blob/main/playground/README.md)

## Local development

CI uses the latest patches of Node.js 22, 24, and 26. Use a current patch of one of those LTS releases with its bundled npm. The distribution uses ESM and targets ES2020. Browser consumers need native BigInt and `Intl.getCanonicalLocales` support.

```sh
npm ci
npm run check
```

| Command                        | Purpose                                                          |
| ------------------------------ | ---------------------------------------------------------------- |
| `npm run build`                | Build ESM, TypeScript declarations, and JavaScript source maps   |
| `npm run dev`                  | Rebuild the library when source changes                          |
| `npm test`                     | Run source tests once                                            |
| `npm run test:watch`           | Rerun tests as files change                                      |
| `npm run test:coverage`        | Report coverage in the terminal and under `coverage/`            |
| `npm run test:distribution`    | Verify the built tarball from a separate consumer project        |
| `npm run test:browser-bundles` | Measure and check browser bundles from the packed package        |
| `npm run typecheck`            | Check TypeScript without emitting files                          |
| `npm run lint`                 | Check lint rules                                                 |
| `npm run lint:fix`             | Apply safe ESLint fixes                                          |
| `npm run format`               | Apply repository formatting                                      |
| `npm run format:check`         | Verify repository formatting                                     |
| `npm run check`                | Run format, lint, types, source tests, build, and package checks |

See [Architecture](https://github.com/zarbinco/QuantityKit/blob/main/docs/architecture.md) for the design and [Contributing](https://github.com/zarbinco/QuantityKit/blob/main/CONTRIBUTING.md) for development conventions.
