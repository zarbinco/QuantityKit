import { divideExact, multiplyExact } from '../numeric/arithmetic.js'
import {
  imperialMeasures,
  nistUnits,
  poundKg,
  ucumSpecification,
} from './physical-factors.js'
import {
  metricPrefixedUnits,
  physicalCatalog,
  physicalUnit,
  prefixedAliases,
} from './physical-measurement.js'

export const massCatalog = /* @__PURE__ */ createMassCatalog()

function createMassCatalog() {
  const gram = physicalUnit('mass.gram', 'mass', '0.001', 'g', 'g', {
    prefixes: ['si'],
  })
  const prefixed = metricPrefixedUnits(gram, [
    'nano',
    'micro',
    'milli',
    'centi',
    'deci',
    'deca',
    'hecto',
    'mega',
  ])
  const grain = '0.00006479891'
  return physicalCatalog(
    'mass',
    { mass: 1 },
    'mass.kilogram',
    [
      physicalUnit('mass.kilogram', 'mass', 1, 'kg', 'kg', { prefixed: true }),
      gram,
      ...prefixed,
      physicalUnit('mass.tonne', 'mass', 1000, 't', 't'),
      physicalUnit('mass.metric-carat', 'mass', '0.0002', 'ct', '[car_m]', {
        source: ucumSpecification,
      }),
      physicalUnit('mass.grain', 'mass', grain, 'gr', '[gr]', {
        source: nistUnits,
      }),
      physicalUnit(
        'mass.avoirdupois-ounce',
        'mass',
        divideExact(poundKg, 16),
        'oz',
        '[oz_av]',
        { source: nistUnits },
      ),
      physicalUnit('mass.pound', 'mass', poundKg, 'lb', '[lb_av]', {
        source: nistUnits,
      }),
      physicalUnit(
        'mass.stone',
        'mass',
        multiplyExact(poundKg, 14),
        'st',
        '[stone_av]',
        { source: imperialMeasures },
      ),
      physicalUnit(
        'mass.us-short-hundredweight',
        'mass',
        multiplyExact(poundKg, 100),
        'cwt (US)',
        '[scwt_av]',
        { source: nistUnits },
      ),
      physicalUnit(
        'mass.imperial-long-hundredweight',
        'mass',
        multiplyExact(poundKg, 112),
        'cwt (Imp)',
        '[lcwt_av]',
        { source: imperialMeasures },
      ),
      physicalUnit(
        'mass.us-short-ton',
        'mass',
        multiplyExact(poundKg, 2000),
        'ton (US)',
        '[ston_av]',
        { source: nistUnits },
      ),
      physicalUnit(
        'mass.imperial-long-ton',
        'mass',
        multiplyExact(poundKg, 2240),
        'ton (Imp)',
        '[lton_av]',
        { source: imperialMeasures },
      ),
      physicalUnit(
        'mass.troy-ounce',
        'mass',
        multiplyExact(grain, 480),
        'oz t',
        '[oz_tr]',
        { source: nistUnits },
      ),
      physicalUnit(
        'mass.troy-pound',
        'mass',
        multiplyExact(grain, 5760),
        'lb t',
        '[lb_tr]',
        { source: ucumSpecification },
      ),
    ],
    [
      ['kg', 'mass.kilogram'],
      ['g', 'mass.gram'],
      ...prefixedAliases(prefixed),
      ['t', 'mass.tonne'],
      ['gr', 'mass.grain'],
      ['lb', 'mass.pound'],
      ['st', 'mass.stone'],
      ['oz t', 'mass.troy-ounce'],
      ['lb t', 'mass.troy-pound'],
    ],
  )
}
