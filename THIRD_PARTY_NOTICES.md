# Third-party notices

The [MIT License](LICENSE) covers original QuantityKit source. The data identified below remains subject to its own licenses and notices.

## Unicode CLDR

The currency catalog uses selected currency codes and validity data, numeric mappings, display precision data, names, grammatical forms, and symbols from Unicode CLDR 49. The [Unicode License v3](LICENSE-UNICODE) applies to the selected CLDR data. [CLDR 49 release](https://cldr.unicode.org/downloads/cldr-49) · [CLDR 49 license](https://github.com/unicode-org/cldr/blob/release-49/LICENSE)

## Czech Statistical Office currency code data

The Czech Statistical Office (ČSÚ) publishes its Currency and Funds Codebook (ČMF) as statistical information under CC BY 4.0. QuantityKit uses an adapted subset from the version effective 1 January 2026. It combines six selected alphabetic-to-numeric mappings with CLDR data and stores the numeric codes as three-character strings. It uses the codebook's CLF name and English renderings of its descriptions for XAD, XDR, XTS, and XXX. The workbook also serves as an independent code check. [ČSÚ codebook](https://csu.gov.cz/ciselnik-men-a-fondu-cmf) · [ČSÚ reuse terms](https://csu.gov.cz/podminky_pro_vyuzivani_a_dalsi_zverejnovani_statistickych_udaju_csu) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Measurement and currency references

The measurement catalogs implement selected unit definitions and code mappings. Sources include the BIPM, NIST, and the Unified Code for Units of Measure (UCUM). [BIPM SI Brochure](https://www.bipm.org/en/si-brochure-9) · [NIST Handbook 44](https://www.nist.gov/pml/owm/nist-handbook-44-current-edition) · [UCUM specification and license](https://ucum.org/license)

ISO permits use of its currency codes. QuantityKit generates currency metadata from the licensed sources above and its own selection and classification policy. Monetary laws and reference publications support named subdivisions, the Salvadoran colón selection, and the names or roles of special-purpose entries. The source tree and npm package exclude the raw data inputs and reference publications. [ISO code use](https://www.iso.org/iso-4217-currency-codes.html) · [Currency data sources](https://github.com/zarbinco/QuantityKit/blob/main/docs/currency-data.md#source-and-update-procedure)
