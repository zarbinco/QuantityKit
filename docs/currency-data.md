# Currency data and exchange

Use `@zarbinco/quantity-kit/catalog/currency-metadata` to inspect currency codes and `@zarbinco/quantity-kit/catalog/currency` to create conversion definitions. Each immutable metadata record exposes the three-letter code, the three-character numeric code, the name, `displayDecimalPlaces`, the application classification, and the selection date.

The catalog has 161 metadata records. The 154 ordinary currencies include the 153 codes classified as regular and in active tender use in CLDR 49 on 17 September 2026, plus the Salvadoran colón (`SVC`). Salvadoran law preserves legal tender status for existing colón notes and coins. Ordinary currencies have Persian, American English, and British English names, display symbols, and major-unit definitions such as `currency.usd`, with explicit ISO 4217 mappings. [El Salvador Monetary Integration Law, Article 5](https://ssf.gob.sv/images/stories/descarga_otras_leyes/Ley_integracion_monetaria.pdf)

`CLF`, `USN`, `XAD`, `XAU`, `XDR`, `XTS`, and `XXX` are available for metadata lookup. Currency catalogs and exchange relationships accept ordinary currencies only. The package covers a selected set of currency identifiers.

`currencyCatalog` includes all supported ordinary currencies. Use `createCurrencyCatalog(['USD', 'AZN', 'GEL'])` for a smaller selection. Selections accept uppercase codes and provide uppercase aliases. Order and repeated codes do not affect the result. Independent equivalent or overlapping selections can be composed alongside each other or alongside the full currency catalog. Each currency has its own conversion group. Symbols are display data. [Supported-unit reference](unit-reference.md#currency)

## Display precision

`displayDecimalPlaces` is the number of decimal places CLDR normally uses to display an ordinary currency. QuantityKit uses CLDR's explicit currency fraction entry when present and its default of two decimal places otherwise. A value of `0` means zero display places. Metadata-only records have `null`, which means QuantityKit provides no display-precision recommendation. [CLDR currency fraction digits](https://unicode.org/reports/tr35/tr35-numbers.html#Supplemental_Currency_Data)

```ts
import { getCurrencyMetadata } from '@zarbinco/quantity-kit/catalog/currency-metadata'

getCurrencyMetadata('USD')?.displayDecimalPlaces // 2
getCurrencyMetadata('JPY')?.displayDecimalPlaces // 0
getCurrencyMetadata('XAU')?.displayDecimalPlaces // null
```

The first stable release replaces the pre-release `minorUnitExponent` field with `displayDecimalPlaces`. The previous field represented ISO maintenance data. Applications that relied on the prior field for settlement, accounting, or cash rounding need a separate source and an explicit policy for that purpose.

Legal denominations and named subdivisions have their own definitions. Application accounting precision governs stored amounts. Cash rounding concerns the amounts settled in cash and may require a particular increment. QuantityKit applies rounding only through its explicit calculation and formatting options, regardless of currency metadata.

## Named subdivisions

Statutes and monetary authority publications establish the named units and their exact factors. Each definition supplies its own conversion factor.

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

The ordinary rial has ISO identifier `IRR` and canonical unit `currency.irr` in its own conversion group. The application profile defines separate units with their own identifiers. The 2025 amendment to Article 58 of Iran's Central Bank Law distinguishes the existing-denomination rial from the redenominated rial. Applications select the profile for their own records explicitly. [Published text of the Article 58 amendment](https://daftarvakil.ir/قوانین-و-مصوبات/111542/)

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

The generator selects ordinary currencies using the pinned CLDR 49 regular codes and tender records on 17 September 2026, plus the Salvadoran colón exception. CLDR supplies 155 numeric mappings, ordinary display precision, and selected names, plural forms, and symbols. The manifest supplies the six numeric mappings taken from the Czech Statistical Office codebook. QuantityKit preserves established display labels and selects the seven metadata-only identifiers and their application classifications. [CLDR 49](https://cldr.unicode.org/downloads/cldr-49) · [CLDR 49 license](https://raw.githubusercontent.com/unicode-org/cldr/release-49/LICENSE) · [Source manifest and pinned hashes](../scripts/currency-source-manifest.mjs) · [Third-party notice](../THIRD_PARTY_NOTICES.md)

### Numeric code evidence

The Czech Statistical Office's Currency and Funds Codebook (ČMF), effective 1 January 2026, independently confirms all 161 code pairs. It supplies the six numeric values absent from CLDR 49: `BYN 933`, `SLE 925`, `SVC 222`, `XAD 396`, `XCG 532`, and `ZWG 924`. The codebook publishes alphabetic and numeric codes. The ČSÚ conditions permit reuse of its published statistical information under CC BY 4.0, with attribution and identification of adaptations. ISO separately permits free-of-charge use of its currency codes. [ČSÚ codebook](https://csu.gov.cz/ciselnik-men-a-fondu-cmf) · [ČSÚ reuse terms](https://csu.gov.cz/podminky_pro_vyuzivani_a_dalsi_zverejnovani_statistickych_udaju_csu) · [ISO code usage](https://www.iso.org/iso-4217-currency-codes.html)

For verification, download the [dated ČSÚ workbook](https://csu.gov.cz/docs/107516/4f89158b-4048-f802-8ce1-50c4ec2c893c/cmf_2026_01_01.xlsx?version=1.0). Its SHA-256 is `6ba8fef618ea85ce632c35112040fdb5150f307a79133f94797f8bdd50d38215`. Compare columns B and C in sheet `ČMF_od 1.1.2026` with the metadata code pairs, preserving each numeric code as a three-character string. The workbook is an external input. QuantityKit includes the selected code values in its own format.

### Metadata-only evidence

ČSÚ corroborates the alphabetic and numeric identifiers for all seven records. CLDR supplies six of the numeric codes, and ČSÚ supplies the `XAD` mapping. CLDR supplies the `USN` and `XAU` names. The codebook supplies the `CLF` name and supports the English renderings for `XAD`, `XDR`, `XTS`, and `XXX`. QuantityKit selects the classifications to limit these records to metadata lookup. The references below corroborate the names or roles. The publications themselves stay outside the package. [CLDR English currency data](https://github.com/unicode-org/cldr/blob/release-49/common/main/en.xml) · [ČSÚ codebook](https://csu.gov.cz/ciselnik-men-a-fondu-cmf) · [Third-party notice](../THIRD_PARTY_NOTICES.md)

| Code  | Numeric code | QuantityKit classification | Name or role evidence                                                                                                                                                                                                                                                                       |
| ----- | ------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLF` | `990`        | `accounting-unit`          | The central bank describes the Unidad de Fomento as an indexed unit of account. [Central Bank of Chile](https://si3.bcentral.cl/estadisticas/Principal1/Metodologias/EMF/UF_EN.pdf)                                                                                                         |
| `USN` | `997`        | `fund`                     | CLDR identifies the next-day US dollar entry. [CLDR English currency data](https://github.com/unicode-org/cldr/blob/release-49/common/main/en.xml)                                                                                                                                          |
| `XAD` | `396`        | `fund`                     | Article 49 specifies the Arab Accounting Dinar for valuing the fund's assets, liabilities, and transactions. [Arab Monetary Fund Articles of Agreement](https://www.amf.org.ae/sites/default/files/uploads/The%20Articles%20of%20Agreement%20of%20the%20AMF%20-%20English_0.pdf)            |
| `XAU` | `959`        | `precious-metal`           | CLDR identifies the gold entry. [CLDR English currency data](https://github.com/unicode-org/cldr/blob/release-49/common/main/en.xml)                                                                                                                                                        |
| `XDR` | `960`        | `special-purpose`          | The IMF defines the Special Drawing Right as an international reserve asset. [IMF](https://www.imf.org/en/about/faq/special-drawing-right)                                                                                                                                                  |
| `XTS` | `963`        | `testing`                  | CLDR and the regulatory code table identify its testing purpose. [CLDR English currency data](https://github.com/unicode-org/cldr/blob/release-49/common/main/en.xml) · [Bangko Sentral ng Pilipinas, Annex A-II](https://www.bsp.gov.ph/Regulations/Issuances/2021/M-2021-070.pdf#page=29) |
| `XXX` | `999`        | `no-currency`              | The regulatory code table identifies the no-currency marker. [Bangko Sentral ng Pilipinas, Annex A-II](https://www.bsp.gov.ph/Regulations/Issuances/2021/M-2021-070.pdf#page=29)                                                                                                            |

### Regenerate and verify

1. Obtain the pinned CLDR 49 `common` directory outside the repository. The source manifest records the required paths and SHA-256 hashes.
2. Run `node scripts/verify-currency-metadata.mjs <CLDR-common-directory>` to verify the checked-in data. The verifier uses CLDR and the attributed code mappings in the manifest.
3. Add `--write` to regenerate the files after a deliberate input or policy change. Review the resulting diff. Compare currency code pairs separately with the pinned ČSÚ workbook when verifying numeric mappings.
4. Run `npm run build`, then verify `docs/unit-reference.md` with `node scripts/catalog-reference.mjs --check` and run the release checks.

ISO maintenance publications may be consulted separately for verification where their terms permit it. Generation uses the licensed inputs above, and the source tree and npm package exclude raw verification documents.
