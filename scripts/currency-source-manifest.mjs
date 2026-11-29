// List One is the pinned comparison source for the selected snapshot.
export const sixPublicationDate = '2026-09-17'
export const sixSha256 =
  '33139b438657d1cee116ba737807ea71d19d6de4b90f799a09c56f0cc6a1b0ff'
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

// This list audits SIX coverage. Ordinary currencies are selected from CLDR tender data
// and the documented Salvadoran colón exception.
export const nonOrdinaryCodes = [
  'BOV',
  'CHE',
  'CHW',
  'CLF',
  'COU',
  'MXV',
  'USN',
  'UYI',
  'UYW',
  'VED',
  'XAD',
  'XAG',
  'XAU',
  'XBA',
  'XBB',
  'XBC',
  'XBD',
  'XDR',
  'XPD',
  'XPT',
  'XSU',
  'XTS',
  'XUA',
  'XXX',
]

// QuantityKit selects and classifies these records. List One verifies their ISO exponents.
export const retainedMetadataOnly = {
  CLF: { classification: 'accounting-unit', minorUnitExponent: 4 },
  USN: { classification: 'fund', minorUnitExponent: 2 },
  XAD: { classification: 'fund', minorUnitExponent: 2 },
  XAU: { classification: 'precious-metal', minorUnitExponent: null },
  XDR: { classification: 'special-purpose', minorUnitExponent: null },
  XTS: { classification: 'testing', minorUnitExponent: null },
  XXX: { classification: 'no-currency', minorUnitExponent: null },
}

// Article 5 of El Salvador's Monetary Integration Law retains unrestricted legal tender for existing colón issues.
export const additionalOrdinaryNames = { SVC: 'کولون السالوادور' }

// CLDR 49 omits these numeric mappings. The Czech Statistical Office currency
// codebook independently publishes all six pairs. See docs/currency-data.md.
export const numericCodeOverrides = {
  BYN: '933',
  SLE: '925',
  SVC: '222',
  XAD: '396',
  XCG: '532',
  ZWG: '924',
}

// These ISO exponents differ from CLDR display precision. Redistribution of
// the selected ISO minor-unit data remains a publication requirement.
export const minorUnitOverrides = {
  AFN: 2,
  ALL: 2,
  COP: 2,
  HUF: 2,
  IDR: 2,
  IQD: 3,
  IRR: 2,
  KPW: 2,
  LAK: 2,
  LBP: 2,
  MGA: 2,
  MMK: 2,
  SOS: 2,
  SYP: 2,
  YER: 2,
}
