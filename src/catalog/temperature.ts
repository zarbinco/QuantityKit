import { multiplyExact, subtractExact } from '../numeric/arithmetic.js'
import type { NumericInput } from '../numeric/types.js'
import type { UnitDefinition } from '../registry/types.js'
import { defineCatalog } from './definition.js'
import { bipmSi, nistFactors } from './physical-factors.js'
import { physicalUnit } from './physical-measurement.js'

const fahrenheitScale = '5/9'
const celsiusOffset = '273.15'

export const temperatureCatalog = /* @__PURE__ */ createTemperatureCatalog()

function createTemperatureCatalog() {
  return defineCatalog({
    id: 'temperature',
    quantityKinds: [
      { id: 'absolute-temperature', dimension: { temperature: 1 } },
      { id: 'temperature-difference', dimension: { temperature: 1 } },
    ],
    groups: [
      {
        id: 'temperature',
        quantityKind: 'absolute-temperature',
        referenceUnit: 'temperature.kelvin',
        coherentFactor: 1,
        domain: { minimum: 0 },
      },
      {
        id: 'temperature-difference',
        quantityKind: 'temperature-difference',
        referenceUnit: 'temperature-difference.kelvin',
        coherentFactor: 1,
      },
    ],
    units: [
      physicalUnit('temperature.kelvin', 'absolute-temperature', 1, 'K', 'K', {
        group: 'temperature',
        prefixes: ['si'],
      }),
      absoluteScale(
        'temperature.celsius',
        '°C',
        'Cel',
        1,
        celsiusOffset,
        bipmSi,
      ),
      absoluteScale(
        'temperature.fahrenheit',
        '°F',
        '[degF]',
        fahrenheitScale,
        subtractExact(celsiusOffset, multiplyExact(32, fahrenheitScale)),
        nistFactors,
      ),
      physicalUnit(
        'temperature.rankine',
        'absolute-temperature',
        fahrenheitScale,
        '°R',
        '[degR]',
        { group: 'temperature', source: nistFactors },
      ),
      physicalUnit(
        'temperature-difference.kelvin',
        'temperature-difference',
        1,
        'ΔK',
        undefined,
        { prefixes: ['si'] },
      ),
      physicalUnit(
        'temperature-difference.celsius',
        'temperature-difference',
        1,
        'Δ°C',
      ),
      physicalUnit(
        'temperature-difference.fahrenheit',
        'temperature-difference',
        fahrenheitScale,
        'Δ°F',
        undefined,
        { source: nistFactors },
      ),
      physicalUnit(
        'temperature-difference.rankine',
        'temperature-difference',
        fahrenheitScale,
        'Δ°R',
        undefined,
        { source: nistFactors },
      ),
    ],
    aliases: [
      ['K', 'temperature.kelvin'],
      ['°C', 'temperature.celsius'],
      ['°F', 'temperature.fahrenheit'],
      ['°R', 'temperature.rankine'],
      ['ΔK', 'temperature-difference.kelvin'],
      ['Δ°C', 'temperature-difference.celsius'],
      ['Δ°F', 'temperature-difference.fahrenheit'],
      ['Δ°R', 'temperature-difference.rankine'],
    ],
  })
}

function absoluteScale(
  id: string,
  symbol: string,
  code: string,
  scale: NumericInput,
  offset: NumericInput,
  source: string,
): UnitDefinition {
  return {
    id,
    quantityKind: 'absolute-temperature',
    group: 'temperature',
    model: { type: 'affine', scale, offset },
    exactness: 'exact',
    symbol,
    standardCodes: [{ scheme: 'ucum', code }],
    provenance: { source },
  }
}
