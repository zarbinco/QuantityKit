import { divideExact } from '../numeric/arithmetic.js'
import {
  internationalFootMeters,
  internationalMileMeters,
  nauticalMileMeters,
  nistFactors,
} from './physical-factors.js'
import {
  metricScale,
  physicalCatalog,
  physicalUnit,
} from './physical-measurement.js'

export const speedCatalog = /* @__PURE__ */ createSpeedCatalog()

function createSpeedCatalog() {
  const customary = { source: nistFactors }
  return physicalCatalog(
    'speed',
    { length: 1, time: -1 },
    'speed.meter-per-second',
    [
      physicalUnit('speed.meter-per-second', 'speed', 1, 'm/s', 'm/s'),
      physicalUnit(
        'speed.kilometer-per-hour',
        'speed',
        divideExact(metricScale('kilo'), 3600),
        'km/h',
        'km/h',
      ),
      physicalUnit(
        'speed.kilometer-per-second',
        'speed',
        metricScale('kilo'),
        'km/s',
        'km/s',
      ),
      physicalUnit(
        'speed.centimeter-per-second',
        'speed',
        metricScale('centi'),
        'cm/s',
        'cm/s',
      ),
      physicalUnit(
        'speed.foot-per-second',
        'speed',
        internationalFootMeters,
        'ft/s',
        '[ft_i]/s',
        customary,
      ),
      physicalUnit(
        'speed.mile-per-hour',
        'speed',
        divideExact(internationalMileMeters, 3600),
        'mph',
        '[mi_i]/h',
        customary,
      ),
      physicalUnit(
        'speed.knot',
        'speed',
        divideExact(nauticalMileMeters, 3600),
        'kn',
        '[kn_i]',
        customary,
      ),
    ],
    [
      ['m/s', 'speed.meter-per-second'],
      ['km/h', 'speed.kilometer-per-hour'],
      ['km/s', 'speed.kilometer-per-second'],
      ['cm/s', 'speed.centimeter-per-second'],
      ['ft/s', 'speed.foot-per-second'],
      ['mph', 'speed.mile-per-hour'],
      ['mi/h', 'speed.mile-per-hour'],
      ['kn', 'speed.knot'],
    ],
  )
}
