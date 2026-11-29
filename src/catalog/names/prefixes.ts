import type { UnitPrefix } from '../../units/prefixes.js'
import type { UnitNames } from '../localization-types.js'

// Rare prefix names use an editorial Persian transliteration of the standardized names.
const persianPrefixes: Readonly<Record<string, string>> = {
  quecto: 'کوئکتو',
  ronto: 'رونتو',
  yocto: 'یوکتو',
  zepto: 'زپتو',
  atto: 'آتو',
  femto: 'فمتو',
  pico: 'پیکو',
  nano: 'نانو',
  micro: 'میکرو',
  milli: 'میلی‌',
  centi: 'سانتی‌',
  deci: 'دسی‌',
  deca: 'دکا',
  hecto: 'هکتو',
  kilo: 'کیلو',
  mega: 'مگا',
  giga: 'گیگا',
  tera: 'ترا',
  peta: 'پتا',
  exa: 'اگزا',
  zetta: 'زتا',
  yotta: 'یوتا',
  ronna: 'رونا',
  quetta: 'کوئتا',
  kibi: 'کیبی‌',
  mebi: 'مبی‌',
  gibi: 'گیبی‌',
  tebi: 'تبی‌',
  pebi: 'پبی‌',
  exbi: 'اگزبی‌',
  zebi: 'زبی‌',
  yobi: 'یوبی‌',
  robi: 'روبی‌',
  quebi: 'کوبی‌',
}

export type UnitPower = 1 | 2 | 3

export function prefixedNames(
  base: UnitNames,
  prefix: UnitPrefix,
  power: UnitPower = 1,
): UnitNames {
  const persian = persianPrefixes[prefix.name]
  if (persian === undefined)
    throw new Error('A catalog prefix requires a Persian name.')

  const powerWords = power === 2 ? 'square ' : power === 3 ? 'cubic ' : ''
  const persianPower = power === 2 ? ' مربع' : power === 3 ? ' مکعب' : ''
  const symbolPower = power === 2 ? '²' : power === 3 ? '³' : ''
  const name = (unit: string): string =>
    `${powerWords}${englishPrefix(prefix.name, unit)}${unit}`
  const symbol = base.symbol
  const prefixedSymbol =
    symbol === undefined
      ? undefined
      : symbol.startsWith('Δ')
        ? `Δ${prefix.symbol}${symbol.slice(1)}`
        : `${prefix.symbol}${symbol}${symbolPower}`

  return Object.freeze({
    fa: `${persian}${base.fa}${persianPower}`,
    en: Object.freeze([name(base.en[0]), name(base.en[1])] as const),
    ...(base.gb === undefined
      ? {}
      : { gb: Object.freeze([name(base.gb[0]), name(base.gb[1])] as const) }),
    ...(prefixedSymbol === undefined ? {} : { symbol: prefixedSymbol }),
  })
}

function englishPrefix(prefix: string, unit: string): string {
  // NIST SP 811 recognizes elision in kilohm and megohm.
  return (unit === 'ohm' || unit === 'ohms') &&
    (prefix === 'kilo' || prefix === 'mega')
    ? prefix.slice(0, -1)
    : prefix
}
