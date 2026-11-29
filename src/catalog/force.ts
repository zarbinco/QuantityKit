import { divideExact, multiplyExact } from '../numeric/arithmetic.js'
import { defineCatalog } from './definition.js'
import {
  nistFactors,
  nistFootnotes,
  poundForceNewtons,
  siSource,
  symbolAliases,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'
import { standardGravityMetersPerSecondSquared } from './physical-factors.js'

const newton = /* @__PURE__ */ measurementUnit('force.newton', 'force', 1, {
  symbol: 'N',
  prefixes: ['si'],
  standardCodes: [{ scheme: 'ucum', code: 'N' }],
  provenance: siSource,
})
const units = [
  newton,
  .../* @__PURE__ */ ucumPrefixedUnits(newton, 'N'),
  /* @__PURE__ */ measurementUnit('force.dyne', 'force', '1e-5', {
    symbol: 'dyn',
    standardCodes: [{ scheme: 'ucum', code: 'dyn' }],
    provenance: nistFactors,
  }),
  /* @__PURE__ */ measurementUnit(
    'force.kilogram-force',
    'force',
    standardGravityMetersPerSecondSquared,
    {
      symbol: 'kgf',
      standardCodes: [{ scheme: 'ucum', code: 'kgf' }],
      provenance: nistFactors,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'force.pound-force',
    'force',
    poundForceNewtons,
    {
      symbol: 'lbf',
      standardCodes: [{ scheme: 'ucum', code: '[lbf_av]' }],
      provenance: nistFootnotes,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'force.ounce-force',
    'force',
    /* @__PURE__ */ divideExact(poundForceNewtons, 16),
    { symbol: 'ozf', provenance: nistFactors },
  ),
  /* @__PURE__ */ measurementUnit(
    'force.kip',
    'force',
    /* @__PURE__ */ multiplyExact(poundForceNewtons, 1000),
    { symbol: 'kip', provenance: nistFactors },
  ),
]

export const forceCatalog = /* @__PURE__ */ defineCatalog({
  id: 'force',
  quantityKinds: [{ id: 'force', dimension: { mass: 1, length: 1, time: -2 } }],
  groups: [
    {
      id: 'force',
      quantityKind: 'force',
      referenceUnit: newton.id,
      coherentFactor: 1,
    },
  ],
  units,
  aliases: /* @__PURE__ */ symbolAliases(units),
})
