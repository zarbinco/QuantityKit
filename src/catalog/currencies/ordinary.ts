import { QuantityKitConversionError } from '../../conversion/errors.js'
import type { UnitDefinition } from '../../registry/types.js'
import { readList } from '../../registry/validation.js'
import {
  currencyMetadata,
  currencyMetadataSnapshot,
  getCurrencyMetadata,
  type CurrencyMetadata,
} from '../currency-metadata.js'
import { defineCatalog } from '../definition.js'
import type { UnitCatalog } from '../types.js'
import { currencyBasisCatalog, currencyQuantityKind } from './basis.js'
import {
  rememberCurrencySelection,
  rememberOfficialIrrCatalog,
} from './composition.js'
import { currencyDisplaySymbol } from './display-symbols.js'

type NamedMinorCurrency = readonly [
  code: string,
  id: string,
  factor: string,
  symbol: string,
  source: string,
]
const namedMinorUnits: readonly NamedMinorCurrency[] = [
  [
    'AED',
    'currency.aed-fils',
    '1/100',
    'fils',
    'https://rulebook.centralbank.ae/en/rulebook/article-52-currency-unit',
  ],
  [
    'BHD',
    'currency.bhd-fils',
    '1/1000',
    'fils',
    'https://www.cbb.gov.bh/wp-content/uploads/2018/12/THE_CENTRAL_BANK_OF_BAHRAIN_AND_FINANCIAL_INSTITUTIONS_LAW_ENGLISH.pdf',
  ],
  [
    'EUR',
    'currency.eur-cent',
    '1/100',
    'c',
    'https://eur-lex.europa.eu/eli/reg/1998/974/oj/eng',
  ],
  [
    'GBP',
    'currency.gbp-penny',
    '1/100',
    'p',
    'https://www.legislation.gov.uk/ukpga/1967/47/pdfs/ukpga_19670047_en.pdf',
  ],
  [
    'KWD',
    'currency.kwd-fils',
    '1/1000',
    'fils',
    'https://www.cbk.gov.kw/en/legislation-and-regulation/cbk-law/chapter-one',
  ],
  [
    'USD',
    'currency.usd-cent',
    '1/100',
    '¢',
    'https://uscode.house.gov/us/usc/119-136/t31/s5101/',
  ],
]

const currencyDefinitions = /* @__PURE__ */ buildCurrencyDefinitions()

export const currencyCatalog = /* @__PURE__ */ buildFullCurrencyCatalog()

export function createCurrencyCatalog(codes: readonly string[]): UnitCatalog {
  if (!Array.isArray(codes)) {
    throw new QuantityKitConversionError(
      'INVALID_CONVERSION_OPTIONS',
      'Select currencies with an array of uppercase ISO 4217 codes.',
    )
  }
  const selectedCodes = new Set<string>()
  for (const code of readList(
    codes,
    currencyMetadata.length,
    'Selected currency codes',
    'INVALID_CONVERSION_OPTIONS',
  )) {
    selectedCodes.add(requireOrdinaryCurrency(code).code)
  }

  // An exact bitset gives equivalent selections the same bounded catalog identifier.
  let selection = 0n
  const selected = currencyDefinitions.filter(({ code }, index) => {
    if (!selectedCodes.has(code)) return false
    selection |= 1n << BigInt(index)
    return true
  })
  return rememberCurrencySelection(
    composeCurrencyCatalog(
      `currency-selection-${selection.toString(36)}`,
      selected,
    ),
  )
}

export function requireOrdinaryCurrency(code: unknown): CurrencyMetadata {
  if (typeof code !== 'string' || !/^[A-Z]{3}$/u.test(code)) {
    throw new QuantityKitConversionError(
      'INVALID_STANDARD_CODE',
      'A currency selection requires a three-letter uppercase ISO 4217 code.',
    )
  }
  const entry = getCurrencyMetadata(code)
  if (entry === undefined) {
    throw new QuantityKitConversionError(
      'UNKNOWN_UNIT',
      `Currency ${code} is absent from the selected metadata coverage.`,
    )
  }
  if (entry.classification !== 'currency') {
    throw new QuantityKitConversionError(
      'CONVERSION_NOT_AVAILABLE',
      `Currency code ${code} is available as metadata only.`,
    )
  }
  return entry
}

export function currencyGroupId(code: string): string {
  return `currency-${code.toLowerCase()}`
}

function buildFullCurrencyCatalog(): UnitCatalog {
  return composeCurrencyCatalog('currency', currencyDefinitions)
}

function buildCurrencyDefinitions(): readonly {
  code: string
  catalog: UnitCatalog
}[] {
  return currencyMetadata
    .filter(({ classification }) => classification === 'currency')
    .map(({ code }) => ({ code, catalog: buildCurrencyDefinition(code) }))
}

function composeCurrencyCatalog(
  id: string,
  entries: readonly { code: string; catalog: UnitCatalog }[],
): UnitCatalog {
  return defineCatalog({
    id,
    dependencies: entries.map(({ catalog }) => catalog),
  })
}

function buildCurrencyDefinition(code: string): UnitCatalog {
  const group = currencyGroupId(code)
  const major = `currency.${code.toLowerCase()}`
  const provenance = {
    source: currencyMetadataSnapshot.source,
    version: currencyMetadataSnapshot.publishedAt,
  }
  const units: UnitDefinition[] = [
    {
      id: major,
      group,
      quantityKind: currencyQuantityKind,
      model: { type: 'multiplicative', factor: 1 },
      exactness: 'exact',
      symbol: currencyDisplaySymbol(code),
      standardCodes: [{ scheme: 'iso-4217', code }],
      provenance,
    },
  ]

  const namedMinor = namedMinorUnits.find(([parent]) => parent === code)
  if (namedMinor !== undefined) {
    const [, minor, factor, symbol, source] = namedMinor
    units.push({
      id: minor,
      group,
      quantityKind: currencyQuantityKind,
      model: { type: 'multiplicative', factor },
      exactness: 'exact',
      symbol,
      provenance: { source },
    })
  }
  const catalog = defineCatalog({
    id: group,
    dependencies: [currencyBasisCatalog],
    groups: [
      {
        id: group,
        quantityKind: currencyQuantityKind,
        referenceUnit: major,
        provenance,
      },
    ],
    units,
    aliases: [[code, major]],
  })
  return code === 'IRR' ? rememberOfficialIrrCatalog(catalog) : catalog
}
