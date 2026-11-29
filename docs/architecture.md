# QuantityKit architecture

QuantityKit is designed for exact quantity calculations and localized presentation in browsers and Node.js. Deterministic operations use local data and caller-provided context. The core uses standard JavaScript APIs and has no framework or service dependencies.

The package provides an exact numeric engine, immutable unit registries and conversion, opt-in standard catalogs, unit names and number spelling for Persian and English, cardinal plural selection, and isolated instance configuration. Quantity formatting and framework adapters remain planned. [README](../README.md)

## Module boundaries

| Module                         | Responsibility                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `src/index.ts` and `src/core/` | Public exports, instance configuration, and the public error contract.                                |
| `src/numeric/`                 | Exact values, validated numeric input, comparison, serialization, rounding, and work limits.          |
| `src/registry/`                | Canonical identifiers, explicit alias lookup, and validation of registry definitions.                 |
| `src/conversion/`              | Quantity-kind compatibility, conversion models, and required context.                                 |
| `src/dimensions/`              | Normalized SI dimensional vectors and dimensional arithmetic.                                         |
| `src/units/`                   | Prefix and compound construction from registered definitions.                                         |
| `src/locales/`                 | Built-in language rules, exact cardinal plural categories, locale resolution, and custom definitions. |
| `src/spelling/`                | Validation, exact display precision, text assembly, and structured results.                           |
| `src/formatting/`              | Unit selection, decomposition, number rendering, and assembly of text and structured parts.           |
| `src/adapters/alpine/`         | Integration with the Alpine instance owned by the application.                                        |

Numeric primitives are independent of language, presentation, and unit definitions. Spelling consumes numeric values and locale definitions. Registry and conversion code may depend on numeric primitives and canonical identifiers. Reference definitions provide data to the registry and conversion engine. Formatting can coordinate numeric, registry, conversion, and locale capabilities. Framework adapters consume the public core API. Keep dependencies acyclic and add directories as they gain implementations.

The `createQuantityKit` factory builds an isolated instance from validated defaults and application configuration. It defaults to `en-US` and canonicalizes the configured locale with `Intl.getCanonicalLocales`. Instances can share immutable registries and keep their own aliases. Copy or validate caller-owned configuration at the boundary and keep mutable lookup state private. Conversion definitions are data or trusted application functions. The runtime keeps calculation independent of presentation and application side effects.

## Numeric contract

The numeric engine represents values internally with native `bigint` numerators and denominators. It reduces values by their greatest common divisor, keeps denominators positive, and represents zero as `0/1`. This supports negative values, large integers, finite decimals, and rational values with repeating decimal expansions. Arithmetic preserves exact values and comparison uses integer operations within checked work limits. Multiplication and division cancel common factors before taking products. Public functions return immutable `ExactValue` objects with decimal-string components that can be passed back after JSON serialization and runtime validation.

The parser processes decimal text directly as an integer coefficient and scale and checks rational components before arithmetic. Canonical parsing supports decimal and scientific notation and slash fractions. Explicit input locale policies for `fa-IR`, `en-US`, and `en-GB` validate decimal punctuation and grouping. Digit normalization maps Latin (`latn`), Arabic-Indic (`arab`), and Persian (`arabext`) digits without rewriting unrelated characters. The numeric API accepts JavaScript `number` values that are safe integers. Input inspection distinguishes empty, incomplete, invalid, and valid text and retains the written fractional digit count separately from its exact value.

Rounding is an explicit operation with decimal places and a named mode. It preserves the source value and reports whether the rounded result changed its numeric value. Decimal serialization can emit exact terminating expansions, pad to fixed precision, or apply explicit rounding when requested. These operations are available independently of the QuantityKit instance. See [Numeric Values](numeric-values.md) for input syntax, error codes, and limits.

Conversion factors can be supplied as exact numeric inputs and are normalized when the registry is built. Approximate relationships and contextual measurements carry their classifications and provenance even when their supplied values are represented as exact rationals. Display precision is a separate operation.

### Resource limits

The exact engine checks input length, digit count, and exponent magnitude before constructing large integers or powers of ten. `NUMERIC_LIMITS` sets fixed bounds for rational components, intermediate arithmetic, decimal places, and output length. Work outside those bounds raises a numeric error. Number spelling adds limits for integer word scales, further linguistic work, and generated text.

## Number spelling and locale definitions

Spelling resolves a specific output locale and validates input through the exact numeric engine. It applies requested precision and rounding before language rules render the value. The same rendering pipeline returns plain text, an immutable detailed result, or an input inspection result. Decimal spelling reads validated digits or positional fractions. Natural spelling uses the normalized rational and uses its exact ratio when the locale has no ordinary fraction term. Cardinal plural selection evaluates the visible decimal form and its fractional length directly, using language rules without floating-point conversion.

The built-in output locales are `fa-IR`, `en-US`, and `en-GB`. American and British English share vocabulary and scale definitions but use different conjunction and sign rules. Persian uses its own vocabulary and compositional scale convention. Custom definitions supply language-specific cardinal, fractional, and plural behavior and are validated and scoped to the instance that receives them. Built-in spellings, applications' measurement preferences, and numeric input locales are independent. A new output language can use the application’s canonical numeric values without adding a parsing locale or changing the numeric engine. See [Number Spelling](number-spelling.md) for grammar, locale registration, and limits.

## Unit identification and registries

Use stable, namespaced canonical IDs such as `mass.gram`, `mass.kilogram`, `mass.tonne`, `length.meter`, `length.kilometer`, `area.square-meter`, `volume.liter`, `volume.milliliter`, and `currency.toman`. Canonical IDs are independent of language. `isCanonicalUnitId` checks for two dot-separated segments. Each starts with a lowercase ASCII letter and uses lowercase ASCII letters, digits, and single interior hyphens. The registry validates membership and starts with application-supplied definitions.

Keep each unit's canonical ID, quantity kind, physical dimensions, standard codes, display symbols, and localized names independent. A registry can store explicit mappings to UCUM and ISO 4217 alongside application aliases. Standards mappings carry their scheme and comparison rules. Symbol case is significant for units such as `mg` and `Mg`. A bare name or symbol such as `ton`, `gallon`, `ounce`, `dollar`, or `$` requires an explicit mapping or an ambiguity outcome. Locale preferences alone do not identify a unit.

Applications can assign external identifiers such as `25`, `KG01`, or `weight_kg` to `mass.kilogram`, and `100` to `currency.toman`. Aliases are scoped to an instance or its explicitly supplied registry. Numeric aliases must be safe JavaScript integers, with `0` and `-0` treated as the same key. String aliases must contain a non-whitespace character and compare exactly, including case, spacing, and leading zeros. The number `25` and the string `"25"` are separate keys. Configuration rejects duplicate keys and conflicting canonical or registry mappings. `getUnitAlias` returns an instance mapping or `undefined` if absent. `resolveUnit` also checks registry membership.

## Conversion models

Use both physical dimensions and quantity kinds when determining compatibility. Energy and torque can share dimensional exponents while remaining distinct kinds. Absolute temperatures and temperature differences require separate rules. A cross-kind conversion is possible only through an explicit transformation with the relevant domain and context.

| Model             | Operation and example                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Multiplicative    | Apply an exact rational or declared approximate factor, as in a gram-to-kilogram conversion.                 |
| Affine            | Apply a factor and offset for absolute Celsius and Fahrenheit. A temperature difference uses only a factor.  |
| Reciprocal        | Invert within the declared domain, as in distance per fuel versus fuel per distance. Validate zero inputs.   |
| Context-dependent | Validate caller-supplied density for mass-to-volume conversion, package sizes for counts, or exchange rates. |
| Nonlinear         | Use a registered, deterministic function with declared input domain, precision, and context requirements.    |

Each ordinary group has one exact factor-one reference unit. Conversion first checks domains, then uses the source and target relationships to that basis. Cross-group conversion uses one registered bridge and requires a relationship identifier when multiple direct bridges apply. Contextual and nonlinear bridges validate required values, units, and applicability before execution. Declared approximation in the applied relationships or context propagates to the result. The result retains the unrounded value and provenance.

Compound construction requires an explicit coherent factor for each participating reference group. The constructor combines multiplicative scales and dimensional exponents, checks the declared kind's dimensions, and normalizes to the target group's reference scale. Prefix factors apply before powers. See [Unit Conversion](unit-conversion.md) for registration, models, domain rules, and construction examples.

## Formatting and localization

Use three independent policy choices when formatting a quantity. Locale, digit system, precision, and rounding mode are additional rendering options.

| Policy         | Options                                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit selection | `preserve` retains the source, `target` selects an explicit ID, `auto` uses configured preferences, and `mixed` decomposes the value across an agreed unit chain. |
| Number style   | `digits` renders numeric text, `words` spells the value, and `compact` abbreviates numeric magnitude using locale data.                                           |
| Unit display   | `long` selects full unit names, `short` selects abbreviated names, and `symbol` selects defined symbols.                                                          |

An input of 1500 grams could render as “1500 grams,” “one thousand five hundred grams,” “1.5 kilograms,” “one point five kilograms,” or “one kilogram and five hundred grams.” Each selection derives from the same underlying value. Changing the display locale to Persian changes the presentation of the selected quantities. The formatted result can include text and structured parts with canonical unit IDs, exact or approximate values, and localized display tokens for the number, sign, unit, separators, or conjunctions.

For mixed units, decompose with an ordered chain compatible with the requested quantity kind and preserve the sum expressed in the reference unit. Apply the requested rounding to the smallest retained component and carry into adjacent components before rendering. For example, rounding the last component of a duration can carry seconds into minutes and then minutes into hours. Keep sign handling consistent across components. Treat empty input as absent and preserve zero as a valid quantity. Locale rules govern plural categories and conjunctions based on displayed components and their precision.

Future quantity formatting can reuse spelling and plural selection. Unit labels and their grammatical forms belong to presentation locale data. The numeric parser supplies its own explicit input policy, and presentation locale modules can be added independently of exact arithmetic and conversion. Let applications configure language, region, measurement preference, and conversion policy independently. For example, an English-language interface can prefer metric output, and a Persian interface can display the currency the caller selected.

`Intl` supplies locale tag canonicalization and can supply numeric formatting parts or list patterns where appropriate. Preserve exactness at the `Intl` boundary and document when locale data varies by runtime. Number spelling and cardinal plural selection use the package's own locale rules. Conversion uses registry-defined relationships. [ECMAScript Internationalization API specification](https://tc39.es/ecma402/)

## Catalog and currency profiles

Catalog subpaths expose immutable definitions by quantity family. `createCatalogRegistry` gathers their dependencies and validates the combined records with the same engine used for custom registries. The package build shares registry internals across the root and subpath entry points. Currency metadata and localized names have independent entry points. The combined catalog enables ordinary units and currencies. Density bridges, packaging profiles, Iranian monetary profiles, and exchange relationships are explicit application choices. [Standard catalogs](standard-catalogs.md) · [Supported units](unit-reference.md)

Ordinary currency selections share verified definitions by code. Equivalent selections reuse those identities during composition, and custom catalog conflicts still raise registry errors. An explicit Iranian profile policy can replace the ordinary currency catalog’s `IRR` string alias during composition while preserving the ISO 4217 code mapping. Standard prefix names derive from approved base identities and the same SI and IEC tables used for exact factors. Localization can describe an on-demand unit before an application registers it. [Currency data](currency-data.md) · [Prefixed units](standard-catalogs.md#prefixed-units-and-compound-names)

Apply SI prefixes from quecto through quetta according to each unit's permitted prefixes. These prefixes scale unit definitions. Word scales such as “million” describe numbers within a locale. Mixed-unit chains are ordered decompositions, such as hours, minutes, and seconds. Give each its own data and policy. [BIPM SI prefixes](https://www.bipm.org/en/measurement-units/si-prefixes/)

Record each definition's source, version or effective date where relevant, exactness, and attribution. Verify the license and redistribution terms before importing data. Use these sources for the corresponding conventions and identifiers.

- SI definitions and prefix rules. [BIPM SI Brochure](https://www.bipm.org/en/si-brochure-9)
- US interpretation and guidance on SI and customary quantities. [NIST International System of Units](https://www.nist.gov/programs-projects/international-system-units-si) and [NIST Guide to the SI](https://www.nist.gov/pml/special-publication-811)
- Interoperable unit codes and expression syntax. [UCUM specification](https://ucum.org/ucum)
- Locale conventions for numbers, currencies, measurements, and unit patterns. [Unicode CLDR numbers](https://unicode.org/reports/tr35/tr35-numbers.html) and [general conventions](https://unicode.org/reports/tr35/tr35-general.html#Unit_Elements)
- Current and historical currency codes and minor-unit metadata. [SIX ISO 4217 maintenance data](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html)

Currency identifiers and standard codes define identity. Localized names and symbols, display precision, and minor-unit metadata inform presentation. A currency profile specifies fixed unit relationships using exact factors and carries a version or effective period. In particular, a caller must select the profile that defines the Iranian rial and toman relationship for its application and period. Application-specific aliases can point to those units without encoding a relationship in the numeric engine. A conversion between currencies accepts an explicit rate and associated context, such as effective time and quoted direction. QuantityKit performs the calculation locally with the supplied data.

## Public API and errors

The package root exposes numeric, spelling, plural, registry, conversion, prefix, and compound operations. A registry-backed `kit.convert` provides an exact structured quantity for later presentation. Decomposition and quantity formatting remain planned.

Configuration violations use stable, machine-readable `QuantityKitConfigurationError` codes. A missing alias is a normal lookup outcome. Strict numeric operations use `QuantityKitNumericError` for invalid values and impossible operations. Number spelling reuses these errors and adds `QuantityKitSpellingError` for locale and rendering failures. Inspection surfaces expected input and rendering failures as data. Invalid options and unexpected exceptions propagate. Future framework adapters can translate ordinary failures into UI behavior while retaining the exact value when valid.

`QuantityKitConversionError` covers registry validation, resolution, domain, context, and conversion-path errors. Exact arithmetic preserves the numeric error contract. Unexpected trusted callback exceptions propagate.

| Configuration error code | Condition                                                             |
| ------------------------ | --------------------------------------------------------------------- |
| `INVALID_OPTIONS`        | Options are supplied as an array, `null`, or a non-object value.      |
| `INVALID_LOCALE`         | The locale is a non-string value or an identifier rejected by `Intl`. |
| `INVALID_UNIT_ALIASES`   | The alias list is supplied in a form other than an array.             |
| `INVALID_UNIT_ALIAS`     | An entry is malformed or contains an invalid identifier.              |
| `DUPLICATE_UNIT_ALIAS`   | An external identifier appears more than once in the list.            |

## Proposed Alpine and Livewire integration

An optional `@zarbinco/quantity-kit/alpine` entry point would register a `$quantity` magic property with the host's Alpine instance and use that application's QuantityKit configuration. Standalone Alpine and Livewire 3 and 4 would share the same adapter. The adapter would compute display text as local state changes and keep network activity, styling, and DOM behavior under the host framework's control. With Livewire, use the Alpine instance already provided by the application and read values through `$wire`. [Alpine extension API](https://alpinejs.dev/advanced/extending) and [Livewire 3](https://livewire.laravel.com/docs/3.x/alpine) and [Livewire 4](https://livewire.laravel.com/docs/4.x/alpine) integration guides.

The following examples illustrate the proposed entry point and template behavior.

```js
import QuantityKit from '@zarbinco/quantity-kit/alpine'

Alpine.plugin(QuantityKit)
```

```html
<span x-text="$quantity.words(amount, 'TOMAN')"></span>
```

```html
<div x-data>
  <input type="text" wire:model="amount" />
  <span x-text="$quantity.words($wire.amount, 'TOMAN')"></span>
</div>
```

```html
<span x-text="$quantity.words($wire.amount, $wire.unit_id)"></span>
```

`TOMAN` would be an application-defined alias. A locally edited value would update the preview immediately. Livewire's own binding options govern when server synchronization occurs. The adapter would rely on the host's normal text binding and leave the DOM outside those bindings untouched.
