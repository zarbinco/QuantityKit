import { multiplyExact } from '../numeric/arithmetic.js'
import {
  internationalFootMeters,
  internationalInchMeters,
  internationalMileMeters,
  internationalYardMeters,
  nistInternationalFoot,
  nistUnits,
  squared,
  ucumSpecification,
} from './physical-factors.js'
import {
  metricScale,
  physicalCatalog,
  physicalUnit,
} from './physical-measurement.js'

export const areaCatalog = /* @__PURE__ */ createAreaCatalog()

function createAreaCatalog() {
  return physicalCatalog(
    'area',
    { length: 2 },
    'area.square-meter',
    [
      physicalUnit('area.square-meter', 'area', 1, 'm²', 'm2'),
      physicalUnit(
        'area.square-micrometer',
        'area',
        squared(metricScale('micro')),
        'μm²',
        'um2',
      ),
      physicalUnit(
        'area.square-millimeter',
        'area',
        squared(metricScale('milli')),
        'mm²',
        'mm2',
      ),
      physicalUnit(
        'area.square-centimeter',
        'area',
        squared(metricScale('centi')),
        'cm²',
        'cm2',
      ),
      physicalUnit(
        'area.square-decimeter',
        'area',
        squared(metricScale('deci')),
        'dm²',
        'dm2',
      ),
      physicalUnit(
        'area.square-kilometer',
        'area',
        squared(metricScale('kilo')),
        'km²',
        'km2',
      ),
      physicalUnit('area.hectare', 'area', 10000, 'ha', 'har'),
      physicalUnit('area.are', 'area', 100, 'a', 'ar', {
        source: ucumSpecification,
      }),
      physicalUnit(
        'area.square-inch',
        'area',
        squared(internationalInchMeters),
        'in²',
        '[sin_i]',
        { source: nistUnits },
      ),
      physicalUnit(
        'area.square-foot',
        'area',
        squared(internationalFootMeters),
        'ft²',
        '[sft_i]',
        { source: nistInternationalFoot },
      ),
      physicalUnit(
        'area.square-yard',
        'area',
        squared(internationalYardMeters),
        'yd²',
        '[syd_i]',
        { source: nistUnits },
      ),
      physicalUnit(
        'area.square-mile',
        'area',
        squared(internationalMileMeters),
        'mi²',
        '[mi_i]2',
        { source: nistInternationalFoot },
      ),
      physicalUnit(
        'area.acre',
        'area',
        multiplyExact(43560, squared(internationalFootMeters)),
        'ac',
        undefined,
        {
          source: nistInternationalFoot,
          note: 'Based on the international foot.',
        },
      ),
    ],
    [
      ['m²', 'area.square-meter'],
      ['m2', 'area.square-meter'],
      ['mm²', 'area.square-millimeter'],
      ['cm²', 'area.square-centimeter'],
      ['dm²', 'area.square-decimeter'],
      ['km²', 'area.square-kilometer'],
      ['mm2', 'area.square-millimeter'],
      ['cm2', 'area.square-centimeter'],
      ['dm2', 'area.square-decimeter'],
      ['km2', 'area.square-kilometer'],
      ['μm²', 'area.square-micrometer'],
      ['ha', 'area.hectare'],
      ['in²', 'area.square-inch'],
      ['ft²', 'area.square-foot'],
      ['yd²', 'area.square-yard'],
      ['mi²', 'area.square-mile'],
      ['ac', 'area.acre'],
    ],
  )
}
