import { divideExact, multiplyExact } from '../numeric/arithmetic.js'
import { defineCatalog } from './definition.js'
import {
  footPoundForceJoules,
  nistFactors,
  nistFootnotes,
  siSource,
  symbolAliases,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'
import { poundKg } from './physical-factors.js'

const joule = /* @__PURE__ */ measurementUnit('energy.joule', 'energy', 1, {
  symbol: 'J',
  prefixes: ['si'],
  standardCodes: [{ scheme: 'ucum', code: 'J' }],
  provenance: siSource,
})
const wattHour = /* @__PURE__ */ measurementUnit(
  'energy.watt-hour',
  'energy',
  3600,
  {
    symbol: 'Wh',
    prefixes: ['si'],
    standardCodes: [{ scheme: 'ucum', code: 'W.h' }],
    provenance: nistFactors,
  },
)
const electronvolt = /* @__PURE__ */ measurementUnit(
  'energy.electronvolt',
  'energy',
  '1.602176634e-19',
  {
    symbol: 'eV',
    prefixes: ['si'],
    standardCodes: [{ scheme: 'ucum', code: 'eV' }],
    provenance: siSource,
  },
)
const thermochemicalBtuJoules = /* @__PURE__ */ divideExact(
  /* @__PURE__ */ multiplyExact(
    '4.184',
    /* @__PURE__ */ multiplyExact(poundKg, 5000),
  ),
  9,
)

const units = [
  joule,
  .../* @__PURE__ */ ucumPrefixedUnits(joule, 'J'),
  wattHour,
  .../* @__PURE__ */ ucumPrefixedUnits(wattHour, 'W.h', ['kilo', 'mega']),
  electronvolt,
  .../* @__PURE__ */ ucumPrefixedUnits(electronvolt, 'eV', [
    'kilo',
    'mega',
    'giga',
    'tera',
  ]),
  /* @__PURE__ */ measurementUnit(
    'energy.thermochemical-calorie',
    'energy',
    '4.184',
    {
      symbol: 'calₜₕ',
      standardCodes: [{ scheme: 'ucum', code: 'cal_th' }],
      provenance: nistFootnotes,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'energy.thermochemical-kilocalorie',
    'energy',
    4184,
    {
      symbol: 'kcalₜₕ',
      standardCodes: [{ scheme: 'ucum', code: 'kcal_th' }],
      provenance: nistFactors,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'energy.international-table-calorie',
    'energy',
    '4.1868',
    {
      symbol: 'calᵢₜ',
      standardCodes: [{ scheme: 'ucum', code: 'cal_IT' }],
      provenance: nistFootnotes,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'energy.international-table-btu',
    'energy',
    '1055.05585262',
    {
      symbol: 'Btu_IT',
      standardCodes: [{ scheme: 'ucum', code: '[Btu_IT]' }],
      provenance: nistFootnotes,
    },
  ),
  /* @__PURE__ */ measurementUnit(
    'energy.thermochemical-btu',
    'energy',
    thermochemicalBtuJoules,
    {
      symbol: 'Btu_th',
      provenance: {
        ...nistFootnotes,
        note: 'Thermochemical calorie × grams per international pound × 5/9. The UCUM decimal value is rounded.',
      },
    },
  ),
  /* @__PURE__ */ measurementUnit('energy.erg', 'energy', '1e-7', {
    symbol: 'erg',
    standardCodes: [{ scheme: 'ucum', code: 'erg' }],
    provenance: nistFactors,
  }),
  /* @__PURE__ */ measurementUnit(
    'energy.foot-pound-force',
    'energy',
    footPoundForceJoules,
    {
      symbol: 'ft·lbf',
      standardCodes: [{ scheme: 'ucum', code: '[ft_i].[lbf_av]' }],
      provenance: nistFactors,
    },
  ),
]

export const energyCatalog = /* @__PURE__ */ defineCatalog({
  id: 'energy',
  quantityKinds: [
    { id: 'energy', dimension: { mass: 1, length: 2, time: -2 } },
  ],
  groups: [
    {
      id: 'energy',
      quantityKind: 'energy',
      referenceUnit: joule.id,
      coherentFactor: 1,
    },
  ],
  units,
  aliases: [
    .../* @__PURE__ */ symbolAliases(units),
    ['cal_th', 'energy.thermochemical-calorie'],
    ['kcal_th', 'energy.thermochemical-kilocalorie'],
    ['cal_IT', 'energy.international-table-calorie'],
  ],
})
