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
  readonly minorUnitExponent: number | null
  readonly classification: CurrencyClassification
  readonly sourceDate: string
}

export const currencyMetadataSnapshot = /* @__PURE__ */ Object.freeze({
  source: 'SIX ISO 4217 List One',
  sourceUrl:
    'https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml',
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
        minorUnitExponent,
        classification = 'currency' as const,
      ]) =>
        Object.freeze({
          code,
          numericCode,
          name,
          minorUnitExponent,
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
