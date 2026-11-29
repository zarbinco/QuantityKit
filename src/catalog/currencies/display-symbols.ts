// Maintained through scripts/verify-currency-metadata.mjs.

const symbols: Readonly<Record<string, string>> = {
  AUD: 'A$',
  CAD: 'C$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  KRW: '₩',
  MXN: 'MX$',
  PHP: '₱',
  RUB: '₽',
  TRY: '₺',
  USD: 'US$',
  VND: '₫',
  XAF: 'FCFA',
  XCD: 'EC$',
  XOF: 'F CFA',
  XPF: 'CFPF',
}

export function currencyDisplaySymbol(code: string): string {
  return Object.prototype.hasOwnProperty.call(symbols, code)
    ? (symbols[code] ?? code)
    : code
}
