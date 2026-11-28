# Number spelling

QuantityKit spells exact numbers as plain text in Persian, American English, and British English. The standalone functions and their instance counterparts accept the exact input types described in [Numeric Values](numeric-values.md).

## Locale selection

Set `locale` to select output and `inputLocale` to parse localized numeric text. Omitting `inputLocale` keeps canonical parsing. The standalone output default is `en-US`. An instance uses its configured locale unless the call supplies a different one. Locale identifiers are canonicalized, so `fa-ir` resolves to `fa-IR`. The explicit aliases are `en` for `en-US` and `fa` for `fa-IR`. Unsupported output locales produce `UNSUPPORTED_OUTPUT_LOCALE` when the operation runs.

```ts
import { spellNumber } from '@zarbinco/quantity-kit'

spellNumber('۱٬۲۵۰', { inputLocale: 'fa-IR', locale: 'en-US' })
// 'one thousand two hundred fifty'

spellNumber('1,250', { inputLocale: 'en-US', locale: 'fa-IR' })
// 'هزار و دویست و پنجاه'
```

## Integer conventions and scale range

| Output locale | Conventions                                                                                                                                                                        | Example                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `en-US`       | Lowercase, hyphenated compound tens, and no conjunction in ordinary integer cardinals. A negative value begins with `negative`.                                                    | `negative one hundred twenty-five`       |
| `en-GB`       | Shared English vocabulary, with `and` after hundreds before a nonzero remainder and before a final group below 100 when higher groups exist. A negative value begins with `minus`. | `minus one thousand one hundred and one` |
| `fa-IR`       | Formal Persian with Persian `ی` and `ک`. Join nonzero components with `و`, and treat a single thousand as `هزار`. A negative value begins with `منفی`.                             | `منفی هزار و دویست و پنجاه`              |

Examples of the British convention include `one thousand and one`, `one million one hundred`, and `one million one thousand and one`. All three locales omit zero-valued scale groups. Zero is spelled without a sign. References for the shared conventions include [Persian cardinal numerals](https://www.dastur.info/persian-grammar/6-numerals/6%E2%80%A21-counting-numerals/6%E2%80%A21%E2%80%A21-cardinal-numerals/) and [Cambridge English Grammar Today](https://dictionary.cambridge.org/grammar/british-grammar/commas).

Both English locales use short-scale naming for integers with magnitude below `10^66`. The highest named group is `10^63`, vigintillion. Each step uses an exact power of one thousand. [UC Berkeley Math Circle notes on large numbers](https://mathcircle.berkeley.edu/sites/default/files/archivedocs/2012_2013/lectures/1213lecturespdf/BMC_Int_Sept11_2012_BigNumbers.pdf) and [UK House of Commons Library on the short scale](https://commonslibrary.parliament.uk/research-briefings/sn04440/)

| Power | Name        | Power | Name         | Power | Name              |
| ----- | ----------- | ----- | ------------ | ----- | ----------------- |
| 3     | thousand    | 24    | septillion   | 45    | quattuordecillion |
| 6     | million     | 27    | octillion    | 48    | quindecillion     |
| 9     | billion     | 30    | nonillion    | 51    | sexdecillion      |
| 12    | trillion    | 33    | decillion    | 54    | septendecillion   |
| 15    | quadrillion | 36    | undecillion  | 57    | octodecillion     |
| 18    | quintillion | 39    | duodecillion | 60    | novemdecillion    |
| 21    | sextillion  | 42    | tredecillion | 63    | vigintillion      |

Persian uses `هزار`, `میلیون`, and `میلیارد` through `10^9`. Higher multiples of `10^3` repeat that sequence, adding one `میلیارد` to the scale phrase per additional block of `10^9`. The first examples are `هزار میلیارد` for `10^12`, `یک میلیون میلیارد` for `10^15`, `یک میلیارد میلیارد` for `10^18`, and `هزار میلیارد میلیارد` for `10^21`. The convention covers the same range below `10^66`. These larger scale phrases are QuantityKit's compositional convention.

### Exact power sums

The default `largeNumberPolicy: 'error'` reports `UNSUPPORTED_SPELLING_RANGE` when ordinary wording is unavailable. Use `'power-sum'` for localized wording that preserves every nonzero group. For this mathematical fallback, the engine groups digits in threes from the right. Each term uses a coefficient and a power of ten. A negative sign applies to the entire expression.

```ts
import { spellNumberDetailed } from '@zarbinco/quantity-kit'

const result = spellNumberDetailed(2n * 10n ** 66n + 5n, {
  largeNumberPolicy: 'power-sum',
})
result.text // 'two times ten to the power of sixty-six plus five'
result.powerSum // [{ coefficient: '2', exponent: 66 }, { coefficient: '5', exponent: 0 }]
```

When the text spells an integer power sum, `powerSum` holds descending powers and their positive coefficient strings. Sum `BigInt(coefficient) * 10n ** BigInt(exponent)` for each component to reconstruct the magnitude. Use `value.numerator` to determine the sign. Parentheses group a negated sum or a sum used as part of a decimal or fraction. Power sums within a decimal or fraction appear in the text only.

## Decimals and fractions

Choose `decimalStyle` to decide how to speak the fractional part.

| Style         | Behavior                                                                                        | English example from `'0.25'` | Persian example from `'0.25'` |
| ------------- | ----------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------- |
| `digits`      | Default. Read each digit of the terminating decimal after `point` or `ممیز`.                    | `zero point two five`         | `صفر ممیز دو پنج`             |
| `place-value` | Speak the fractional digits as a numerator over the corresponding power of ten.                 | `twenty-five hundredths`      | `بیست و پنج صدم`              |
| `natural`     | Use the reduced rational and select ordinary fraction or mixed-fraction wording when it exists. | `one quarter`                 | `یک چهارم`                    |

Digit spelling retains leading fractional zeros. For example, `'1.05'` spells as `one point zero five`. Terminating fractions such as `'1/8'` have exact digit and place-value forms. Repeating fractions need an explicit decimal precision and a rounding mode for these styles.

Place-value spelling has denominator names for the first twelve decimal positions, from tenths through trillionths in English. A larger decimal place is expressed as an exact ratio with a power-of-ten denominator. Where English denominator terms have singular and plural forms, the exact fractional numerator selects the form. [OpenStax decimal place-value explanation](https://openstax.org/books/prealgebra-2e/pages/5-1-decimals) and [University of New Mexico decimal review](https://www.unm.edu/~efryer/Review%20Files/Decimal%20Review.pdf)

Natural spelling supports ordinary terms for reduced denominators from `2` through `10`, including `half`, `quarter`, and `fifth`. It speaks common improper fractions as mixed numbers, such as `one and a half` or `یک و نیم` for `'3/2'`. English uses `a` for a fractional numerator of one in a mixed number. Other denominators use the full reduced ratio, so `'7/11'` yields `seven over eleven` or `هفت بر یازده`. Negative signs apply to the complete fraction or mixed value. [Cambridge University Press fraction forms](https://assets.cambridge.org/97805217/49237/excerpt/9780521749237_excerpt.pdf), [Cambridge Grammar on half and halves](https://dictionary.cambridge.org/grammar/british-grammar/half.), and [Michigan State University Basic Persian numerals](https://openbooks.lib.msu.edu/persian/chapter/1-8-numbers-1-100-ordinal-and-cardinal-numbers-in-persian-language/)

### Precision and trailing zeros

- For digits and place-value spelling, the default `trailingZeros: 'trim'` uses the shortest exact decimal. `'1.500'` spells as `one point five`. Set `'preserve'` to use the validated fractional length of ordinary decimal text and get `one point five zero zero`.
- Scientific-notation metadata describes the written coefficient. Automatic zero preservation applies to ordinary decimal strings. For scientific notation, rational objects, `bigint`, or safe integer `number` inputs, set `decimalPlaces` when a fixed precision is needed.
- An explicit `decimalPlaces` sets the scale in digits and place-value spelling and takes precedence over `trailingZeros`. If the exact value has no finite representation at that scale, include a `roundingMode`. All seven [numeric rounding modes](numeric-values.md#rounding-and-decimal-output) are available.
- Natural spelling uses the normalized rational. `decimalPlaces` and `roundingMode` can change the value before it is spelled, while trailing zeros have no effect on the fraction words.

For example, `'1.005'` at two places gives `one point zero one` with `'half-up'` and `one point zero zero` with `'half-even'`. A rounded value of zero has no negative sign.

## Structured results and interactive input

`spellNumber(input, options?)` returns text. `spellNumberDetailed(input, options?)` returns the same `text`, the resolved `locale`, the original exact value (`original`), the rendered exact value (`value`), and `changed`. Digits and place-value results include `displayedDecimal`. Natural results include it when the rendered value is an integer. Whole-integer power sums include `powerSum`. The result is immutable and can be serialized with `JSON.stringify`.

`inspectNumberSpelling(input, options?)` accepts unknown input. On `valid` it returns `result`, the detailed spelling. On `empty` or `incomplete`, it returns the status without substituting a number. On `invalid`, it returns a `code` and a message. Expected numeric and rendering failures are represented in this result, including unsupported output locales. Invalid options, malformed callback returns, and unexpected exceptions still throw.

```ts
import { inspectNumberSpelling } from '@zarbinco/quantity-kit'

const result = inspectNumberSpelling('۱۲٫', { inputLocale: 'fa-IR' })
result.status // 'incomplete'

const zero = inspectNumberSpelling('0', { locale: 'fa-IR' })
if (zero.status === 'valid') {
  zero.result.text // 'صفر'
}
```

## Cardinal plural categories

`selectPluralCategory(input, options?)` evaluates the absolute displayed decimal with exact digit strings. Its `locale`, `inputLocale`, `decimalPlaces`, and `roundingMode` policies match spelling. By default it preserves written fractional zeros in ordinary decimal text. Set `trailingZeros: 'trim'` to use the shortest exact decimal. A repeating fraction needs explicit precision and a rounding mode before category selection.

In English, `one` applies exactly when the integer part is 1 and there are no visible fractional digits. In Persian, `one` applies when the integer part is 0 or the absolute numeric value is exactly 1. Other values produce `other` in both languages. These are grammatical categories for selecting a form. Noun inflection depends on the noun and its context. [Unicode CLDR 49 language plural rules](https://unicode.org/cldr/charts/49/supplemental/language_plural_rules.html) and [CLDR plural operands](https://cldr.unicode.org/index/cldr-spec/plural-rules)

| Display       | `en-US` and `en-GB` | `fa-IR` |
| ------------- | ------------------- | ------- |
| `0` or `0.5`  | `other`             | `one`   |
| `1` or `-1`   | `one`               | `one`   |
| `1.00`        | `other`             | `one`   |
| `1.01` or `2` | `other`             | `other` |

```ts
import { selectPluralCategory } from '@zarbinco/quantity-kit'

selectPluralCategory('1.00') // 'other'
selectPluralCategory('1.00', { trailingZeros: 'trim' }) // 'one'
selectPluralCategory('0.99', { decimalPlaces: 0, roundingMode: 'half-even' }) // 'one'
```

## Custom output locales

Register a `LocaleDefinition` in `createQuantityKit({ locales: [...] })`. Instances accept up to 64 custom locales, reject duplicate canonical identifiers, and reserve the built-in locale identifiers and aliases. Set the instance `locale` or a per-call `locale` to a registered identifier. Registration affects only that instance. A custom output locale uses the same canonical input and explicit input-locale policies as the built-ins. Instance construction continues to accept syntactically valid locale identifiers, with availability checked by the spelling and plural operations.

Provide directional metadata, ten digit words in order from zero to nine, phrase separators, and callbacks for cardinals, fractions, and plurals. Each word field is trimmed, nonempty plain text of up to 128 UTF-16 code units. `spellInteger` receives nonnegative canonical integer digits up to `maximumIntegerDigits`, which must be between 4 and 2,048. `spellFraction` receives the style, exact integer-string numerator and denominator, already-rendered `numeratorWords`, whether a whole number precedes the fraction (`mixed`), and `decimalPlaces` for place-value input. Return `undefined` to use the library's exact ratio fallback. `selectPluralCategory` receives `integerDigits` and `fractionalDigits` as strings without a sign. Its valid results are `zero`, `one`, `two`, `few`, `many`, and `other`.

This inventory counter profile reads up to four whole-number digits individually and uses `nought` for zero. It illustrates terminology for a specific application.

```ts
import {
  createQuantityKit,
  type LocaleDefinition,
} from '@zarbinco/quantity-kit'

const digitWords = [
  'nought',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
] as const

const counterLocale: LocaleDefinition = {
  locale: 'en-x-counter',
  direction: 'ltr',
  maximumIntegerDigits: 4,
  digitWords,
  negativeSign: 'minus',
  decimalSeparator: 'point',
  mixedConjunction: 'and',
  ratioSeparator: 'over',
  multiplication: 'times',
  tenToPower: 'ten to the power of',
  addition: 'plus',
  spellInteger: (digits) =>
    Array.from(digits, (digit) => digitWords[Number(digit)]).join(' '),
  spellFraction: ({ style, numerator, denominator, mixed }) => {
    if (style !== 'natural' || numerator !== '1' || denominator !== '2')
      return undefined
    return mixed ? 'a half' : 'one half'
  },
  selectPluralCategory: ({ integerDigits, fractionalDigits }) =>
    integerDigits === '1' && fractionalDigits.length === 0 ? 'one' : 'other',
}

const counter = createQuantityKit({
  locale: 'en-x-counter',
  locales: [counterLocale],
})
counter.spellNumber('101') // 'one nought one'
counter.spellNumber('0.5') // 'nought point five'
counter.spellNumber('3/2', { decimalStyle: 'natural' }) // 'one and a half'
```

Locale callbacks are trusted application code. Use deterministic functions that return plain text or a supported plural category without depending on `this`. The library validates registration and return values. A callback controls its own time, allocations, and any state it closes over.

## Limits and errors

Spelling and plural selection keep the [numeric limits](numeric-values.md#resource-limits) for validation, rounding, and decimal output. Built-in named and compositional spelling covers up to 66 integer digits. Out-of-range values can use the exact power sum within the rendering work and output limits. `SPELLING_LIMITS` exposes `outputLength` (65,536 UTF-16 code units) and `components` (4,096 rendering components per call). The component budget counts individual digit words, integer and fraction terms, and nonzero terms of power sums. Locale identifiers are limited to 255 code units for these operations. To measure the supplied workloads, run `npm run build` followed by `node scripts/benchmark-spelling.mjs` from the repository.

Strict operations throw `QuantityKitNumericError` for numeric failures such as `EMPTY_INPUT`, `ROUNDING_REQUIRED`, and `NON_TERMINATING_DECIMAL`. Locale and rendering failures use `QuantityKitSpellingError`. Branch on `code` when handling these errors programmatically.

| Spelling code                    | Meaning                                                                |
| -------------------------------- | ---------------------------------------------------------------------- |
| `UNSUPPORTED_OUTPUT_LOCALE`      | The requested identifier has no output definition.                     |
| `INVALID_SPELLING_OPTIONS`       | The options or a shared spelling setting are invalid.                  |
| `INVALID_DECIMAL_STYLE`          | The decimal pronunciation style is unsupported.                        |
| `INVALID_LARGE_NUMBER_POLICY`    | The requested policy for large values is unsupported.                  |
| `UNSUPPORTED_SPELLING_RANGE`     | The selected linguistic policy cannot express the requested value.     |
| `SPELLING_OUTPUT_LIMIT_EXCEEDED` | Rendering exceeds the spelling text or work budget.                    |
| `INVALID_LOCALE_DEFINITION`      | A custom registration or callback return value is invalid.             |
| `DUPLICATE_LOCALE`               | A custom locale collides with another locale or a reserved identifier. |

## Locale references

QuantityKit evaluates the two cardinal rules described by CLDR 49 using its own exact numeric values. CLDR's RBNF definitions served as vocabulary and convention references. The spelling algorithms, large-number fallback, and fraction policies are implemented directly in QuantityKit. The package's American sign word is `negative`, its British cardinals omit commas between scale groups, and its Persian output spells a group of one thousand as `هزار`. All three output locales continue word spelling beyond the range of the consulted RBNF definitions. [UTS #35 Numbers](https://unicode.org/reports/tr35/tr35-numbers.html), [CLDR English RBNF](https://raw.githubusercontent.com/unicode-org/cldr/release-49/common/rbnf/en.xml), and [CLDR Persian RBNF](https://raw.githubusercontent.com/unicode-org/cldr/main/common/rbnf/fa.xml)

QuantityKit uses these sources for reference and ships independently written rules and ordinary vocabulary. The distribution contains no CLDR data files or RBNF rule text. Unicode publishes CLDR data under Unicode License v3 and requires its copyright and permission notice with redistributed copies or accompanying documentation. [CLDR 49 license](https://github.com/unicode-org/cldr/blob/release-49/LICENSE) and [Unicode data and software license](https://www.unicode.org/license.txt)
