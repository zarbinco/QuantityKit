import {
  QuantityKitConversionError,
  type ConversionErrorCode,
} from '../conversion/errors.js'
import type { UnitDefinition } from '../registry/types.js'
import { isRecord, readOwnData } from '../registry/validation.js'

export type DerivedUnitIdentity = Pick<
  UnitDefinition,
  'id' | 'symbol' | 'standardCodes' | 'provenance'
>

export function readDerivedUnitIdentity(
  input: unknown,
  code: ConversionErrorCode,
) {
  if (!isRecord(input)) {
    throw new QuantityKitConversionError(
      code,
      'A derived unit requires an object with an explicit canonical ID.',
    )
  }

  return {
    id: readOwnData(input, 'id', code),
    symbol: readOwnData(input, 'symbol', code),
    standardCodes: readOwnData(input, 'standardCodes', code),
    provenance: readOwnData(input, 'provenance', code),
  }
}
