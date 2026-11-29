# Third-party notices

The [MIT License](LICENSE) covers original QuantityKit source. The data identified below remains subject to its own licenses and notices.

## Unicode CLDR

The currency catalog uses selected currency codes and validity data, numeric mappings, display precision data, names, grammatical forms, and symbols from Unicode CLDR 49. The license below applies to the selected CLDR data. [CLDR 49 release](https://cldr.unicode.org/downloads/cldr-49) · [CLDR 49 license](https://github.com/unicode-org/cldr/blob/release-49/LICENSE)

```text
UNICODE LICENSE V3
COPYRIGHT AND PERMISSION NOTICE

Copyright © 2001–2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.

SPDX-License-Identifier: Unicode-3.0
```

## Czech Statistical Office currency code data

The Czech Statistical Office (ČSÚ) publishes its Currency and Funds Codebook (ČMF) as statistical information under CC BY 4.0. QuantityKit uses an adapted subset from the version effective 1 January 2026. It combines six selected alphabetic-to-numeric mappings with CLDR data and stores the numeric codes as three-character strings. It uses the codebook's CLF name and English renderings of its descriptions for XAD, XDR, XTS, and XXX. The workbook also serves as an independent code check. [ČSÚ codebook](https://csu.gov.cz/ciselnik-men-a-fondu-cmf) · [ČSÚ reuse terms](https://csu.gov.cz/podminky_pro_vyuzivani_a_dalsi_zverejnovani_statistickych_udaju_csu) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Measurement and currency references

The measurement catalogs implement selected unit definitions and code mappings. Sources include the BIPM, NIST, and the Unified Code for Units of Measure (UCUM). [BIPM SI Brochure](https://www.bipm.org/en/si-brochure-9) · [NIST Handbook 44](https://www.nist.gov/pml/owm/nist-handbook-44-current-edition) · [UCUM specification and license](https://ucum.org/license)

ISO permits use of its currency codes. QuantityKit generates currency metadata from the licensed sources above and its own selection and classification policy. Monetary laws and reference publications support named subdivisions, the Salvadoran colón selection, and the names or roles of special-purpose entries. The source tree and npm package exclude the raw data inputs and reference publications. [ISO code use](https://www.iso.org/iso-4217-currency-codes.html) · [Currency data sources](https://github.com/zarbinco/QuantityKit/blob/main/docs/currency-data.md#source-and-update-procedure)
