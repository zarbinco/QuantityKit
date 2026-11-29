import { multiplyExact } from '../numeric/arithmetic.js'
import { defineCatalog } from './definition.js'
import {
  footPoundForceJoules,
  nistFactors,
  siSource,
  symbolAliases,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'
import { standardGravityMetersPerSecondSquared } from './physical-factors.js'

const watt = /* @__PURE__ */ measurementUnit('power.watt', 'power', 1, {
  symbol: 'W',
  prefixes: ['si'],
  standardCodes: [{ scheme: 'ucum', code: 'W' }],
  provenance: siSource,
})
const units = [
  watt,
  .../* @__PURE__ */ ucumPrefixedUnits(watt, 'W'),
  /* @__PURE__ */ measurementUnit(
    'power.mechanical-horsepower',
    'power',
    /* @__PURE__ */ multiplyExact(footPoundForceJoules, 550),
    {
      symbol: 'hp (mechanical)',
      standardCodes: [{ scheme: 'ucum', code: '[HP]' }],
      provenance: nistFactors,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'power.metric-horsepower',
    'power',
    /* @__PURE__ */ multiplyExact(standardGravityMetersPerSecondSquared, 75),
    {
      symbol: 'PS',
      provenance: {
        ...nistFactors,
        note: '75 kilogram-force meters per second at standard gravity.',
      },
    },
  ),
  /* @__PURE__ */ measurementUnit('power.electrical-horsepower', 'power', 746, {
    symbol: 'hp (electric)',
    provenance: nistFactors,
  }),
  /* @__PURE__ */ measurementUnit(
    'power.boiler-horsepower',
    'power',
    '9809.50',
    {
      symbol: 'hp (boiler)',
      provenance: nistFactors,
      exactness: 'approximate',
    },
  ),
]

export const powerCatalog = /* @__PURE__ */ defineCatalog({
  id: 'power',
  quantityKinds: [{ id: 'power', dimension: { mass: 1, length: 2, time: -3 } }],
  groups: [
    {
      id: 'power',
      quantityKind: 'power',
      referenceUnit: watt.id,
      coherentFactor: 1,
    },
  ],
  units,
  aliases: /* @__PURE__ */ symbolAliases(units),
})
