import { multiplyExact } from '../numeric/arithmetic.js'
import {
  iauResolution,
  internationalFootMeters,
  internationalInchMeters,
  internationalMileMeters,
  internationalYardMeters,
  nauticalMileMeters,
  nistInternationalFoot,
  nistUnits,
} from './physical-factors.js'
import {
  metricPrefixedUnits,
  physicalCatalog,
  physicalUnit,
  prefixedAliases,
} from './physical-measurement.js'

export const lengthCatalog = /* @__PURE__ */ createLengthCatalog()

function createLengthCatalog() {
  const meter = physicalUnit('length.meter', 'length', 1, 'm', 'm', {
    prefixes: ['si'],
  })
  const prefixed = metricPrefixedUnits(meter, [
    'nano',
    'micro',
    'milli',
    'centi',
    'deci',
    'deca',
    'hecto',
    'kilo',
  ])
  return physicalCatalog(
    'length',
    { length: 1 },
    'length.meter',
    [
      meter,
      ...prefixed,
      physicalUnit(
        'length.inch',
        'length',
        internationalInchMeters,
        'in',
        '[in_i]',
        { source: nistUnits },
      ),
      physicalUnit(
        'length.foot',
        'length',
        internationalFootMeters,
        'ft',
        '[ft_i]',
        { source: nistInternationalFoot },
      ),
      physicalUnit(
        'length.yard',
        'length',
        internationalYardMeters,
        'yd',
        '[yd_i]',
        { source: nistUnits },
      ),
      physicalUnit(
        'length.mile',
        'length',
        internationalMileMeters,
        'mi',
        '[mi_i]',
        { source: nistInternationalFoot },
      ),
      physicalUnit(
        'length.nautical-mile',
        'length',
        nauticalMileMeters,
        'nmi',
        '[nmi_i]',
        { source: nistUnits },
      ),
      physicalUnit(
        'length.fathom',
        'length',
        multiplyExact(6, internationalFootMeters),
        'fth',
        '[fth_i]',
        { source: nistInternationalFoot },
      ),
      physicalUnit(
        'length.astronomical-unit',
        'length',
        '149597870700',
        'au',
        undefined,
        { source: iauResolution, note: 'IAU 2012 Resolution B2.' },
      ),
    ],
    [
      ['m', 'length.meter'],
      ...prefixedAliases(prefixed),
      ['in', 'length.inch'],
      ['ft', 'length.foot'],
      ['yd', 'length.yard'],
      ['mi', 'length.mile'],
      ['nmi', 'length.nautical-mile'],
      ['fth', 'length.fathom'],
      ['au', 'length.astronomical-unit'],
    ],
  )
}
