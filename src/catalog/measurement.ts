import { multiplyExact } from '../numeric/arithmetic.js'
import type { NumericInput } from '../numeric/types.js'
import type {
  ConversionExactness,
  PrefixSystem,
  UnitDefinition,
} from '../registry/types.js'
import { BINARY_PREFIXES, SI_PREFIXES } from '../units/prefixes.js'

type MeasurementOptions = Omit<
  UnitDefinition,
  'id' | 'quantityKind' | 'model' | 'group' | 'exactness'
> & {
  readonly group?: string
  readonly exactness?: ConversionExactness
}

export function measurementUnit(
  id: string,
  quantityKind: string,
  factor: NumericInput,
  {
    group = quantityKind,
    exactness = 'exact',
    ...metadata
  }: MeasurementOptions = {},
): UnitDefinition {
  return {
    ...metadata,
    id,
    quantityKind,
    group,
    model: { type: 'multiplicative', factor },
    exactness,
  }
}

export function prefixedUnits(
  base: UnitDefinition,
  names?: readonly string[],
  system: PrefixSystem = 'si',
): readonly UnitDefinition[] {
  const { model, prefixes, domain, id, symbol, provenance } = base
  if (
    model.type !== 'multiplicative' ||
    domain !== undefined ||
    base.prefixed ||
    !prefixes?.includes(system)
  ) {
    throw new Error(
      'Catalog prefix targets must permit the selected prefix system and have an unrestricted multiplicative model.',
    )
  }
  const baseSeparator = id.indexOf('.')
  const namespace = id.slice(0, baseSeparator + 1)
  const name = id.slice(baseSeparator + 1)
  const table = system === 'si' ? SI_PREFIXES : BINARY_PREFIXES
  const selected =
    names === undefined
      ? table
      : names.map((prefixName) => {
          const prefix = table.find(({ name }) => name === prefixName)
          if (prefix === undefined)
            throw new Error('The catalog refers to an unknown prefix name.')
          return prefix
        })
  return selected.map((prefix) =>
    measurementUnit(
      `${namespace}${prefix.name}${name}`,
      base.quantityKind,
      multiplyExact(model.factor, prefix.factor),
      {
        group: base.group,
        exactness: base.exactness,
        prefixed: true,
        derivedFrom: [id],
        ...(symbol === undefined
          ? {}
          : { symbol: `${prefix.symbol}${symbol}` }),
        ...(provenance === undefined ? {} : { provenance }),
      },
    ),
  )
}
