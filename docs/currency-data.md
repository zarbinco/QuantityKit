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
| `currency.gbp-penny` | 100 pence per pound sterling  | [Currency Act 1982, Section 1](https://www.legislation.gov.uk/ukpga/1982/3/section/1)                                                                   |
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

The pinned CLDR 49 regular-code list and its dated tender records agree on 153 ordinary currencies. The documented Salvadoran colón exception brings the count to 154. The seven metadata-only codes and their classifications are explicit QuantityKit choices. SIX List One verifies the result against its published coverage. CLDR supplies 155 numeric mappings and the selected display names, plural forms, and symbols. The label overrides preserve established names and symbols. [CLDR 49](https://cldr.unicode.org/downloads/cldr-49) · [CLDR 49 license](https://raw.githubusercontent.com/unicode-org/cldr/release-49/LICENSE) · [Source manifest](../scripts/currency-source-manifest.mjs) · [Third-party notice](../THIRD_PARTY_NOTICES.md)

### Numeric code evidence

The Czech Statistical Office's Currency and Funds Codebook (ČMF), effective 1 January 2026, independently confirms all 161 code pairs. It supplies the six numeric values absent from CLDR 49: `BYN 933`, `SLE 925`, `SVC 222`, `XAD 396`, `XCG 532`, and `ZWG 924`. The codebook publishes alphabetic and numeric codes. The ČSÚ conditions permit reuse of its published statistical information under CC BY 4.0, with attribution and identification of adaptations. ISO separately permits free-of-charge use of its currency codes. [ČSÚ codebook](https://csu.gov.cz/ciselnik-men-a-fondu-cmf) · [ČSÚ reuse terms](https://csu.gov.cz/podminky_pro_vyuzivani_a_dalsi_zverejnovani_statistickych_udaju_csu) · [ISO code usage](https://www.iso.org/iso-4217-currency-codes.html)

For verification, download the [dated ČSÚ workbook](https://csu.gov.cz/docs/107516/4f89158b-4048-f802-8ce1-50c4ec2c893c/cmf_2026_01_01.xlsx?version=1.0). Its SHA-256 is `6ba8fef618ea85ce632c35112040fdb5150f307a79133f94797f8bdd50d38215`. Compare columns B and C in sheet `ČMF_od 1.1.2026` with the metadata code pairs, preserving each numeric code as a three-character string. The workbook is an external input. QuantityKit includes the selected code values in its own format.

### Minor-unit evidence and publication clearance

For 139 ordinary currencies, the pinned CLDR display digits match the ISO minor-unit exponents in the dated List One. The manifest records the 15 differences. CLDR displays zero places for `AFN`, `ALL`, `COP`, `HUF`, `IDR`, `IQD`, `IRR`, `KPW`, `LAK`, `LBP`, `MGA`, `MMK`, `SOS`, `SYP`, and `YER`. The ISO snapshot has exponent 3 for `IQD` and 2 for the other fourteen. ISO minor units, statutory denominations, CLDR display digits, and cash rounding have separate meanings. For example, Madagascar's currency law defines a five-to-one subdivision, while the selected ISO exponent is 2. [CLDR currency fraction digits](https://unicode.org/reports/tr35/tr35-numbers.html#Supplemental_Currency_Data) · [Madagascar currency law](https://www.banky-foibe.mg/admin/wp-content/uploads/1994/06/LOI-N%C2%B0-94-004-du-10-juin-1994.pdf)

For the metadata-only entries, the ISO exponents are 4 for `CLF`, 2 for `USN` and `XAD`, and inapplicable for `XAU`, `XDR`, `XTS`, and `XXX`. A CLDR default display precision supplies no evidence that an ISO field is inapplicable. Monetary authorities independently describe the functions of the Chilean unit of account, Arab Accounting Dinar, and Special Drawing Right. List One remains the comparison source for the exact ISO fields. [Central Bank of Chile](https://si3.bcentral.cl/estadisticas/Principal1/Metodologias/EMF/UF_EN.pdf) · [Arab Monetary Fund](https://www.amf.org.ae/en/fund-management/arab-accounting-dinar-exchange-rates) · [IMF](https://www.imf.org/en/about/faq/special-drawing-right)

SIX makes List One available free of charge and its public website terms restrict reuse of site content. A specific redistribution permission for the selected ISO minor-unit fields and assembled dataset remains outstanding. Before public release, obtain written clearance covering those fields in source, npm bundles, declarations, source maps, and downstream redistribution, or document suitable independent rights for a replacement source that preserves the public values. Keep the raw SIX list, the Czech workbook, and other verification publications outside distributable artifacts. [SIX List One](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html) · [SIX terms](https://www.six-group.com/en/services/legal/terms-and-conditions/terms-of-use.html) · [SIX currency-code contact](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards/iso-currency.html)

1. Obtain the dated SIX List One XML and the pinned CLDR 49 `common` directory outside the repository. Review the source manifest and licensing terms before changing the snapshot or coverage policy.
2. Run `node scripts/verify-currency-metadata.mjs <list-one.xml> <CLDR-common-directory>`. The verifier checks the pinned files, selects ordinary currencies from CLDR and the explicit exception, compares the snapshot against SIX, and checks the generated data. Use the dated ČSÚ workbook for the independent code comparison.
3. Run the same command with `--write` after reviewing a deliberate change to the manifest or source policy. Review the generated diff. Verify any new named subdivision separately against a monetary authority.
4. Build with `npm run build`, regenerate `docs/unit-reference.md` with `node scripts/catalog-reference.mjs`, and run the tests and packed consumer checks.
