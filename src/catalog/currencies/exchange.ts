import { QuantityKitConversionError } from '../../conversion/errors.js'
import { readName, readOptionalBoolean } from '../../registry/definitions.js'
import type { ConversionRelationship } from '../../registry/types.js'
import { isRecord, readOwnData } from '../../registry/validation.js'
import { currencyGroupId, requireOrdinaryCurrency } from './ordinary.js'

export interface CurrencyExchangeOptions {
  readonly sourceCurrency: string
  readonly targetCurrency: string
  readonly reversible?: boolean
  readonly id?: string
}

export function createCurrencyExchangeRelationship(
  options: CurrencyExchangeOptions,
): ConversionRelationship {
  const code = 'INVALID_CONVERSION_RELATIONSHIP'
  if (!isRecord(options)) {
    throw new QuantityKitConversionError(
      code,
      'Exchange relationship options must be an object.',
    )
  }
  const source = requireOrdinaryCurrency(
    readOwnData(options, 'sourceCurrency', code),
  ).code
  const target = requireOrdinaryCurrency(
    readOwnData(options, 'targetCurrency', code),
  ).code
  if (source === target) {
    throw new QuantityKitConversionError(
      code,
      'An exchange relationship must connect different currencies.',
    )
  }

  const id = readOwnData(options, 'id', code)
  const reversible = readOptionalBoolean(
    readOwnData(options, 'reversible', code),
    'The reversible option',
    code,
  )
  return Object.freeze({
    id:
      id === undefined
        ? `exchange-${source.toLowerCase()}-${target.toLowerCase()}`
        : readName(id, 'Exchange relationship identifier', code),
    type: 'contextual',
    sourceGroup: currencyGroupId(source),
    targetGroup: currencyGroupId(target),
    operation: 'multiply',
    exactness: 'exact',
    parameter: Object.freeze({ name: 'rate', positive: true }),
    ...(reversible === undefined ? {} : { reversible }),
  })
}
