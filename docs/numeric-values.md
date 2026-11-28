# Numeric values

QuantityKit parses and calculates with exact rational values in the browser and Node.js. Import numeric functions from `@zarbinco/quantity-kit`. They run independently of instance configuration.

## Exact representation and supported values

The engine stores a reduced pair of `bigint` values internally. Its denominator is always positive, and zero is always `0/1`, including values supplied as negative zero. Every public `ExactValue` is a frozen object with base-ten `numerator` and `denominator` strings. Use this representation to round-trip values through JSON.

| Input type                                            | Examples                                             |
| ----------------------------------------------------- | ---------------------------------------------------- |
| Numeric text                                          | `'9007199254740993'`, `'1.25'`, `'-2.5E+4'`, `'1/3'` |
| JavaScript `bigint`                                   | `9007199254740993n`                                  |
| Safe integer JavaScript `number`                      | `0`, `-25`, `Number.MAX_SAFE_INTEGER`                |
| Rational object with signed integer-string components | `{ numerator: '-2', denominator: '-4' }`             |

Use a decimal string such as `'0.1'` to express an exact base-ten fraction. Fractional JavaScript `number` values and unsafe integers are rejected. JavaScript can round a value when constructing the `number`, and converting it to a string later cannot recover the original digits. The engine also rejects non-finite numbers, nonnumeric primitives, arrays, and malformed rational objects.

Supply rational objects with their own `numerator` and `denominator` string data properties. Use ASCII digits with an optional ASCII `+` or `-` on either component. The engine validates both strings, rejects a zero denominator, and normalizes the sign and common factors. It ignores unrelated fields and rejects accessor or inherited components.

```ts
import { compareExact, parseNumber } from '@zarbinco/quantity-kit'

const fraction = parseNumber({ numerator: '2', denominator: '-4' })
JSON.stringify(fraction) // '{"numerator":"-1","denominator":"2"}'

const restored = parseNumber(JSON.parse(JSON.stringify(fraction)))
compareExact(restored, fraction) // 0
```

## Parsing numeric text

`parseNumber(input, options?)` returns an `ExactValue`. With no `locale` option, text is canonical. Set `locale` explicitly for localized decimal input. A parsing locale specifies separators and grouping for the supplied text. The runtime's default locale and the QuantityKit instance locale have no effect on this policy.

| Parsing policy      | Decimal separator                     | Grouping separator                      | Accepted text forms                  |
| ------------------- | ------------------------------------- | --------------------------------------- | ------------------------------------ |
| Canonical (default) | `.`                                   | None                                    | Decimal, scientific, slash fractions |
| `en-US` and `en-GB` | `.`                                   | `,`                                     | Decimal                              |
| `fa-IR`             | `٫` (U+066B Arabic decimal separator) | `٬` (U+066C Arabic thousands separator) | Decimal                              |

- Leading zeros and a single optional `+`, ASCII `-`, or Unicode minus `−` (U+2212) are accepted where a sign is permitted in text. A decimal separator can lead a decimal when followed by digits, as in `.5`.
- Canonical scientific text uses `e` or `E` after a complete decimal and a signed or unsigned integer exponent. For example, `'1.5e3'` represents `1500` and `'1e−3'` represents `1/1000`.
- Canonical slash fractions use a signed or unsigned integer on either side of one slash, with no internal whitespace. For example, `'3/9'` reduces to `1/3`, and `'2/-4'` reduces to `-1/2`.
- Localized grouping is optional. When grouping separators appear, the integer part starts with one to three digits and every following group has exactly three digits. The fractional part has digits only. For example, `'1,234.50'` under `en-US` and `'۱٬۲۳۴٫۵۰'` under `fa-IR` both represent `2469/2`. `'12,34'` and `'۱٬٬۲۳۴'` have invalid grouping. Supply an explicit English locale to parse `'1,234'` as `1234`.
- Only outer ASCII space, tab, carriage return, and line feed are trimmed. Unexpected characters, including internal whitespace and bidirectional controls, make the syntax invalid. The parser validates the full input.

The parser accepts Latin digits `0123456789`, Persian digits `۰۱۲۳۴۵۶۷۸۹`, and Arabic-Indic digits `٠١٢٣٤٥٦٧٨٩`. Mixed supported digits are valid when the normalized text follows the selected grammar. `normalizeDigits(text)` maps the three sets to Latin digits and preserves every other character. It is a text utility. For example, `normalizeDigits('۱٬2٥۰٫۷۵')` yields `'1٬250٫75'`, which still uses Persian separators.

Locale-independent `bigint`, safe integer `number`, and rational object inputs keep the same meaning under all three locale policies.

## Interactive inspection

Use `inspectNumericInput(input, options?)` to handle raw input as it changes. The result is a discriminated union.

| Status       | Meaning                                             | Examples                                                     |
| ------------ | --------------------------------------------------- | ------------------------------------------------------------ |
| `empty`      | The supplied text is empty or only trim characters. | `''`, `'   '`                                                |
| `incomplete` | The text is a recognized prefix of a number.        | `'-'`, `'.'`, `'12.'`, `'1e-'`, `'1/'`, `'۱۲٫'` with `fa-IR` |
| `invalid`    | The input cannot be parsed.                         | `'12x'`, `'1/0'`, `0.1`, `'12,34'` with `en-US`              |
| `valid`      | The result contains an exact `value`.               | `'0'`, `'-0'`, `'12.50'`, `'1/3'`                            |

An invalid inspection result provides a stable `code` and an English `message`. Pass input directly to `parseNumber` when a complete value is required. It throws a `QuantityKitNumericError` for empty, incomplete, or invalid input. Invalid parsing options are programming errors and throw from either API. Unexpected errors also propagate.

Unfinished localized groups such as `'1,23'` under `en-US` report `INVALID_GROUPING` until the group is complete. A trailing decimal separator reports `NUMERIC_LIMIT_EXCEEDED` when the integer part already uses the entire significand budget.

A valid decimal or scientific string inspection also returns `metadata`, with `notation` and `fractionalDigits`. The latter counts the digits written after the decimal separator in the significand, so `'1.50e3'` has `fractionalDigits: 2`. This metadata stays separate from equality and arithmetic. Inspect an input before parsing if you need to retain its presentation precision.

```ts
import { inspectNumericInput, toDecimalString } from '@zarbinco/quantity-kit'

const input = inspectNumericInput('۱۲٫۵۰', { locale: 'fa-IR' })
if (input.status === 'valid') {
  toDecimalString(input.value) // '12.5'
  input.metadata?.fractionalDigits // 2
}
```

## Exact arithmetic

Each operation accepts the same `NumericInput` forms as the canonical parser. For localized text, parse it first and pass the resulting value to the operation.

| Operation             | Result                                        |
| --------------------- | --------------------------------------------- |
| `addExact(a, b)`      | Exact sum                                     |
| `subtractExact(a, b)` | Exact difference `a - b`                      |
| `multiplyExact(a, b)` | Exact product                                 |
| `divideExact(a, b)`   | Exact quotient `a / b`                        |
| `compareExact(a, b)`  | `-1` if `a < b`, `0` if equal, `1` if `a > b` |
| `negateExact(value)`  | Exact value with the opposite sign            |
| `absExact(value)`     | Exact absolute value                          |

Arithmetic results are reduced, preserve exact precision, and can be used as inputs to other operations. Division by zero throws `DIVISION_BY_ZERO`. Inputs retain their values throughout the operation.

```ts
import {
  addExact,
  divideExact,
  multiplyExact,
  toDecimalString,
} from '@zarbinco/quantity-kit'

toDecimalString(addExact('0.1', '0.2')) // '0.3'
toDecimalString(multiplyExact(divideExact(1, 3), 3)) // '1'
```

## Rounding and decimal output

Call `roundExact(value, { decimalPlaces, mode })` to round to a multiple of `10` raised to `-decimalPlaces`. It returns `original`, the normalized source value, `value`, the rounded exact value, and `changed`, a boolean that compares the two numerically. Rounding uses exact quotients and remainders. The input value retains its precision.

| Mode             | Rule                                                                    | `2.5` at 0 places | `-2.5` at 0 places |
| ---------------- | ----------------------------------------------------------------------- | ----------------- | ------------------ |
| `toward-zero`    | Choose the multiple closest to zero among the two bracketing values.    | `2`               | `-2`               |
| `away-from-zero` | Choose the multiple farthest from zero among the two bracketing values. | `3`               | `-3`               |
| `floor`          | Choose the greatest multiple less than or equal to the value.           | `2`               | `-3`               |
| `ceil`           | Choose the least multiple greater than or equal to the value.           | `3`               | `-2`               |
| `half-up`        | Choose the nearest multiple. Ties go away from zero.                    | `3`               | `-3`               |
| `half-down`      | Choose the nearest multiple. Ties go toward zero.                       | `2`               | `-2`               |
| `half-even`      | Choose the nearest multiple. Ties select the even retained digit.       | `2`               | `-2`               |

Values already on the requested decimal place are unchanged in every mode. `toDecimalString(value)` serializes exactly if the reduced denominator has only factors of `2` and `5`. For a repeating fraction, it throws `NON_TERMINATING_DECIMAL`. With `{ decimalPlaces }` it pads exact text to the requested places, or throws `ROUNDING_REQUIRED` when achieving that precision requires rounding. To round while serializing, pass both `{ decimalPlaces, mode }`. The output uses Latin digits and a period where needed. It has no grouping separators, scientific notation, or negative zero. Trailing zeros supplied by fixed precision are presentation only.

```ts
import { roundExact, toDecimalString } from '@zarbinco/quantity-kit'

toDecimalString('1/8') // '0.125'
toDecimalString('1.2', { decimalPlaces: 3 }) // '1.200'
toDecimalString('1/3', { decimalPlaces: 4, mode: 'half-even' }) // '0.3333'
toDecimalString('1.9996', { decimalPlaces: 3, mode: 'half-up' }) // '2.000'

const result = roundExact('1.005', { decimalPlaces: 2, mode: 'half-even' })
toDecimalString(result.original) // '1.005'
toDecimalString(result.value, { decimalPlaces: 2 }) // '1.00'
result.changed // true
```

## Errors

Use `QuantityKitNumericError.code` in strict-call error handling and `result.code` for invalid inspections. Error messages are intended for readers. Code comparisons give predictable control flow.

| Code                              | When it applies                                                                               |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| `INVALID_NUMERIC_OPTIONS`         | An options value or property cannot be used as numeric configuration.                         |
| `INVALID_NUMERIC_INPUT`           | The input has an unsupported type or invalid numeric syntax.                                  |
| `EMPTY_INPUT`                     | The strict parser received empty text.                                                        |
| `INCOMPLETE_INPUT`                | The strict parser received unfinished numeric text.                                           |
| `UNSAFE_INTEGER`                  | An integer `number` is outside JavaScript's safe range.                                       |
| `FRACTIONAL_NUMBER_NOT_SUPPORTED` | A fractional JavaScript `number` was supplied.                                                |
| `NON_FINITE_NUMBER`               | A `number` is `NaN` or infinity.                                                              |
| `INVALID_GROUPING`                | Localized grouping is misplaced or groups have invalid lengths.                               |
| `INVALID_RATIONAL`                | A rational object's structure or the integer components of a fraction are malformed.          |
| `DIVISION_BY_ZERO`                | A denominator or a divisor is zero.                                                           |
| `NON_TERMINATING_DECIMAL`         | Exact decimal output was requested for a repeating fraction.                                  |
| `INVALID_PRECISION`               | Decimal places are missing where required or are outside the nonnegative safe integer domain. |
| `INVALID_ROUNDING_MODE`           | The rounding mode is unsupported or missing where required.                                   |
| `ROUNDING_REQUIRED`               | Fixed-place output would change the value and no rounding mode was supplied.                  |
| `UNSUPPORTED_INPUT_LOCALE`        | The input locale is outside the supported parsing policies.                                   |
| `NUMERIC_LIMIT_EXCEEDED`          | An input, intermediate, result, or output exceeds its resource limit.                         |

## Resource limits

`NUMERIC_LIMITS` exposes the library's fixed bounds. These ceilings constrain allocation and synchronous work. A mathematically valid value or operation can exceed a bound even when a later cancellation would reduce the final value. The engine checks lexical budgets before converting text to `bigint` and cancels rational factors before large multiplications where practical.

| `NUMERIC_LIMITS` key | Maximum                                                           |
| -------------------- | ----------------------------------------------------------------- |
| `inputLength`        | 4,096 UTF-16 code units before trimming                           |
| `decimalDigits`      | 1,024 decimal significand digits, including leading zeros         |
| `exponent`           | 1,024 in either direction                                         |
| `componentDigits`    | 2,048 digits per input or normalized rational component           |
| `intermediateDigits` | 4,096 digits in arithmetic intermediates                          |
| `decimalPlaces`      | 1,024 explicitly requested decimal places                         |
| `outputLength`       | 4,096 decimal output characters, including sign and decimal point |

An exact terminating expansion can use more than 1,024 decimal places if it stays within the other limits. To round-trip a value whose decimal output exceeds the input digit budget, serialize its rational object as JSON. Fraction text and rational object inputs count component digits before reduction, including any leading zeros.

These bounds define accepted workloads. For timings on your machine, build the package with `npm run build` and run `node scripts/benchmark-numeric.mjs` from the repository. The benchmark reports repeatable workload sizes and host timing. Browser responsiveness depends on the device, concurrent work, and frequency of calls.

See [Architecture](architecture.md#numeric-contract) for module boundaries and invariants.
