import { multiplyExact } from '../numeric/arithmetic.js'
import type {
  PrefixSystem,
  Provenance,
  UnitDefinition,
} from '../registry/types.js'
import { prefixedUnits } from './measurement.js'
import {
  internationalFootMeters,
  poundKg,
  standardGravityMetersPerSecondSquared,
} from './physical-factors.js'

export const siSource: Provenance = {
  source: 'https://doi.org/10.59161/AUEZ1291',
  version: 'SI Brochure 9th edition, v4.01',
}
export const nistFactors: Provenance = {
  source:
    'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b9',
  version: 'NIST SP 811, Appendix B.9',
}
export const nistFootnotes: Provenance = {
  source:
    'https://www.nist.gov/pml/special-publication-811/nist-guide-si-footnotes',
  version: 'NIST SP 811, footnotes',
}
export const informationSource: Provenance = {
  source: 'https://webstore.iec.ch/en/publication/87379',
  version: 'IEC 80000-13:2025',
}

export const poundForceNewtons = /* @__PURE__ */ multiplyExact(
  poundKg,
  standardGravityMetersPerSecondSquared,
)
export const footPoundForceJoules = /* @__PURE__ */ multiplyExact(
  poundForceNewtons,
  internationalFootMeters,
)

export function symbolAliases(
  units: readonly UnitDefinition[],
): (readonly [string, string])[] {
  return units.flatMap(({ id, symbol }) =>
    symbol === undefined ? [] : [[symbol, id] as const],
  )
}

export function ucumPrefixedUnits(
  base: UnitDefinition,
  ucum: string,
  names?: readonly string[],
  system: PrefixSystem = 'si',
): readonly UnitDefinition[] {
  const baseSymbol = base.symbol
  if (baseSymbol === undefined)
    throw new Error('A prefixed UCUM mapping requires a base unit symbol.')
  return prefixedUnits(base, names, system).map((unit) => {
    const prefix = unit.symbol?.slice(0, -baseSymbol.length)
    // UCUM 2.2 has a smaller prefix vocabulary than the current BIPM and IEC standards.
    const available =
      prefix !== undefined &&
      (system === 'si'
        ? !['q', 'r', 'R', 'Q'].includes(prefix)
        : ['Ki', 'Mi', 'Gi', 'Ti'].includes(prefix))
    if (!available) return unit
    return {
      ...unit,
      standardCodes: [
        { scheme: 'ucum', code: `${prefix === 'μ' ? 'u' : prefix}${ucum}` },
      ],
    }
  })
}
