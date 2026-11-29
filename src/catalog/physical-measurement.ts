import type { NumericInput } from '../numeric/types.js'
import type {
  PhysicalDimension,
  UnitDefinition,
  UnitRegistryOptions,
} from '../registry/types.js'
import { SI_PREFIXES } from '../units/prefixes.js'
import { defineCatalog, type UnitCatalog } from './definition.js'
import { measurementUnit, prefixedUnits } from './measurement.js'
import { bipmSi } from './physical-factors.js'

type UnitOptions = Omit<
  NonNullable<Parameters<typeof measurementUnit>[3]>,
  'symbol' | 'standardCodes' | 'provenance'
> & {
  readonly source?: string
  readonly note?: string
}

export function physicalUnit(
  id: string,
  kind: string,
  factor: NumericInput,
  symbol: string,
  ucum?: string,
  { source = bipmSi, note, ...options }: UnitOptions = {},
): UnitDefinition {
  return measurementUnit(id, kind, factor, {
    ...options,
    symbol,
    ...(ucum === undefined
      ? {}
      : { standardCodes: [{ scheme: 'ucum', code: ucum }] }),
    provenance: { source, ...(note === undefined ? {} : { note }) },
  })
}

export function physicalCatalog(
  id: string,
  dimension: PhysicalDimension,
  referenceUnit: string,
  units: readonly UnitDefinition[],
  aliases: NonNullable<UnitRegistryOptions['aliases']>,
): UnitCatalog {
  return defineCatalog({
    id,
    quantityKinds: [{ id, dimension }],
    groups: [{ id, quantityKind: id, referenceUnit, coherentFactor: 1 }],
    units,
    aliases,
  })
}

export function metricPrefixedUnits(
  base: UnitDefinition,
  names: readonly string[],
): readonly UnitDefinition[] {
  return prefixedUnits(base, names).map((unit) => ({
    ...unit,
    standardCodes: [{ scheme: 'ucum', code: unit.symbol!.replace('μ', 'u') }],
  }))
}

export function prefixedAliases(
  units: readonly UnitDefinition[],
): NonNullable<UnitRegistryOptions['aliases']> {
  return units.flatMap(({ id, symbol }) => {
    const spelling = symbol!
    return spelling.startsWith('μ')
      ? [
          [spelling, id],
          [spelling.replace('μ', 'µ'), id],
          [spelling.replace('μ', 'u'), id],
        ]
      : [[spelling, id]]
  })
}

export function metricScale(name: string) {
  // Callers supply the names of defined SI prefixes used by the standard catalog.
  return SI_PREFIXES.find((prefix) => prefix.name === name)!.factor
}
