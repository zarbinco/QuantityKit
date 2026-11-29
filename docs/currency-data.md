# Currency data and exchange

Use `@zarbinco/quantity-kit/catalog/currency-metadata` to inspect currency codes and `@zarbinco/quantity-kit/catalog/currency` to create conversion definitions. Metadata exposes the three-letter code, the three-character numeric code, the reference name, the ISO minor-unit exponent, the classification, and the source snapshot date. A `null` exponent represents an inapplicable minor unit. `0` is an applicable exponent and gives a different answer.

The catalog has 161 metadata records verified against SIX List One dated 17 September 2026. The 154 ordinary currencies include the 153 codes classified as regular and in active tender use in CLDR 49 at the snapshot date, plus the Salvadoran colón (`SVC`). Salvadoran law preserves legal tender status for the existing colón notes and coins. All ordinary currencies have standalone Persian, American English, and British English names, display symbols and major-unit definitions such as `currency.usd`, with explicit ISO 4217 mappings. [SIX currency data](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html) · [El Salvador Monetary Integration Law, Article 5](https://ssf.gob.sv/images/stories/descarga_otras_leyes/Ley_integracion_monetaria.pdf)

`CLF`, `USN`, `XAD`, `XAU`, `XDR`, `XTS`, and `XXX` are metadata-only accounting, funds, metal, special-purpose, testing, or no-currency records. The other 17 List One codes are outside the shipped selection: `BOV`, `CHE`, `CHW`, `COU`, `MXV`, `UYI`, `UYW`, `VED`, `XAG`, `XBA`, `XBB`, `XBC`, `XBD`, `XPD`, `XPT`, `XSU`, and `XUA`. These cover funds, accounting or reserve units, precious metals, and the internal Venezuelan redenomination code `VED`. `VES` is the ordinary Venezuelan currency. Historical and withdrawn records remain outside the selection. [SIX amendment 170](https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/amendments/dl_currency_iso_amendment_170.pdf)

`currencyCatalog` includes all supported ordinary currencies. Use `createCurrencyCatalog(['USD', 'AZN', 'GEL'])` for a smaller selection. Selections accept uppercase codes and provide uppercase aliases. Order and repeated codes do not affect the result. Independent equivalent or overlapping selections can be composed alongside each other or alongside the full currency catalog. Each currency has its own conversion group. Symbols are display data. [Supported-unit reference](unit-reference.md#currency)

## Named subdivisions

The ISO exponent describes fractional precision in the maintenance data. Statutes and monetary authority publications establish the named units below. Convert to these units with exact arithmetic. Cash rounding, settlement precision, and application payment rules are separate decisions.

| Subdivision unit     | Exact relationship            | Authority                                                                                                                                               |
| -------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currency.aed-fils`  | 100 fils per UAE dirham       | [CBUAE currency law](https://rulebook.centralbank.ae/en/rulebook/article-52-currency-unit)                                                              |
| `currency.bhd-fils`  | 1,000 fils per Bahraini dinar | [Central Bank of Bahrain law](https://www.cbb.gov.bh/wp-content/uploads/2018/12/THE_CENTRAL_BANK_OF_BAHRAIN_AND_FINANCIAL_INSTITUTIONS_LAW_ENGLISH.pdf) |
| `currency.eur-cent`  | 100 cents per euro            | [Council Regulation 974/98](https://eur-lex.europa.eu/eli/reg/1998/974/oj/eng)                                                                          |
| `currency.gbp-penny` | 100 pence per pound sterling  | [Decimal Currency Act](https://www.legislation.gov.uk/ukpga/1967/47/pdfs/ukpga_19670047_en.pdf)                                                         |
| `currency.kwd-fils`  | 1,000 fils per Kuwaiti dinar  | [Central Bank of Kuwait law](https://www.cbk.gov.kw/en/legislation-and-regulation/cbk-law/chapter-one)                                                  |
| `currency.usd-cent`  | 100 cents per US dollar       | [31 USC § 5101](https://uscode.house.gov/us/usc/119-136/t31/s5101/)                                                                                     |

For example, `convert('1/3', 'USD', 'currency.usd-cent', { registry })` returns `100/3` cents when the USD catalog is present. A named subdivision is available only for the verified units in the table. Its canonical ID and names remain independent of ISO currency code metadata.

## Iranian monetary profiles

Add `iranianRialTomanCatalog` explicitly to use the `legacy-10-rial-v1` application convention where one toman is ten rials. It registers `currency.rial` and `currency.toman`. Use `createIranianRialTomanCatalog({ aliases: true })` to enable `TOMAN`, `IRT`, `toman`, and `تومان` as application aliases. For a custom exact convention, use `createIranianRialTomanCatalog({ rialsPerToman: 20, version: 'ledger-v2' })` in a separate registry. The two profiles define the same canonical unit IDs, so a single registry cannot combine different versions.

SIX List One identifies `IRR` as Iranian Rial. The ISO-backed major unit is `currency.irr` in its own group. The application profile assigns no ISO code to either unit. The 2025 amendment to Article 58 of Iran's Central Bank Law distinguishes the existing-denomination rial from the redenominated rial. Applications select the policy for their own records. Locale and system date do not select a profile. [SIX reference list](https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml) and [published text of the Article 58 amendment](https://daftarvakil.ir/قوانین-و-مصوبات/111542/)

### Legacy database identifiers

If your database uses the string `IRR` for legacy rials, set `legacyIrrAlias: true` on the selected profile. This changes the registry's bare `IRR` alias to `currency.rial`. Set `aliases: true` to also accept `TOMAN` and the other profile aliases. An ISO 4217 lookup still resolves the official definition `currency.irr`. The default registry keeps its ordinary `IRR` string alias. An application-created alias that conflicts with the selected policy still raises a registry error.

```ts
import { convert, toDecimalString } from '@zarbinco/quantity-kit'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'

const registry = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog({ aliases: true, legacyIrrAlias: true }),
  ],
})

toDecimalString(convert('10000', 'IRR', 'TOMAN', { registry }).value) // '1000'
toDecimalString(convert('1000', 'TOMAN', 'IRR', { registry }).value) // '10000'
toDecimalString(convert('15', 'IRR', 'TOMAN', { registry }).value) // '1.5'
toDecimalString(convert('1', 'IRR', 'TOMAN', { registry }).value) // '0.1'
registry.resolveUnit({ scheme: 'iso-4217', code: 'IRR' }).id // 'currency.irr'
```

## Application-defined currency units

Use ordinary registry extension for a currency outside the shipped selection. Give it its own group and factor-one major unit. Existing validation checks group membership, reference models, and alias or code collisions. Custom display names can be scoped to a `createUnitLocalizer` instance. Applications can supply an `iso-4217` standard-code mapping for an independently verified identity. Registry definitions are separate from the shipped metadata snapshot.

```ts
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import { createCurrencyCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { createUnitLocalizer } from '@zarbinco/quantity-kit/catalog/localization'

const registry = createCatalogRegistry({
  catalogs: [createCurrencyCatalog(['USD'])],
  groups: [
    {
      id: 'partner-credit',
      quantityKind: 'currency',
      referenceUnit: 'currency.partner-credit',
    },
  ],
  units: [
    {
      id: 'currency.partner-credit',
      quantityKind: 'currency',
      group: 'partner-credit',
      model: { type: 'multiplicative', factor: 1 },
      exactness: 'exact',
      symbol: 'PC',
    },
  ],
  aliases: [['PC', 'currency.partner-credit']],
})
const names = createUnitLocalizer([
  {
    unit: 'currency.partner-credit',
    locale: 'en-US',
    long: { one: 'partner credit', other: 'partner credits' },
    symbol: 'PC',
  },
])
names.getUnitName(registry.resolveUnit('PC').id, { value: '2' }) // 'partner credits'
```

## Caller-provided exchange rates

Register a direct relationship, then supply a positive quote expressed as target units per source unit. `reversible: true` permits exact inversion of that same quote. Use the relationship ID in the context so the engine can check its applicability. An approximate quote remains approximate after conversion.

```ts
import {
  convert,
  toDecimalString,
  type ConversionContext,
} from '@zarbinco/quantity-kit'
import { createCatalogRegistry } from '@zarbinco/quantity-kit/catalog'
import {
  createCurrencyCatalog,
  createCurrencyExchangeRelationship,
} from '@zarbinco/quantity-kit/catalog/currency'

const quote = createCurrencyExchangeRelationship({
  sourceCurrency: 'USD',
  targetCurrency: 'EUR',
  reversible: true,
})
const registry = createCatalogRegistry({
  catalogs: [createCurrencyCatalog(['USD', 'EUR'])],
  relationships: [quote],
})
const context: ConversionContext = {
  relationship: quote.id,
  parameters: [
    {
      name: 'rate',
      value: '0.92',
      exactness: 'approximate',
      provenance: {
        source: 'Example quote',
        effectiveAt: '2026-09-17T00:00:00Z',
      },
    },
  ],
}

toDecimalString(convert('100', 'USD', 'EUR', { registry, context }).value)
// '92'
```

If several relationships can convert the requested pair, also pass `relationship` in the conversion options. The library stores no rate feed, performs no network lookup, and applies no monetary rounding.

## Source and update procedure

Unicode CLDR 49 supplies reusable numeric mappings, display names, plural forms, and symbols. The source manifest records pinned input hashes, classification rules, and reviewed exceptions. Existing names and symbols retain their established display forms. SIX List One verifies each selected alphabetic code and numeric identifier and is the authority for its ISO minor-unit exponent. A small explicit override list covers codes and exponents that differ from or are absent in CLDR. ISO minor units and CLDR display or cash rounding serve different purposes. The shipped files are generated from licensed CLDR data and individually verified facts. Full-list redistribution rights for the SIX publication remain unverified. [ISO code usage](https://www.iso.org/iso-4217-currency-codes.html) · [SIX terms](https://www.six-group.com/en/services/legal/terms-and-conditions/terms-of-use.html) · [CLDR 49](https://github.com/unicode-org/cldr/tree/release-49) · [Source manifest](../scripts/currency-source-manifest.mjs) · [Third-party notice](../THIRD_PARTY_NOTICES.md)

1. Obtain the dated SIX List One XML and the pinned CLDR 49 `common` directory outside the repository. Review the source manifest and licensing terms before changing the snapshot or coverage policy.
2. Run `node scripts/verify-currency-metadata.mjs <list-one.xml> <CLDR-common-directory>`. The verifier checks the pinned files, source classification and coverage, numerical facts, and checked-in generated data. The SIX list acts as verification input.
3. Run the same command with `--write` after reviewing a deliberate change to the manifest or source policy. Review the generated diff. Verify any new named subdivision separately against a monetary authority.
4. Build with `npm run build`, regenerate `docs/unit-reference.md` with `node scripts/catalog-reference.mjs`, and run the tests and packed consumer checks.
