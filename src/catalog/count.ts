import { QuantityKitConversionError } from '../conversion/errors.js'
import { divideExact, multiplyExact } from '../numeric/arithmetic.js'
import type { ConversionCallbackInput } from '../registry/types.js'
import { readName, readUnitId } from '../registry/definitions.js'
import { isRecord, readOwnData } from '../registry/validation.js'
import { defineCatalog, type UnitCatalog } from './definition.js'
import { siSource } from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'

export const countCatalog = /* @__PURE__ */ defineCatalog({
  id: 'count',
  quantityKinds: [{ id: 'count', dimension: {} }],
  groups: [
    { id: 'count', quantityKind: 'count', referenceUnit: 'count.piece' },
  ],
  units: [
    /* @__PURE__ */ measurementUnit('count.piece', 'count', 1, {
      provenance: {
        ...siSource,
        note: 'One application-defined entity in a count, as described in the SI Brochure.',
      },
    }),
    /* @__PURE__ */ measurementUnit('count.pair', 'count', 2, {
      provenance: { source: 'https://www.merriam-webster.com/dictionary/pair' },
    }),
    /* @__PURE__ */ measurementUnit('count.dozen', 'count', 12, {
      provenance: {
        source: 'https://www.merriam-webster.com/dictionary/dozen',
      },
    }),
    /* @__PURE__ */ measurementUnit('count.score', 'count', 20, {
      provenance: {
        source: 'https://www.merriam-webster.com/dictionary/score',
      },
    }),
    /* @__PURE__ */ measurementUnit('count.gross', 'count', 144, {
      provenance: {
        source: 'https://www.merriam-webster.com/dictionary/gross',
      },
    }),
    /* @__PURE__ */ measurementUnit('count.great-gross', 'count', 1728, {
      provenance: {
        source: 'https://www.merriam-webster.com/dictionary/great%20gross',
      },
    }),
  ],
  aliases: [
    ['piece', 'count.piece'],
    ['item', 'count.piece'],
    ['pair', 'count.pair'],
    ['dozen', 'count.dozen'],
    ['score', 'count.score'],
    ['gross', 'count.gross'],
    ['great gross', 'count.great-gross'],
  ],
})

export interface PackagingCatalogOptions {
  readonly product: string
  readonly unitId: string
}

export function createPackagingCatalog(
  options: PackagingCatalogOptions,
): UnitCatalog {
  const code = 'INVALID_UNIT_DEFINITION'
  if (!isRecord(options))
    throw new QuantityKitConversionError(
      code,
      'Packaging options must specify a product name and a canonical package unit ID.',
    )
  const product = readName(
    readOwnData(options, 'product', code),
    'Product identifier',
    code,
  )
  const id = readName(
    `packaging-${product}`,
    'Packaging catalog identifier',
    code,
  )
  const unitId = readUnitId(readOwnData(options, 'unitId', code), code)
  return defineCatalog({
    id,
    dependencies: [countCatalog],
    groups: [{ id, quantityKind: 'count', referenceUnit: unitId }],
    units: [measurementUnit(unitId, 'count', 1, { group: id })],
    relationships: [
      {
        id,
        type: 'nonlinear',
        sourceGroup: id,
        targetGroup: 'count',
        exactness: 'exact',
        parameters: [{ name: 'pieces-per-package', positive: true }],
        forward: (input) => multiplyExact(input.value, packageSize(input)),
        reverse: (input) => divideExact(input.value, packageSize(input)),
      },
    ],
  })
}

function packageSize(input: ConversionCallbackInput) {
  const size = input.parameters[0]?.value
  if (size === undefined || size.denominator !== '1') {
    throw new QuantityKitConversionError(
      'INVALID_CONVERSION_CONTEXT',
      'Pieces per package must be a positive whole number.',
    )
  }
  return size
}
