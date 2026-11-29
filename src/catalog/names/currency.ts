import { currencyDisplaySymbol } from '../currencies/display-symbols.js'
import type { UnitLocalizationData, UnitNames } from '../localization-types.js'
import { currencyNameRows } from './currency-data.js'

export const currencyUnitNames = /* @__PURE__ */ buildCurrencyUnitNames()

function buildCurrencyUnitNames(): UnitLocalizationData {
  const majorUnits = Object.fromEntries(
    currencyNameRows.map(([code, fa, one, other, britishOne, britishOther]) => [
      `currency.${code.toLowerCase()}`,
      names(
        fa,
        one,
        other,
        currencyDisplaySymbol(code),
        britishOne === undefined || britishOther === undefined
          ? undefined
          : [britishOne, britishOther],
      ),
    ]),
  )

  return Object.freeze({
    ...majorUnits,
    'currency.aed-fils': names('فلس امارات', 'UAE fils', 'UAE fils', 'fils'),
    'currency.bhd-fils': names(
      'فلس بحرین',
      'Bahraini fils',
      'Bahraini fils',
      'fils',
    ),
    'currency.eur-cent': names('سنت یورو', 'euro cent', 'euro cents', 'c'),
    'currency.gbp-penny': names('پنی', 'penny', 'pence', 'p'),
    'currency.kwd-fils': names(
      'فلس کویت',
      'Kuwaiti fils',
      'Kuwaiti fils',
      'fils',
    ),
    'currency.rial': names('ریال', 'Iranian rial', 'Iranian rials', 'ریال'),
    'currency.toman': names(
      'تومان',
      'Iranian toman',
      'Iranian tomans',
      'تومان',
    ),
    'currency.usd-cent': names('سنت آمریکا', 'US cent', 'US cents', '¢'),
  })
}

function names(
  fa: string,
  singular: string,
  other: string,
  symbol: string,
  gb?: readonly [string, string],
): UnitNames {
  return Object.freeze({
    fa,
    en: Object.freeze([singular, other] as const),
    symbol,
    ...(gb === undefined ? {} : { gb: Object.freeze(gb) }),
  })
}
