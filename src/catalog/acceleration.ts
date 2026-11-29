import {
  internationalFootMeters,
  nistFactors,
  standardGravityMetersPerSecondSquared,
} from './physical-factors.js'
import {
  metricScale,
  physicalCatalog,
  physicalUnit,
} from './physical-measurement.js'

export const accelerationCatalog = /* @__PURE__ */ createAccelerationCatalog()

function createAccelerationCatalog() {
  const customary = { source: nistFactors }
  return physicalCatalog(
    'acceleration',
    { length: 1, time: -2 },
    'acceleration.meter-per-second-squared',
    [
      physicalUnit(
        'acceleration.meter-per-second-squared',
        'acceleration',
        1,
        'm/s²',
        'm/s2',
      ),
      physicalUnit(
        'acceleration.centimeter-per-second-squared',
        'acceleration',
        metricScale('centi'),
        'cm/s²',
        'cm/s2',
      ),
      physicalUnit(
        'acceleration.foot-per-second-squared',
        'acceleration',
        internationalFootMeters,
        'ft/s²',
        '[ft_i]/s2',
        customary,
      ),
      physicalUnit(
        'acceleration.gal',
        'acceleration',
        metricScale('centi'),
        'Gal',
        'Gal',
        customary,
      ),
      physicalUnit(
        'acceleration.standard-gravity',
        'acceleration',
        standardGravityMetersPerSecondSquared,
        'gₙ',
        '[g]',
        { source: nistFactors, note: 'Defined standard gravity.' },
      ),
    ],
    [
      ['m/s²', 'acceleration.meter-per-second-squared'],
      ['m/s2', 'acceleration.meter-per-second-squared'],
      ['cm/s²', 'acceleration.centimeter-per-second-squared'],
      ['ft/s²', 'acceleration.foot-per-second-squared'],
      ['Gal', 'acceleration.gal'],
      ['gₙ', 'acceleration.standard-gravity'],
    ],
  )
}
