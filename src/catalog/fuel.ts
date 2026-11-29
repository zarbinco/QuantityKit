import { divideExact, multiplyExact } from '../numeric/arithmetic.js'
import type { NumericInput } from '../numeric/types.js'
import { defineCatalog } from './definition.js'
import {
  imperialGallonCubicMeters,
  internationalMileMeters,
  nistFactors,
  usLiquidGallonCubicMeters,
} from './physical-factors.js'
import { physicalUnit } from './physical-measurement.js'

export const fuelCatalog = /* @__PURE__ */ createFuelCatalog()

function createFuelCatalog() {
  const customary = { source: nistFactors }
  return defineCatalog({
    id: 'fuel',
    quantityKinds: [
      { id: 'fuel-efficiency', dimension: { length: -2 } },
      { id: 'fuel-consumption', dimension: { length: 2 } },
    ],
    groups: [
      {
        id: 'fuel-efficiency',
        quantityKind: 'fuel-efficiency',
        referenceUnit: 'fuel-efficiency.kilometer-per-liter',
        coherentFactor: 1000000,
        domain: { minimum: 0 },
      },
      {
        id: 'fuel-consumption',
        quantityKind: 'fuel-consumption',
        referenceUnit: 'fuel-consumption.liter-per-100-kilometers',
        coherentFactor: '0.00000001',
        domain: { minimum: 0 },
      },
    ],
    units: [
      physicalUnit(
        'fuel-efficiency.kilometer-per-liter',
        'fuel-efficiency',
        1,
        'km/L',
        'km/L',
      ),
      physicalUnit(
        'fuel-efficiency.meter-per-liter',
        'fuel-efficiency',
        '0.001',
        'm/L',
        'm/L',
      ),
      physicalUnit(
        'fuel-efficiency.mile-per-us-liquid-gallon',
        'fuel-efficiency',
        milesPerGallonScale(usLiquidGallonCubicMeters),
        'mpg (US)',
        '[mi_i]/[gal_us]',
        customary,
      ),
      physicalUnit(
        'fuel-efficiency.mile-per-imperial-gallon',
        'fuel-efficiency',
        milesPerGallonScale(imperialGallonCubicMeters),
        'mpg (Imp)',
        '[mi_i]/[gal_br]',
        customary,
      ),
      physicalUnit(
        'fuel-consumption.liter-per-100-kilometers',
        'fuel-consumption',
        1,
        'L/100 km',
      ),
      physicalUnit(
        'fuel-consumption.liter-per-kilometer',
        'fuel-consumption',
        100,
        'L/km',
        'L/km',
      ),
    ],
    relationships: [
      {
        id: 'fuel-reciprocal',
        type: 'reciprocal',
        exactness: 'exact',
        sourceGroup: 'fuel-efficiency',
        targetGroup: 'fuel-consumption',
        factor: 100,
        reversible: true,
        provenance: {
          note: 'The declared kilometer-per-liter and liter-per-100-kilometers references multiply to 100.',
        },
      },
    ],
    aliases: [
      ['km/L', 'fuel-efficiency.kilometer-per-liter'],
      ['m/L', 'fuel-efficiency.meter-per-liter'],
      ['mpg (US)', 'fuel-efficiency.mile-per-us-liquid-gallon'],
      ['mpg (Imp)', 'fuel-efficiency.mile-per-imperial-gallon'],
      ['L/100 km', 'fuel-consumption.liter-per-100-kilometers'],
      ['L/100km', 'fuel-consumption.liter-per-100-kilometers'],
      ['L/km', 'fuel-consumption.liter-per-kilometer'],
    ],
  })
}

function milesPerGallonScale(gallonCubicMeters: NumericInput) {
  const mileKilometers = divideExact(internationalMileMeters, 1000)
  const gallonLiters = multiplyExact(gallonCubicMeters, 1000)
  return divideExact(mileKilometers, gallonLiters)
}
