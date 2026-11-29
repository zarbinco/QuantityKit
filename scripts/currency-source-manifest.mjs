export const currencySelectionDate = '2026-09-17'
export const cldrRelease = '49'
export const cldrFiles = {
  'validity/currency.xml':
    'b046c1fa146666f2176275f28202196136267d50ee8d595f396655b0a8887ec7',
  'supplemental/supplementalData.xml':
    '745150ec1408d50e1a272b65654a5dd645f3e60f5cc2898b576f725b28538d1a',
  'main/en.xml':
    'f8cbf26964d0e349fc96d9e5a56292edcbaab25c8e64177ca4f111773dfb79cf',
  'main/en_GB.xml':
    '03ab1e09a386fdfa3c273cb78491fd8ff07e7b9e1aac44f69d004ac8ec57aa0d',
  'main/fa.xml':
    'bdf831e65d92bfe3691ea1bb80934a9b97df49be3063419326b8b98fc7f87b8d',
}

// QuantityKit keeps selected identifiers for lookup outside currency conversion.
export const metadataOnlyClassifications = {
  CLF: 'accounting-unit',
  USN: 'fund',
  XAD: 'fund',
  XAU: 'precious-metal',
  XDR: 'special-purpose',
  XTS: 'testing',
  XXX: 'no-currency',
}

// Article 5 of El Salvador's Monetary Integration Law retains unrestricted legal tender for existing colón issues.
export const additionalOrdinaryNames = { SVC: 'کولون السالوادور' }

// CLDR 49 omits these numeric mappings. The six pairs come from the Czech
// Statistical Office currency and funds codebook effective 1 January 2026.
// See docs/currency-data.md for the workbook hash and reuse terms.
export const czechNumericCodes = {
  BYN: '933',
  SLE: '925',
  SVC: '222',
  XAD: '396',
  XCG: '532',
  ZWG: '924',
}
