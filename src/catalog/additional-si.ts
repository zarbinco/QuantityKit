import type { PhysicalDimension } from '../registry/types.js'
import { defineCatalog } from './definition.js'
import {
  siSource,
  symbolAliases,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'

const specifications: readonly (readonly [
  family: string,
  name: string,
  symbol: string,
  dimension: PhysicalDimension,
  prefixes?: readonly string[],
  ucum?: string,
])[] = [
  [
    'electric-current',
    'ampere',
    'A',
    { electricCurrent: 1 },
    ['micro', 'milli', 'kilo'],
  ],
  [
    'amount-of-substance',
    'mole',
    'mol',
    { amountOfSubstance: 1 },
    ['micro', 'milli', 'kilo'],
  ],
  ['luminous-intensity', 'candela', 'cd', { luminousIntensity: 1 }, ['milli']],
  [
    'electric-charge',
    'coulomb',
    'C',
    { time: 1, electricCurrent: 1 },
    ['nano', 'micro', 'milli'],
  ],
  [
    'voltage',
    'volt',
    'V',
    { mass: 1, length: 2, time: -3, electricCurrent: -1 },
    ['micro', 'milli', 'kilo', 'mega'],
  ],
  [
    'electrical-resistance',
    'ohm',
    'Ω',
    { mass: 1, length: 2, time: -3, electricCurrent: -2 },
    ['milli', 'kilo', 'mega'],
    'Ohm',
  ],
  [
    'electrical-conductance',
    'siemens',
    'S',
    { mass: -1, length: -2, time: 3, electricCurrent: 2 },
    ['micro', 'milli'],
  ],
  [
    'capacitance',
    'farad',
    'F',
    { mass: -1, length: -2, time: 4, electricCurrent: 2 },
    ['pico', 'nano', 'micro', 'milli'],
  ],
  [
    'inductance',
    'henry',
    'H',
    { mass: 1, length: 2, time: -2, electricCurrent: -2 },
    ['nano', 'micro', 'milli'],
  ],
  [
    'magnetic-flux',
    'weber',
    'Wb',
    { mass: 1, length: 2, time: -2, electricCurrent: -1 },
    ['micro', 'milli'],
  ],
  [
    'magnetic-flux-density',
    'tesla',
    'T',
    { mass: 1, time: -2, electricCurrent: -1 },
    ['nano', 'micro', 'milli'],
  ],
  ['luminous-flux', 'lumen', 'lm', { luminousIntensity: 1 }, ['milli', 'kilo']],
  [
    'illuminance',
    'lux',
    'lx',
    { luminousIntensity: 1, length: -2 },
    ['milli', 'kilo'],
  ],
  [
    'radioactive-activity',
    'becquerel',
    'Bq',
    { time: -1 },
    ['kilo', 'mega', 'giga'],
  ],
  ['absorbed-dose', 'gray', 'Gy', { length: 2, time: -2 }, ['micro', 'milli']],
  [
    'equivalent-dose',
    'sievert',
    'Sv',
    { length: 2, time: -2 },
    ['micro', 'milli'],
  ],
  [
    'catalytic-activity',
    'katal',
    'kat',
    { amountOfSubstance: 1, time: -1 },
    ['nano', 'micro', 'milli'],
  ],
]

export const additionalSiCatalog = /* @__PURE__ */ buildAdditionalSiCatalog()

function buildAdditionalSiCatalog() {
  const units = specifications.flatMap(
    ([family, name, symbol, , prefixes, ucum]) => {
      const base = measurementUnit(`${family}.${name}`, family, 1, {
        symbol,
        prefixes: ['si'],
        standardCodes: [{ scheme: 'ucum', code: ucum ?? symbol }],
        provenance: siSource,
      })
      return [base, ...ucumPrefixedUnits(base, ucum ?? symbol, prefixes)]
    },
  )

  const torque = measurementUnit('torque.newton-meter', 'torque', 1, {
    symbol: 'N·m',
    provenance: {
      ...siSource,
      note: 'Moment of force. The N.m expression has multiple semantic uses, so it is not a UCUM lookup alias here.',
    },
  })

  return defineCatalog({
    id: 'additional-si',
    quantityKinds: [
      ...specifications.map(([id, , , dimension]) => ({ id, dimension })),
      { id: 'torque', dimension: { mass: 1, length: 2, time: -2 } },
    ],
    groups: [
      ...specifications.map(([id, name]) => ({
        id,
        quantityKind: id,
        referenceUnit: `${id}.${name}`,
        coherentFactor: 1,
      })),
      {
        id: 'torque',
        quantityKind: 'torque',
        referenceUnit: torque.id,
        coherentFactor: 1,
      },
    ],
    units: [...units, torque],
    aliases: [...symbolAliases(units), ['ohm', 'electrical-resistance.ohm']],
  })
}
