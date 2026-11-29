import { divideExact } from '../numeric/arithmetic.js'
import { defineCatalog } from './definition.js'
import {
  siSource,
  symbolAliases,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'

const degree = /* @__PURE__ */ measurementUnit('angle.degree', 'angle', 1, {
  symbol: '°',
  standardCodes: [{ scheme: 'ucum', code: 'deg' }],
  provenance: siSource,
})
const piTruncatedTo20Places = '3.14159265358979323846'
const radian = /* @__PURE__ */ measurementUnit(
  'angle.radian',
  'angle',
  /* @__PURE__ */ divideExact(180, piTruncatedTo20Places),
  {
    symbol: 'rad',
    prefixes: ['si'],
    exactness: 'approximate',
    standardCodes: [{ scheme: 'ucum', code: 'rad' }],
    provenance: {
      source: 'https://dlmf.nist.gov/3.12.E1',
      note: 'Degrees per radian uses 180/π with π truncated to 20 decimal places.',
    },
  },
)
const prefixedRadians = /* @__PURE__ */ ucumPrefixedUnits(radian, 'rad')
const units = [
  degree,
  radian,
  ...prefixedRadians,
  /* @__PURE__ */ measurementUnit('angle.arcminute', 'angle', '1/60', {
    symbol: '′',
    standardCodes: [{ scheme: 'ucum', code: "'" }],
    provenance: siSource,
  }),
  /* @__PURE__ */ measurementUnit('angle.arcsecond', 'angle', '1/3600', {
    symbol: '″',
    standardCodes: [{ scheme: 'ucum', code: "''" }],
    provenance: siSource,
  }),
  /* @__PURE__ */ measurementUnit('angle.gradian', 'angle', '0.9', {
    symbol: 'gon',
    standardCodes: [{ scheme: 'ucum', code: 'gon' }],
    provenance: {
      source: 'https://www.bipm.org/utils/common/pdf/si_brochure_8.pdf',
      version: 'SI Brochure 8th edition, Table 6',
    },
  }),
  /* @__PURE__ */ measurementUnit('angle.turn', 'angle', 360, {
    standardCodes: [{ scheme: 'ucum', code: 'circ' }],
    provenance: siSource,
  }),
]

export const angleCatalog = /* @__PURE__ */ defineCatalog({
  id: 'angle',
  quantityKinds: [{ id: 'angle', dimension: {} }],
  groups: [{ id: 'angle', quantityKind: 'angle', referenceUnit: degree.id }],
  units,
  aliases: [
    .../* @__PURE__ */ symbolAliases([degree, radian, ...prefixedRadians]),
    ['deg', 'angle.degree'],
    ['arcmin', 'angle.arcminute'],
    ['arcsec', 'angle.arcsecond'],
    ['gon', 'angle.gradian'],
    ['turn', 'angle.turn'],
  ],
})
