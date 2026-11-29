import {
  currencyFacts,
  verifiedCurrencySource,
} from './currencies/verified-data.js'

export type CurrencyClassification =
  | 'currency'
  | 'fund'
  | 'precious-metal'
  | 'accounting-unit'
  | 'testing'
  | 'no-currency'
  | 'special-purpose'

export interface CurrencyMetadata {
  readonly code: string
  readonly numericCode: string
  readonly name: string
  /** CLDR display precision for ordinary currencies, or null for metadata-only records. */
  readonly displayDecimalPlaces: number | null
  readonly classification: CurrencyClassification
  readonly sourceDate: string
}

export const currencyMetadataSnapshot = /* @__PURE__ */ Object.freeze({
  source: `Unicode CLDR ${verifiedCurrencySource.cldrRelease} and Czech Statistical Office currency codebook`,
  sourceUrl: `https://cldr.unicode.org/downloads/cldr-${verifiedCurrencySource.cldrRelease}`,
  publishedAt: verifiedCurrencySource.publishedAt,
  cldrRelease: verifiedCurrencySource.cldrRelease,
  coverage: 'selected',
} as const)

export const currencyMetadata = /* @__PURE__ */ buildCurrencyMetadata()

const currencyByCode = /* @__PURE__ */ new Map(
  /* @__PURE__ */ currencyMetadata.map((entry) => [entry.code, entry] as const),
)

function buildCurrencyMetadata(): readonly CurrencyMetadata[] {
  return Object.freeze(
    currencyFacts.map(
      ([
        code,
        numericCode,
        name,
        displayDecimalPlaces,
        classification = 'currency' as const,
      ]) =>
        Object.freeze({
          code,
          numericCode,
          name,
          displayDecimalPlaces,
          classification,
          sourceDate: currencyMetadataSnapshot.publishedAt,
        }),
    ),
  )
}

export function getCurrencyMetadata(
  code: string,
): CurrencyMetadata | undefined {
  return currencyByCode.get(code)
}
