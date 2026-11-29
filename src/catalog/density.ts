import { divideExact } from '../numeric/arithmetic.js'
import { defineCatalog } from './definition.js'
import { massCatalog } from './mass.js'
import {
  cubed,
  imperialGallonCubicMeters,
  internationalFootMeters,
  nistFactors,
  poundKg,
  usLiquidGallonCubicMeters,
} from './physical-factors.js'
import { physicalCatalog, physicalUnit } from './physical-measurement.js'
import { volumeCatalog } from './volume.js'

export const densityCatalog = /* @__PURE__ */ createDensityCatalog()
export const densityBridgeCatalog = /* @__PURE__ */ createDensityBridgeCatalog()

function createDensityCatalog() {
  const customary = { source: nistFactors }
  return physicalCatalog(
    'density',
    { mass: 1, length: -3 },
    'density.kilogram-per-cubic-meter',
    [
      physicalUnit(
        'density.kilogram-per-cubic-meter',
        'density',
        1,
        'kg/m³',
        'kg/m3',
      ),
      physicalUnit(
        'density.gram-per-cubic-centimeter',
        'density',
        1000,
        'g/cm³',
        'g/cm3',
      ),
      physicalUnit(
        'density.gram-per-milliliter',
        'density',
        1000,
        'g/mL',
        'g/mL',
      ),
      physicalUnit('density.gram-per-liter', 'density', 1, 'g/L', 'g/L'),
      physicalUnit(
        'density.kilogram-per-liter',
        'density',
        1000,
        'kg/L',
        'kg/L',
      ),
      physicalUnit(
        'density.pound-per-cubic-foot',
        'density',
        divideExact(poundKg, cubed(internationalFootMeters)),
        'lb/ft³',
        '[lb_av]/[ft_i]3',
        customary,
      ),
      physicalUnit(
        'density.pound-per-us-liquid-gallon',
        'density',
        divideExact(poundKg, usLiquidGallonCubicMeters),
        'lb/US gal',
        '[lb_av]/[gal_us]',
        customary,
      ),
      physicalUnit(
        'density.pound-per-imperial-gallon',
        'density',
        divideExact(poundKg, imperialGallonCubicMeters),
        'lb/Imp gal',
        '[lb_av]/[gal_br]',
        customary,
      ),
    ],
    [
      ['kg/m³', 'density.kilogram-per-cubic-meter'],
      ['kg/m3', 'density.kilogram-per-cubic-meter'],
      ['g/cm³', 'density.gram-per-cubic-centimeter'],
      ['g/mL', 'density.gram-per-milliliter'],
      ['g/L', 'density.gram-per-liter'],
      ['kg/L', 'density.kilogram-per-liter'],
      ['lb/ft³', 'density.pound-per-cubic-foot'],
      ['lb/US gal', 'density.pound-per-us-liquid-gallon'],
      ['lb/Imp gal', 'density.pound-per-imperial-gallon'],
    ],
  )
}

function createDensityBridgeCatalog() {
  return defineCatalog({
    id: 'density-bridge',
    dependencies: [massCatalog, volumeCatalog, densityCatalog],
    relationships: [
      {
        id: 'mass-volume-density',
        type: 'contextual',
        exactness: 'exact',
        sourceGroup: 'mass',
        targetGroup: 'volume',
        parameter: {
          name: 'density',
          unit: 'density.kilogram-per-cubic-meter',
          positive: true,
        },
        operation: 'divide',
        reversible: true,
        sourceDomain: { minimum: 0 },
        targetDomain: { minimum: 0 },
        provenance: {
          source: nistFactors,
          note: 'Volume equals mass divided by caller-provided density.',
        },
      },
    ],
  })
}
