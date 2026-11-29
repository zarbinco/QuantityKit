import {
  BINARY_PREFIXES,
  SI_PREFIXES,
  type UnitPrefix,
} from '../../units/prefixes.js'
import type { UnitNames } from '../localization-types.js'
import { prefixedNames, type UnitPower } from './prefixes.js'

// Only declared standard bases receive names derived from their canonical patterns.
const standardBases = /* @__PURE__ */ new Set([
  'mass.gram',
  'length.meter',
  'duration.second',
  'volume.liter',
  'temperature.kelvin',
  'temperature-difference.kelvin',
  'pressure.pascal',
  'pressure.bar',
  'energy.joule',
  'energy.watt-hour',
  'energy.electronvolt',
  'power.watt',
  'force.newton',
  'angle.radian',
  'frequency.hertz',
  'digital-storage.bit',
  'digital-storage.byte',
  'data-transfer-rate.bit-per-second',
  'data-transfer-rate.byte-per-second',
  'electric-current.ampere',
  'amount-of-substance.mole',
  'luminous-intensity.candela',
  'electric-charge.coulomb',
  'voltage.volt',
  'electrical-resistance.ohm',
  'electrical-conductance.siemens',
  'capacitance.farad',
  'inductance.henry',
  'magnetic-flux.weber',
  'magnetic-flux-density.tesla',
  'luminous-flux.lumen',
  'illuminance.lux',
  'radioactive-activity.becquerel',
  'absorbed-dose.gray',
  'equivalent-dose.sievert',
  'catalytic-activity.katal',
])

type ExplicitLookup = (id: string) => UnitNames | undefined

export function findStandardPrefixedNames(
  id: string,
  explicit: ExplicitLookup,
): UnitNames | undefined {
  const separator = id.indexOf('.')
  const family = id.slice(0, separator)
  const name = id.slice(separator + 1)
  if (family === 'area' && name.startsWith('square-')) {
    return findPrefixedNames(
      'length',
      name.slice('square-'.length),
      2,
      SI_PREFIXES,
      explicit,
    )
  }
  if (family === 'volume' && name.startsWith('cubic-')) {
    return findPrefixedNames(
      'length',
      name.slice('cubic-'.length),
      3,
      SI_PREFIXES,
      explicit,
    )
  }

  const siNames = findPrefixedNames(family, name, 1, SI_PREFIXES, explicit)
  if (siNames !== undefined) return siNames
  if (family === 'digital-storage' || family === 'data-transfer-rate') {
    return findPrefixedNames(family, name, 1, BINARY_PREFIXES, explicit)
  }
  return undefined
}

function findPrefixedNames(
  family: string,
  name: string,
  power: UnitPower,
  prefixes: readonly UnitPrefix[],
  explicit: ExplicitLookup,
): UnitNames | undefined {
  const prefix = prefixes.find(({ name: word }) => name.startsWith(word))
  if (prefix === undefined) return undefined
  const baseId = `${family}.${name.slice(prefix.name.length)}`
  if (power === 1 ? !standardBases.has(baseId) : baseId !== 'length.meter')
    return undefined
  const base = explicit(baseId)
  return base === undefined ? undefined : prefixedNames(base, prefix, power)
}
