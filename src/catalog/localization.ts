import { currencyUnitNames } from './names/currency.js'
import { engineeringUnitNames } from './names/engineering.js'
import { physicalUnitNames } from './names/physical.js'
import {
  buildUnitLocalizer,
  type UnitLocalizationDefinition,
  type UnitLocalizer,
  type UnitNameOptions,
  type UnitLocalization,
} from './unit-localizer.js'

export { QuantityKitLocalizationError } from './unit-localizer.js'
export type {
  UnitLocalization,
  UnitLocalizationDefinition,
  UnitLocalizationErrorCode,
  UnitLocalizer,
  UnitNameDisplay,
  UnitNameFallback,
  UnitNameForms,
  UnitNameOptions,
} from './unit-localizer.js'

export function createUnitLocalizer(
  definitions?: readonly UnitLocalizationDefinition[],
): UnitLocalizer {
  return buildUnitLocalizer(
    [physicalUnitNames, engineeringUnitNames, currencyUnitNames],
    definitions,
  )
}

const standard = /* @__PURE__ */ createUnitLocalizer()

export function getUnitLocalization(
  unit: string,
  locale?: string,
): UnitLocalization | undefined {
  return standard.getUnitLocalization(unit, locale)
}

export function getUnitName(unit: string, options?: UnitNameOptions): string {
  return standard.getUnitName(unit, options)
}
