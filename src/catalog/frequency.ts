import { defineCatalog } from './definition.js'
import {
  siSource,
  symbolAliases,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'

const hertz = /* @__PURE__ */ measurementUnit(
  'frequency.hertz',
  'frequency',
  1,
  {
    symbol: 'Hz',
    prefixes: ['si'],
    standardCodes: [{ scheme: 'ucum', code: 'Hz' }],
    provenance: siSource,
  },
)
const units = [
  hertz,
  .../* @__PURE__ */ ucumPrefixedUnits(hertz, 'Hz'),
  /* @__PURE__ */ measurementUnit(
    'frequency.cycle-per-minute',
    'frequency',
    '1/60',
    {
      symbol: 'cycles/min',
      provenance: {
        ...siSource,
        note: 'A frequency cycle per minute; one minute is 60 seconds.',
      },
    },
  ),
]

export const frequencyCatalog = /* @__PURE__ */ defineCatalog({
  id: 'frequency',
  quantityKinds: [{ id: 'frequency', dimension: { time: -1 } }],
  groups: [
    {
      id: 'frequency',
      quantityKind: 'frequency',
      referenceUnit: hertz.id,
      coherentFactor: 1,
    },
  ],
  units,
  aliases: /* @__PURE__ */ symbolAliases(units),
})
