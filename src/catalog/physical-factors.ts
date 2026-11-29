import { multiplyExact } from '../numeric/arithmetic.js'
import type { NumericInput } from '../numeric/types.js'

export const bipmSi = 'https://www.bipm.org/en/si-brochure-9'
export const nistUnits =
  'https://www.nist.gov/pml/owm/nist-handbook-44-current-edition'
export const nistFactors =
  'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9'
export const nistInternationalFoot =
  'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors'
export const imperialMeasures =
  'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1'
export const ucumSpecification = 'https://ucum.org/ucum'
export const iauResolution =
  'https://www.iau.org/static/resolutions/IAU2012_English.pdf'
export const petroleumGlossary =
  'https://www.eia.gov/dnav/pet/tbldefs/pet_crd_crpdn_tbldef2.asp'
export const australianMetricCup =
  'https://www.abs.gov.au/ausstats/abs%40.nsf/Lookup/by%20Subject/4363.0~2017-18~Main%20Features~Sugar%20sweetened%20and%20diet%20drink%20consumption~43'

export const poundKg = '0.45359237'
export const internationalInchMeters = '0.0254'
export const internationalFootMeters = '0.3048'
export const internationalYardMeters = '0.9144'
export const internationalMileMeters = '1609.344'
export const nauticalMileMeters = '1852'
export const standardGravityMetersPerSecondSquared = '9.80665'

export const imperialGallonCubicMeters = '0.00454609'
export const usLiquidGallonCubicMeters = /* @__PURE__ */ usLiquidGallon()

function usLiquidGallon() {
  return multiplyExact(231, cubed(internationalInchMeters))
}

export function squared(value: NumericInput) {
  return multiplyExact(value, value)
}

export function cubed(value: NumericInput) {
  return multiplyExact(squared(value), value)
}
