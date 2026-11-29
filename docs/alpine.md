# Alpine.js integration

QuantityKit registers `$quantity` on the Alpine instance supplied by the application. The adapter uses Alpine's magic extension API and delegates to a configured kit and formatter. Register it before the relevant Alpine components initialize. [Alpine extension API](https://alpinejs.dev/advanced/extending) · [Livewire integration](livewire.md)

The package is private. For a separate application, build the repository with `npm ci` and `npm run build`, then create a local tarball with `npm pack`. Install that tarball in your application alongside its Alpine host. The adapter is available from `@zarbinco/quantity-kit/alpine`.

## Standalone Alpine

```js
import Alpine from 'alpinejs'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const registry = createCatalogRegistry({ catalogs: [massCatalog] })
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
Alpine.start()
```

```html
<div x-data="{ amount: '', unit: 'g', locale: 'fa-IR' }">
  <label for="amount">Amount</label>
  <input
    id="amount"
    type="text"
    inputmode="decimal"
    x-model="amount"
    aria-describedby="amount-words"
  />
  <label for="unit">Unit</label>
  <select id="unit" x-model="unit">
    <option value="g">Gram</option>
    <option value="kg">Kilogram</option>
  </select>
  <label for="language">Output language</label>
  <select id="language" x-model="locale">
    <option value="fa-IR">Persian</option>
    <option value="en-US">American English</option>
  </select>
  <output
    id="amount-words"
    :lang="locale"
    :dir="locale === 'fa-IR' ? 'rtl' : 'ltr'"
    x-text="$quantity.words(amount, unit, { locale })"
  ></output>
</div>
```

Typing `1500` initially shows `هزار و پانصد گرم`. Changing the amount, unit, or output locale updates the expression through Alpine's dependency tracking. Separate input rows keep their own state. Repeated and conditional elements can use the same installed magic property. [Alpine reactivity](https://alpinejs.dev/advanced/reactivity) · [x-model](https://alpinejs.dev/directives/model) · [x-text](https://alpinejs.dev/directives/text)

For localized input punctuation, pass `inputLocale` explicitly. Keep exact form input as a string with `type="text"` and a suitable `inputmode`. Numeric modifiers can discard digits or written precision. Native select values are strings. A programmatically supplied numeric `25` retains its separate alias from the selected string `"25"`. `UnitReference` also accepts `{ scheme: 'ucum', code: 'kg' }` and verified ISO 4217 references. [Numeric input rules](numeric-values.md)

## Number-only setup

```js
import Alpine from 'alpinejs'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'

const kit = createQuantityKit({ locale: 'fa-IR' })
Alpine.plugin(createQuantityPlugin({ kit }))
Alpine.start()
```

Use `x-text="$quantity.spell(amount)"` or call `inspectNumber` to obtain a status and detailed number result. `1250000` spells as `یک میلیون و دویست و پنجاه هزار`. A registry is optional for these methods. Formatting calls require a supplied formatter and raise `FORMATTER_REQUIRED` when it is absent. The strict `convert` method uses the kit's registry when configured.

## API and errors

`createQuantityPlugin({ kit, formatter?, magicName? }): QuantityPlugin` returns a registration callback for `Alpine.plugin`. Construct the formatter from the same kit when both APIs should share aliases, profiles, and locale definitions. A plugin uses the supplied instances for its lifetime. `magicName` defaults to `quantity`. Supply names without `$`.

| Method                               | Arguments                                                                                | Result                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `words`, `digits`, `compact`, `both` | `input: unknown`, `unit: UnitReference`, matching `QuantityStyleOptions?`                | Interactive text with the selected number style           |
| `format`                             | `input: unknown`, `unit: UnitReference`, `QuantityFormatOptions?`                        | Interactive text using the formatter defaults and options |
| `mixed`, `auto`                      | `input: unknown`, `unit: UnitReference`, matching `QuantityModeOptions?`                 | Interactive text with the selected mode                   |
| `inspect`                            | `input: unknown`, `unit: UnitReference`, `QuantityFormatOptions?`                        | `QuantityInspectionResult`                                |
| `isValid`                            | Same arguments as `inspect`                                                              | Whether that quantity operation has a valid result        |
| `formatDetailed`                     | `input: NumericInput`, `unit: UnitReference`, `QuantityFormatOptions?`                   | Strict `QuantityFormatResult`                             |
| `convert`                            | `input: NumericInput`, `from: UnitReference`, `to: UnitReference`, `ConversionSettings?` | Strict `ConversionResult`                                 |
| `decompose`                          | `input: NumericInput`, `unit: UnitReference`, `QuantityModeOptions<'mixed'>?`            | Strict `QuantityDecomposition`                            |
| `spell`                              | `input: unknown`, `SpellNumberOptions?`                                                  | Interactive number spelling                               |
| `inspectNumber`                      | `input: unknown`, `SpellNumberOptions?`                                                  | `NumberSpellingInspectionResult`                          |

Interactive text is blank for expected `empty`, `incomplete`, and `invalid` results. A valid zero formats normally. Use `inspect` or `inspectNumber` to show a validation message. The strict methods expose the core's errors and immutable exact results. Configuration errors and unexpected exceptions propagate. Style and mode helpers accept a matching explicit setting and reject conflicting values with `UNSUPPORTED_FORMAT_COMBINATION`.

For a component that uses several fields from one result, store one inspection per change. Register the following component before `Alpine.start()` in the formatter-backed example.

```js
Alpine.data('quantityField', () => ({
  amount: '',
  inspection: { status: 'empty' },
  refresh() {
    this.inspection = this.$quantity.inspect(this.amount, 'g')
  },
}))
```

```html
<div x-data="quantityField" x-effect="refresh()">
  <label for="field-amount">Weight in grams</label>
  <input
    id="field-amount"
    x-model="amount"
    type="text"
    inputmode="decimal"
    aria-describedby="field-text field-error"
  />
  <output
    id="field-text"
    :dir="inspection.result?.direction ?? 'auto'"
    :lang="inspection.result?.locale ?? 'en'"
    x-text="inspection.result?.text ?? ''"
  ></output>
  <small
    id="field-error"
    x-show="inspection.status === 'invalid'"
    x-text="inspection.message ?? ''"
  ></small>
</div>
```

Use `x-text` for results and messages. Apply the result's `direction` and `locale` in the markup. For frequent updates, select live-region behavior appropriate to the application and the length of its output.

## Formatting options and profiles

```js
$quantity.words('1500', 'g', { mode: 'mixed', units: ['kg', 'g'] })
$quantity.digits('1500', 'g', { mode: 'auto', unitDisplay: 'symbol' })
$quantity.words('10000', 'IRR', { mode: 'target', to: 'TOMAN' })
$quantity.words('15', 'IRR', { mode: 'mixed', units: ['TOMAN', 'IRR'] })
$quantity.compact('1250000', 'TOMAN', { locale: 'fa-IR' })
```

The monetary expressions require an explicitly configured `createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true })`. The ten-rial convention gives `هزار تومان`, `یک تومان و پنج ریال`, and `۱٫۲۵ میلیون تومان` respectively for those three expressions. A different profile can be installed under a separate kit and magic name. Official ISO 4217 IRR remains distinct. Custom unit definitions, unit names, display preferences, and locales come from the same kit and formatter configuration described in the formatting guide. [Currency profiles](currency-data.md) · [Quantity formatting guide](quantity-formatting.md)

## Reactive settings and registration

Pass ordinary reactive data objects for options, exact rationals, unit references, unit arrays, and conversion contexts. The adapter reads recognized own data properties through the host's reactive proxy before passing them to the core. Existing bounds and validation still apply. Formatting rejects unknown option keys. Recognized inputs retain the core's own data-property requirements. Keep registry, kit, formatter, and arbitrary application objects out of these argument structures.

Registration of the same kit, formatter, and name on the same host is idempotent. A conflicting QuantityKit registration raises `DUPLICATE_MAGIC_NAME`. Choose a separate identifier for another configuration. The adapter can track its own names using the public Alpine host and relies on the application to avoid names used by other plugins. Registration stays in place as components are inserted, removed, or morphed.

## CSP and browsers

The adapter delegates expression evaluation to its host. The standard Alpine build uses an evaluator that requires an appropriate application CSP. The named component below can use `@alpinejs/csp` with a separate script asset. The browser suite runs this form with a same-origin `script-src` and without `unsafe-eval`. Browser consumers need ES2020 ESM, native BigInt, and `Intl.getCanonicalLocales`. [Alpine CSP build](https://alpinejs.dev/advanced/csp)

```js
import Alpine from '@alpinejs/csp'
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'

const kit = createQuantityKit({ locale: 'fa-IR' })
Alpine.plugin(createQuantityPlugin({ kit }))
Alpine.data('amountInWords', () => ({
  amount: '',
  get words() {
    return this.$quantity.spell(this.amount)
  },
}))
Alpine.start()
```

```html
<div x-data="amountInWords">
  <label for="csp-amount">Amount</label>
  <input id="csp-amount" type="text" inputmode="decimal" x-model="amount" />
  <output lang="fa-IR" dir="rtl" x-text="words"></output>
</div>
```
