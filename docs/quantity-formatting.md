# Quantity formatting

QuantityKit formats exact quantities as plain text in Persian, American English, and British English. Use the optional formatting entry point with a registry that contains the units your application needs. The formatter accepts the same exact inputs as the arithmetic functions. [Numeric input contract](numeric-values.md)

## Create a formatter

```ts
import { createQuantityKit } from '@zarbinco/quantity-kit'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const registry = createStandardRegistry()
const kit = createQuantityKit({ locale: 'en-US', registry })
const formatter = createQuantityFormatter({ kit })

formatter.formatQuantity('1500', 'g') // '1,500 grams'
formatter.formatQuantity('1500', 'g', { locale: 'fa' }) // '۱٬۵۰۰ گرم'
formatter.formatQuantity('1500', 'g', { numberStyle: 'words' })
// 'one thousand five hundred grams'
```

Pass one of `kit` or `registry`. A kit can carry application aliases, custom locale definitions, and its default locale. Passing `registry` creates a kit for that registry. An operation's `locale` takes precedence over `defaults.locale`, the formatter's `locale`, the kit's locale, and `en-US`, in that order. Each formatter snapshots its defaults and custom preferences. Set a conversion relationship and its context per operation.

An explicit per-call mode or number style discards inherited settings that no longer apply, such as a default `to` in preserve mode or a default `numberingSystem` for words. The effective mode and number style must still be compatible. For example, a formatter with default `numberStyle: 'compact'` needs an explicit supported style when a call switches to mixed mode. A per-call unit list replaces an inherited named preference, and a per-call preference replaces an inherited unit list.

Unit references accept canonical IDs such as `mass.gram`, registered symbols or aliases such as `g`, application string or safe-integer identifiers, and explicit codes such as `{ scheme: 'ucum', code: 'g' }`. Numeric identifier `25` and string identifier `'25'` are distinct. [Unit registry and resolution](unit-conversion.md)

| Method                                          | Result                                                                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `formatQuantity(value, unit, options?)`         | The formatted string.                                                                                                         |
| `formatQuantityDetailed(value, unit, options?)` | The same string and an immutable, JSON-compatible record of the conversion and display.                                       |
| `inspectQuantity(input, unit, options?)`        | An `empty`, `incomplete`, `invalid`, or `valid` result for interactive input.                                                 |
| `decomposeQuantity(value, unit, options?)`      | Exact mixed-unit planning and optional rounding without rendering unit names or number text. The method selects `mixed` mode. |

## Select units and number styles

`mode` selects the display units. Its default is `preserve`. `numberStyle` selects how to express the resulting value. Its default is `digits`.

| Mode       | Behavior                                                                                             | Example                                                    |
| ---------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `preserve` | Resolves the source unit, checks its domain, and displays the quantity in that unit.                 | `1500 g` becomes `1,500 grams`.                            |
| `target`   | Converts once to `to`. Pass `relationship` and `context` when the declared conversion requires them. | `1500 g` becomes `1.5 kilograms`.                          |
| `auto`     | Chooses one eligible unit from a bounded candidate list or preference.                               | `1250 m` becomes `1.25 kilometres` in `en-GB`.             |
| `mixed`    | Decomposes into an ordered chain of compatible units.                                                | `3665 s` becomes `one hour, one minute, and five seconds`. |

| Number style | Behavior                                                                                    | Supported modes              |
| ------------ | ------------------------------------------------------------------------------------------- | ---------------------------- |
| `digits`     | Localized digits, punctuation, and unit names.                                              | All                          |
| `words`      | Localized number spelling and unit grammar.                                                 | All                          |
| `compact`    | Digits followed by a named power of a thousand where applicable.                            | `preserve`, `target`, `auto` |
| `both`       | Numeric text followed by written text in parentheses. Both use the same displayed quantity. | All                          |

```ts
formatter.formatQuantity('1500', 'g', {
  mode: 'target',
  to: 'kg',
  numberStyle: 'words',
  decimalStyle: 'natural',
}) // 'one and a half kilograms'

formatter.formatQuantity('1250', 'm', {
  mode: 'auto',
  locale: 'en-GB',
}) // '1.25 kilometres'

formatter.formatQuantity('1500', 'g', {
  mode: 'mixed',
  units: ['t', 'kg', 'g'],
  locale: 'fa-IR',
  numberStyle: 'words',
}) // 'یک کیلوگرم و پانصد گرم'

formatter.formatQuantity('1500', 'g', {
  mode: 'target',
  to: 'kg',
  locale: 'fa-IR',
  numberStyle: 'both',
  decimalPlaces: 2,
}) // '۱٫۵۰ کیلوگرم (یک ممیز پنج صفر کیلوگرم)'
```

Target mode uses the existing conversion engine for multiplicative, affine, reciprocal, contextual, and declared nonlinear conversions. The registry controls availability, domains, and provenance. For example, `formatter.formatQuantity(32, '°F', { mode: 'target', to: '°C', numberStyle: 'words' })` returns `zero degrees Celsius`. [Conversion models and context](unit-conversion.md)

### Option compatibility

| Option                                   | Where it applies                                                                                                |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `to`                                     | Required in `target`.                                                                                           |
| `relationship`, `context`                | Per-call conversion settings in `target`.                                                                       |
| `units`, `preference`                    | `auto` and `mixed`. Choose at most one.                                                                         |
| `minimumUnit`, `maximumUnit`, `zeroUnit` | `auto` and `mixed`. References must resolve to members of the relevant chain.                                   |
| `threshold`                              | `auto`. The default is `1`. Supply a positive exact value, using canonical numeric syntax for text.             |
| `showZeroParts`                          | `mixed`. The default is `false`.                                                                                |
| `numberingSystem`, `grouping`            | `digits`, `both`, and `compact`.                                                                                |
| `fractionDisplay`                        | `digits` and `both`. The default is `decimal`. Choose `ratio` to display an exact ratio when a decimal repeats. |
| `decimalStyle`, `largeNumberPolicy`      | `words` and `both`. The defaults are `digits` and `error`.                                                      |
| `compactOverflow`                        | `compact`. The default is `error`. Choose `standard` for ordinary digits beyond the available named scales.     |
| `decimalPlaces`, `trailingZeros`         | All styles. Explicit places take precedence over retained written precision. See the precision policy below.    |
| `roundingMode`                           | All styles, with explicit `decimalPlaces`.                                                                      |
| `locale`, `inputLocale`                  | All modes and styles. Output and parsing use independent locale settings.                                       |
| `unitDisplay`, `unitFallback`            | All modes and styles. The defaults are `long` and `error`.                                                      |

`unitDisplay` also accepts `short` and `symbol`. A missing short form uses the long form. For otherwise missing localization, `unitFallback: 'symbol'` and `unitFallback: 'id'` allow the corresponding fallback. Incompatible options produce `UNSUPPORTED_FORMAT_COMBINATION` or the relevant numeric or option error.

## Automatic selection and display preferences

Automatic selection sorts allowed units by exact scale and requires distinct scales within the source's exact multiplicative conversion group. It chooses the largest permitted unit whose converted magnitude reaches `threshold`. If none reaches it, the smallest eligible unit is selected. Candidates outside their exact conversion domain are ineligible. For an input of zero, the default is the source unit if permitted, then the smallest eligible unit. Set `zeroUnit` to choose a particular permitted unit.

`minimumUnit` and `maximumUnit` bound the chain inclusively. When display rounding crosses the threshold for a larger eligible unit, the formatter reapplies precision to that unit's conversion of the original exact value. It promotes upward while the promoted display still reaches the threshold. For example, `999.999 g` at whole-unit precision with `half-up` and candidates `['kg', 'g']` displays `1 kilogram`.

`STANDARD_DISPLAY_PREFERENCES` supplies these immutable preferences. Without `units` or `preference`, the formatter looks up the source's conversion group, using `digital-decimal` for digital storage. The preference is independent of output locale. A partial registry must contain the units in the chosen chain. A missing unit is reported by the registry, and a missing preference yields `MISSING_DISPLAY_PREFERENCE`.

| Preference        | Largest to smallest                                        |
| ----------------- | ---------------------------------------------------------- |
| `mass`            | tonne, kilogram, gram, milligram                           |
| `length`          | kilometre, metre, centimetre, millimetre                   |
| `area`            | square kilometre, hectare, square metre, square centimetre |
| `volume`          | litre, millilitre                                          |
| `volume-cubic`    | cubic metre, litre, millilitre                             |
| `duration`        | week, day, hour, minute, second                            |
| `digital-decimal` | terabyte, gigabyte, megabyte, kilobyte, byte               |
| `digital-binary`  | tebibyte, gibibyte, mebibyte, kibibyte, byte               |
| `imperial-length` | mile, yard, foot, inch                                     |

Pass `preferences` at creation to add a chain or replace a standard preference for that formatter. Preference names use lowercase ASCII letters, digits, and interior hyphens, with a leading letter.

```ts
const warehouse = createQuantityFormatter({
  kit,
  preferences: { 'stock-mass': ['kg', 'g'] },
})

warehouse.formatQuantity('1500', 'g', {
  mode: 'mixed',
  preference: 'stock-mass',
  numberStyle: 'words',
}) // 'one kilogram and five hundred grams'
```

## Mixed decomposition and carry

Supply units in strictly descending order, with positive exact multiplicative factors in a single conversion group and integral scale ratios between adjacent units. Duplicate units, equal scales, approximate factors, and affine units are rejected. For quantities related by a contextual, reciprocal, or nonlinear conversion, perform that conversion explicitly before decomposing the result in a compatible group.

The planner converts the exact source quantity to the smallest selected unit. It applies requested rounding once to that **signed total**, then decomposes the magnitude. Every component before the last position is a whole number. The last position retains the exact remainder. `showZeroParts: true` includes zero positions in a nonzero decomposition. A zero total displays one part, preferring `zeroUnit`, then the source unit when permitted, then the smallest selected unit. A short chain or bounds can limit the unit positions while preserving the final remainder.

Group bounds apply to the complete exact quantity during conversion. Each emitted component must also satisfy its own unit's inclusive bounds. The planner checks the component's exact value after decomposition and any requested rounding, with the sign of the whole quantity applied. A displayed zero is checked whether selected by `zeroUnit` or included by `showZeroParts`. Omitted zero positions require no check. An invalid component raises `OUTSIDE_CONVERSION_DOMAIN`. The same policy applies to `decomposeQuantity`.

| Exact input and chain                           | Display precision       | Result                                                              |
| ----------------------------------------------- | ----------------------- | ------------------------------------------------------------------- |
| `1500.125 g` with kilogram and gram             | Exact                   | `1 kilogram and 500.125 grams`                                      |
| `1500.125 g` with kilogram, gram, and milligram | Exact                   | `1 kilogram, 500 grams, and 125 milligrams`                         |
| `1999.6 g` with kilogram and gram               | Whole gram, `half-up`   | `2 kilograms`                                                       |
| `3599.9 s` with hour, minute, and second        | Whole second, `half-up` | `1 hour`                                                            |
| `999999.9 g` with tonne, kilogram, and gram     | Whole gram, `half-up`   | `1 tonne` in `en-GB`                                                |
| `-1500.1 g` with kilogram and gram              | Whole gram, `floor`     | `negative one kilogram and five hundred one grams` in `en-US` words |

In a rendered list, English uses a serial comma for three or more named components. Persian joins named components with `و`. Symbol lists with three or more components use spaces, as in `1 h 1 min 5 s`. The sign applies once to the complete quantity, and a rounded zero has sign `0`.

```ts
const duration = formatter.decomposeQuantity('3665', 's', {
  units: ['h', 'min'],
})
duration.displayParts
// [
//   { unit: 'duration.hour', value: { numerator: '1', denominator: '1' } },
//   { unit: 'duration.minute', value: { numerator: '13', denominator: '12' } },
// ]
```

## Precision, digits, and grammar

The exact conversion is authoritative. Display rounding changes `displayed` and, when the value changes, sets `changedByRounding`. The conversion engine checks the exact source and destination against their domains. A rounded presentation can differ from those exact values. Mixed components describe fragments of the whole and are recombined for its represented value.

Set `decimalPlaces` for fixed precision. If a value fits exactly, a rounding mode is optional. Otherwise the formatter raises `ROUNDING_REQUIRED` unless the call explicitly selects `toward-zero`, `away-from-zero`, `floor`, `ceil`, `half-up`, `half-down`, or `half-even`. Mixed precision applies in the smallest selected unit. Compact precision applies to the coefficient.

`trailingZeros: 'trim'` is the default when inferring precision. `'preserve'` retains a plain decimal input's written fractional places in preserve mode or an identity conversion, including automatic selection that retains the source. Transformed targets, mixed results, and compact coefficients use their own scale. Scientific notation, integers supplied as numbers or `bigint`, and rational objects supply no written fractional width. Explicit `decimalPlaces` takes precedence. English unit inflection uses the visible precision of decimal output, so `1 kilogram` and `1.0 kilograms` reflect different displayed operands.

Set `inputLocale` to parse localized separators, such as the decimal `٫` and group `٬` in Persian. Omitting it uses canonical numeric syntax. The default output numbering system is Persian `arabext` for `fa-IR` and Latin `latn` for English and custom locales. Choose `latn`, `arabext`, or `arab` to override the glyphs. Locale punctuation stays independent of the glyph selection. `grouping: false` disables thousands grouping.

`decimalStyle: 'digits'` spells fractional digits individually. `place-value` names the decimal place. `natural` uses exact fractional wording, including `half a kilogram`, `a quarter of a kilogram`, `half an hour`, and `نیم کیلوگرم`. Unknown English articles or unfamiliar denominators use explicit wording such as `seven over eleven of one kilogram`. Whole and mixed values use the locale's grammatical forms, including `foot` and `feet` and `litre` and `litres`. Persian standalone unit names generally use the same form across cardinal values. [Number spelling and fractions](number-spelling.md)

For a non-terminating decimal, choose natural words, numeric `fractionDisplay: 'ratio'`, or explicit `decimalPlaces` and `roundingMode`. In `both` style, the two requested representations must each support the displayed value. `decomposeQuantity` can return an exact rational remainder directly.

For custom locales, natural fractional wording uses the locale's plural callback with exact decimal operands when the displayed magnitude has a terminating expansion. The formatter uses an existing display decimal when available. A repeating fraction or a finite decimal beyond the existing numeric output limits uses the `other` unit form for natural words. The fractional amount remains exact. Built-in Persian and English retain their natural-fraction grammar.

## Currency quantities and compact scales

Currencies use the registered units and display names. A currency exchange requires `target` mode, a declared relationship, and its explicit quote. Decimal places and cash precision are application choices. The formatter leaves them unset by default. [Currency data, profiles, and exchange quotes](currency-data.md)

To use stored `IRR` identifiers for legacy rials, opt in to the Iranian monetary profile and its string alias. The profile controls the ratio, and the default profile defines ten rials per toman. An explicit ISO 4217 reference `{ scheme: 'iso-4217', code: 'IRR' }` still resolves to `currency.irr`. The profile can be independently configured with `rialsPerToman` and `version`.

```ts
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'

const legacyRegistry = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
  ],
})
const legacy = createQuantityFormatter({
  registry: legacyRegistry,
  locale: 'fa-IR',
})

legacy.formatQuantity('10000', 'IRR', { numberStyle: 'words' })
// 'ده هزار ریال'
legacy.formatQuantity('10000', 'IRR', {
  mode: 'target',
  to: 'TOMAN',
  numberStyle: 'words',
})
// 'هزار تومان'
legacy.formatQuantity('15', 'IRR', {
  mode: 'mixed',
  units: ['TOMAN', 'IRR'],
  numberStyle: 'words',
})
// 'یک تومان و پنج ریال'
legacy.formatQuantity('1250000', 'TOMAN', { numberStyle: 'compact' })
// '۱٫۲۵ میلیون تومان'
```

Use an explicit major and minor chain for monetary subdivisions. The catalog registers six named minor units for AED, BHD, EUR, GBP, KWD, and USD. An application can register additional compatible subdivisions and provide names. A requested unregistered minor unit produces `UNKNOWN_UNIT`. For a currency without a compatible subdivision, ordinary decimal display is available in `preserve` or `target` mode.

```ts
formatter.formatQuantity('12.34', 'USD', {
  mode: 'mixed',
  units: ['USD', 'currency.usd-cent'],
  numberStyle: 'words',
}) // 'twelve US dollars and thirty-four cents'

formatter.formatQuantity('1.999', 'USD', {
  mode: 'mixed',
  units: ['USD', 'currency.usd-cent'],
  numberStyle: 'words',
  decimalPlaces: 0,
  roundingMode: 'half-up',
}) // 'two US dollars'
```

Compact formatting chooses an exact power of 1,000 for the selected unit and expresses a decimal coefficient. Named scales are available for the three built-in locales up to the `10^63` scale, with magnitude below `10^66`. For example, `1500000 g` in preserve mode can display `1.5 million grams`, while auto mode can select `1.5 tonnes` in `en-GB`. If coefficient rounding reaches 1,000, the formatter promotes the scale and rounds again from the original exact value. With zero decimal places and `half-up`, `999999` tomans displays `1 million tomans` in English. `compactOverflow: 'standard'` selects ordinary digits and ordinary display precision when a named scale is unavailable. Compact unit inflection uses the complete represented quantity.

## Custom registries, names, and locales

Applications can wrap a partial registry, preserve kit-specific aliases, and customize localized names. The standard localizer recognizes documented dynamic prefix IDs once the configured registry can resolve the unit. For custom units, supply explicit names with `createUnitLocalizer` or a compatible provider. [Standard and derived names](standard-catalogs.md#unit-names-and-symbols)

```ts
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import { createUnitLocalizer } from '@zarbinco/quantity-kit/catalog/localization'

const stockKit = createQuantityKit({
  registry: createCatalogRegistry({ catalogs: [massCatalog] }),
  unitAliases: [
    [25, 'mass.kilogram'],
    ['25', 'mass.gram'],
  ],
})
const stock = createQuantityFormatter({
  kit: stockKit,
  unitLocalizer: createUnitLocalizer([
    {
      unit: 'mass.kilogram',
      locale: 'en-US',
      long: { one: 'stock kilo', other: 'stock kilos' },
    },
  ]),
})

stock.formatQuantity(2, 25) // '2 stock kilos'
stock.formatQuantity(2, '25') // '2 grams'
```

For a custom output locale, register a `LocaleDefinition` through `createQuantityKit({ locales: [...] })` and provide unit names for that locale through a localizer. The formatter shares the kit's number spelling, plural-category callbacks, joining words, and text direction. Locale aliases `en` and `fa` select `en-US` and `fa-IR`. Localized input parsing continues to use the supported numeric input locales. [Custom locale registration](number-spelling.md#custom-output-locales)

For applications supplying all required names, import `createCustomQuantityFormatter` from `@zarbinco/quantity-kit/formatting`. This factory requires a `unitLocalizer` with own function properties `getUnitName` and `getUnitLocalization`. It can be tree-shaken independently of the full built-in name tables when the application also supplies a small registry and its own name provider. Import only the catalog families you use. Numeric, spelling, and conversion consumers can keep importing from the root entry. [Browser bundle verification](../scripts/check-browser-bundles.mjs)

The packed-package browser fixture formats the same mass conversion with two localizers. Rolldown 1.3.4 produced minified ES2020 ESM bundles of 114,186 bytes for the standard localizer and 75,736 bytes for the custom provider. Their gzip sizes were 36,321 and 23,642 bytes. The fixture measures these imports and excludes source maps.

```ts
import { createCustomQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const gramNames = { long: { one: 'gram', other: 'grams' }, symbol: 'g' }
const gramsOnly = createCustomQuantityFormatter({
  kit: stockKit,
  unitLocalizer: {
    getUnitLocalization: (unit) =>
      unit === 'mass.gram' ? gramNames : undefined,
    getUnitName: (unit, settings = {}) => {
      if (unit !== 'mass.gram')
        throw new Error('This formatter supports grams only.')
      if (settings.display === 'symbol') return gramNames.symbol
      return settings.category === 'one'
        ? gramNames.long.one
        : gramNames.long.other
    },
  },
})

gramsOnly.formatQuantity(2, 'g') // '2 grams'
```

## Structured output and inspection

Detailed results retain `conversion.original` in `conversion.from`, the exact `conversion.value` in `conversion.to`, and the rounded or exact `displayed` value in `conversion.to`. The existing conversion record includes its model, exactness, provenance, and relationship ID where applicable. `changedByRounding` reports a display value change independently of the conversion's exactness classification.

`displayParts` contain a canonical `unit`, an unsigned exact `value`, and the part's `numberText`, `unitText`, and `text`. The result's `sign` applies to the whole list. Compact parts may also contain `compact` with the localized scale `name`, decimal exponent `power`, unsigned exact `coefficient`, and its ASCII `decimal` text. Multiplying the coefficient by `10^power` reconstructs that part's magnitude. Every exact value has string `numerator` and `denominator` properties, including for integers. The result and its nested records are immutable and serialize with ordinary `JSON.stringify`.

At result level, `text` is the ready-to-display string. `numericText` and `writtenText` are present when requested by the number style. The result also identifies `mode`, `numberStyle`, `locale`, and `direction`. The formatter emits plain text without inserting bidirectional controls. Use the returned direction in the presentation layer and render the text as text content.

```ts
const result = formatter.formatQuantityDetailed('-1500', 'g', {
  mode: 'mixed',
  units: ['kg', 'g'],
  numberStyle: 'both',
})
result.sign // -1
result.numericText // '-1 kilogram and 500 grams'
result.writtenText // 'negative one kilogram and five hundred grams'
result.displayed // { numerator: '-1500', denominator: '1' }
JSON.stringify(result)

formatter.inspectQuantity('', 'g') // { status: 'empty' }
formatter.inspectQuantity('12.', 'g') // { status: 'incomplete' }
formatter.inspectQuantity('۱۲٫', 'g', { inputLocale: 'fa-IR' })
// { status: 'incomplete' }
formatter.inspectQuantity('abc', 'g')
// { status: 'invalid', code: 'INVALID_NUMERIC_INPUT', message: ... }
formatter.inspectQuantity('0', 'g') // { status: 'valid', result: ... }
```

Inspecting empty or incomplete input returns without running a conversion. Expected input, conversion, range, and missing-name failures return `invalid` with a stable `code` and `message`. Invalid option objects, unsupported output locale configuration, and unexpected application errors throw.

## Errors and limits

`QuantityKitFormattingError` exposes a machine-readable `code` for formatting-specific failures.

| Error code                                                              | Condition                                                                                                               |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `INVALID_FORMAT_OPTIONS`, `INVALID_FORMAT_MODE`, `INVALID_NUMBER_STYLE` | Invalid settings or an unsupported mode or number style.                                                                |
| `TARGET_UNIT_REQUIRED`                                                  | `target` mode needs an explicit destination.                                                                            |
| `INVALID_DISPLAY_CHAIN`                                                 | Empty, repeated, equal-scale, or incorrectly ordered units, invalid mixed ratios, or bounds outside the permitted list. |
| `INCOMPATIBLE_DISPLAY_UNITS`                                            | An auto or mixed candidate is outside the source group or lacks an exact multiplicative model.                          |
| `MISSING_DISPLAY_PREFERENCE`                                            | No configured or standard chain matches the requested preference.                                                       |
| `UNSUPPORTED_FORMAT_COMBINATION`                                        | Options conflict with one another or with the selected mode or number style.                                            |
| `UNSUPPORTED_COMPACT_RANGE`                                             | A compact result needs an unavailable named scale.                                                                      |
| `FORMATTING_LIMIT_EXCEEDED`                                             | A list, number of preferences, or rendered output exceeds a formatting bound.                                           |

The formatter forwards existing numeric, conversion, spelling, and localization errors where applicable. Examples include `ROUNDING_REQUIRED`, `NON_TERMINATING_DECIMAL`, `MISSING_CONVERSION_CONTEXT`, `OUTSIDE_CONVERSION_DOMAIN`, `UNKNOWN_UNIT`, and `MISSING_UNIT_LOCALIZATION`.

`FORMATTING_LIMITS` exposes a maximum of 32 display units, 64 custom preferences, and 65,536 UTF-16 code units of generated text. Preference names are limited to 64 characters. Output locale identifiers are limited to 255 code units. The existing numeric, registry, and spelling limits still apply, including 1,024 maximum decimal places and bounded rational components and intermediates. The compact loop is bounded by the supported scale range. [Numeric limits](numeric-values.md#resource-limits) · [Registry limits](unit-conversion.md#exactness-results-and-limits) · [Spelling limits](number-spelling.md#limits-and-errors)
