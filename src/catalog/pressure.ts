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
import {
  internationalInchMeters,
  standardGravityMetersPerSecondSquared,
} from './physical-factors.js'

const pascal = /* @__PURE__ */ measurementUnit(
  'pressure.pascal',
  'pressure',
  1,
  {
    symbol: 'Pa',
    prefixes: ['si'],
    standardCodes: [{ scheme: 'ucum', code: 'Pa' }],
    provenance: siSource,
  },
)
const bar = /* @__PURE__ */ measurementUnit(
  'pressure.bar',
  'pressure',
  100000,
  {
    symbol: 'bar',
    prefixes: ['si'],
    standardCodes: [{ scheme: 'ucum', code: 'bar' }],
    provenance: nistFactors,
  },
)

const squareInchMeters = /* @__PURE__ */ multiplyExact(
  internationalInchMeters,
  internationalInchMeters,
)
const technicalAtmosphere = /* @__PURE__ */ multiplyExact(
  standardGravityMetersPerSecondSquared,
  10000,
)
const waterColumnSource = {
  ...nistFactors,
  note: 'Conventional water column uses 1,000 kg/m³ and standard gravity. Physical manometers depend on conditions.',
}
const mercuryColumnSource = {
  ...nistFactors,
  note: 'Uses the rounded ISO conventional mercury column factors reported in NIST SP 811, separate from Torr and UCUM mercury column values.',
}

const units = [
  pascal,
  .../* @__PURE__ */ ucumPrefixedUnits(pascal, 'Pa'),
  bar,
  .../* @__PURE__ */ ucumPrefixedUnits(bar, 'bar', ['milli']),
  /* @__PURE__ */ measurementUnit(
    'pressure.standard-atmosphere',
    'pressure',
    101325,
    {
      symbol: 'atm',
      standardCodes: [{ scheme: 'ucum', code: 'atm' }],
      provenance: { ...siSource, note: '10th CGPM (1954), Resolution 4' },
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'pressure.technical-atmosphere',
    'pressure',
    technicalAtmosphere,
    {
      symbol: 'at',
      standardCodes: [{ scheme: 'ucum', code: 'att' }],
      provenance: nistFootnotes,
    },
  ),
  /* @__PURE__ */ measurementUnit('pressure.torr', 'pressure', '101325/760', {
    symbol: 'Torr',
    provenance: nistFactors,
  }),
  /* @__PURE__ */ measurementUnit(
    'pressure.pound-force-per-square-inch',
    'pressure',
    /* @__PURE__ */ divideExact(poundForceNewtons, squareInchMeters),
    {
      symbol: 'psi',
      standardCodes: [{ scheme: 'ucum', code: '[psi]' }],
      provenance: nistFactors,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'pressure.millimeter-of-mercury',
    'pressure',
    '133.3224',
    {
      symbol: 'mmHg',
      exactness: 'approximate',
      provenance: mercuryColumnSource,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'pressure.inch-of-mercury',
    'pressure',
    '3386.389',
    {
      symbol: 'inHg',
      exactness: 'approximate',
      provenance: mercuryColumnSource,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'pressure.millimeter-of-water',
    'pressure',
    standardGravityMetersPerSecondSquared,
    {
      symbol: 'mmH₂O',
      standardCodes: [{ scheme: 'ucum', code: 'mm[H2O]' }],
      provenance: waterColumnSource,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'pressure.centimeter-of-water',
    'pressure',
    /* @__PURE__ */ multiplyExact(10, standardGravityMetersPerSecondSquared),
    {
      symbol: 'cmH₂O',
      standardCodes: [{ scheme: 'ucum', code: 'cm[H2O]' }],
      provenance: waterColumnSource,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'pressure.inch-of-water',
    'pressure',
    /* @__PURE__ */ multiplyExact(
      '25.4',
      standardGravityMetersPerSecondSquared,
    ),
    {
      symbol: 'inH₂O',
      standardCodes: [{ scheme: 'ucum', code: "[in_i'H2O]" }],
      provenance: waterColumnSource,
    },
  ),
]

export const pressureCatalog = /* @__PURE__ */ defineCatalog({
  id: 'pressure',
  quantityKinds: [
    { id: 'pressure', dimension: { mass: 1, length: -1, time: -2 } },
  ],
  groups: [
    {
      id: 'pressure',
      quantityKind: 'pressure',
      referenceUnit: pascal.id,
      coherentFactor: 1,
    },
  ],
  units,
  aliases: [
    .../* @__PURE__ */ symbolAliases(units),
    ['mmH2O', 'pressure.millimeter-of-water'],
    ['cmH2O', 'pressure.centimeter-of-water'],
    ['inH2O', 'pressure.inch-of-water'],
  ],
})
