import { QuantityKitConversionError } from '../../conversion/errors.js'
import { toExactValue } from '../../numeric/rational.js'
import type { NumericInput } from '../../numeric/types.js'
import {
  readPositiveFactor,
  readProvenance,
} from '../../registry/definitions.js'
import { isRecord, readOwnData } from '../../registry/validation.js'
import { defineCatalog } from '../definition.js'
import type { UnitCatalog } from '../types.js'
import { currencyBasisCatalog, currencyQuantityKind } from './basis.js'
import { rememberLegacyIrrProfile } from './composition.js'

export interface IranianRialTomanOptions {
  readonly rialsPerToman?: NumericInput
  readonly version?: string
  readonly aliases?: boolean
  /** Resolves the external string `IRR` to the legacy profile's rial. */
  readonly legacyIrrAlias?: boolean
}

export const iranianRialTomanCatalog =
  /* @__PURE__ */ createIranianRialTomanCatalog()

export function createIranianRialTomanCatalog(
  options: IranianRialTomanOptions = {},
): UnitCatalog {
  const code = 'INVALID_CONVERSION_OPTIONS'
  if (!isRecord(options)) {
    throw new QuantityKitConversionError(
      code,
      'Iranian monetary profile options must be an object.',
    )
  }
  const factor = readOwnData(options, 'rialsPerToman', code)
  const version = readOwnData(options, 'version', code)
  const aliases = readOwnData(options, 'aliases', code)
  const legacyIrrAlias = readOwnData(options, 'legacyIrrAlias', code)
  if (factor !== undefined && version === undefined) {
    throw new QuantityKitConversionError(
      code,
      'A custom rial and toman relationship requires an application profile version.',
    )
  }
  if (aliases !== undefined && typeof aliases !== 'boolean') {
    throw new QuantityKitConversionError(
      code,
      'The Iranian monetary profile aliases option must be a boolean.',
    )
  }
  if (legacyIrrAlias !== undefined && typeof legacyIrrAlias !== 'boolean') {
    throw new QuantityKitConversionError(
      code,
      'The legacy IRR alias option must be a boolean.',
    )
  }

  const rialsPerToman = toExactValue(
    readPositiveFactor(factor === undefined ? 10 : factor),
  )
  const provenance = readProvenance(
    {
      source: 'Application-defined Iranian rial and toman profile',
      version: version === undefined ? 'legacy-10-rial-v1' : version,
    },
    code,
  )!
  const group = 'iranian-rial-toman'
  const unitAliases: [string, string][] = []
  if (aliases === true) {
    for (const alias of ['TOMAN', 'IRT', 'toman', 'تومان']) {
      unitAliases.push([alias, 'currency.toman'])
    }
  }
  if (legacyIrrAlias === true) unitAliases.push(['IRR', 'currency.rial'])

  const profile = defineCatalog({
    id: group,
    dependencies: [currencyBasisCatalog],
    groups: [
      {
        id: group,
        quantityKind: currencyQuantityKind,
        referenceUnit: 'currency.rial',
        provenance,
      },
    ],
    units: [
      {
        id: 'currency.rial',
        group,
        quantityKind: currencyQuantityKind,
        model: { type: 'multiplicative', factor: 1 },
        exactness: 'exact',
        symbol: 'ریال',
        provenance,
      },
      {
        id: 'currency.toman',
        group,
        quantityKind: currencyQuantityKind,
        model: { type: 'multiplicative', factor: rialsPerToman },
        exactness: 'exact',
        symbol: 'تومان',
        provenance,
      },
    ],
    ...(unitAliases.length > 0 ? { aliases: unitAliases } : {}),
  })
  return legacyIrrAlias === true ? rememberLegacyIrrProfile(profile) : profile
}
