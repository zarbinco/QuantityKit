import { getUnitLocalization, getUnitName } from '../catalog/localization.js'
import { buildQuantityFormatter } from './formatter.js'
import type { QuantityFormatter, QuantityFormatterOptions } from './types.js'

const standardLocalizer = /* @__PURE__ */ Object.freeze({
  getUnitLocalization,
  getUnitName,
})

export function createQuantityFormatter(
  options: QuantityFormatterOptions,
): QuantityFormatter {
  return buildQuantityFormatter(options, standardLocalizer)
}

export { createCustomQuantityFormatter } from './formatter.js'
export {
  FORMATTING_LIMITS,
  QuantityKitFormattingError,
  type FormattingErrorCode,
} from './errors.js'
export { STANDARD_DISPLAY_PREFERENCES } from './preferences.js'
export type {
  CompactScale,
  DisplayPreferences,
  NumberingSystem,
  QuantityComponent,
  QuantityDecomposition,
  QuantityDisplayPart,
  QuantityFormatOptions,
  QuantityFormatter,
  QuantityFormatterOptions,
  QuantityFormatResult,
  QuantityInspectionResult,
  QuantityMode,
  QuantityNumberStyle,
} from './types.js'
