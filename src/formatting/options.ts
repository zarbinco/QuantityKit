import { QuantityKitNumericError } from '../numeric/numeric-error.js'
import { parseNumber, readInputLocale } from '../numeric/parse.js'
import { readDecimalPlaces, readRoundingMode } from '../numeric/rounding.js'
import { readStandardCode } from '../registry/definitions.js'
import type { UnitReference } from '../registry/types.js'
import { isRecord } from '../registry/validation.js'
import {
  FORMATTING_LIMITS,
  QuantityKitFormattingError,
  type FormattingErrorCode,
} from './errors.js'
import type {
  DisplayPreferences,
  QuantityFormatOptions,
  ResolvedFormatOptions,
} from './types.js'

export const optionKeys = [
  'mode',
  'to',
  'units',
  'preference',
  'minimumUnit',
  'maximumUnit',
  'zeroUnit',
  'threshold',
  'showZeroParts',
  'numberStyle',
  'unitDisplay',
  'unitFallback',
  'numberingSystem',
  'grouping',
  'decimalPlaces',
  'roundingMode',
  'trailingZeros',
  'decimalStyle',
  'largeNumberPolicy',
  'fractionDisplay',
  'compactOverflow',
  'locale',
  'inputLocale',
  'relationship',
  'context',
] as const satisfies readonly (keyof QuantityFormatOptions)[]
const factoryKeys = [
  'kit',
  'registry',
  'unitLocalizer',
  'locale',
  'defaults',
  'preferences',
] as const
const one = /* @__PURE__ */ Object.freeze({ numerator: '1', denominator: '1' })

export function readSettings(
  input: unknown,
  allowed: readonly string[],
): Readonly<Record<string, unknown>> {
  if (input === undefined) return {}
  if (!isRecord(input))
    throw new QuantityKitFormattingError(
      'INVALID_FORMAT_OPTIONS',
      'Formatting configuration must be an object.',
    )
  const keys = Reflect.ownKeys(input)
  if (keys.length > allowed.length)
    throw new QuantityKitFormattingError(
      'INVALID_FORMAT_OPTIONS',
      'Unexpected formatting option.',
    )
  const settings: Record<string, unknown> = Object.create(null) as Record<
    string,
    unknown
  >
  for (const key of keys) {
    if (typeof key !== 'string' || !allowed.includes(key))
      throw new QuantityKitFormattingError(
        'INVALID_FORMAT_OPTIONS',
        'Unexpected formatting option.',
      )
    settings[key] = readProperty(input, key)
  }
  return settings
}

export function readFactorySettings(
  input: unknown,
): Readonly<Record<string, unknown>> {
  return readSettings(input, factoryKeys)
}

export function readDefaults(input: unknown): QuantityFormatOptions {
  const defaults = readSettings(input, optionKeys) as QuantityFormatOptions
  if (defaults.context !== undefined || defaults.relationship !== undefined) {
    throw combination('Set conversion context and relationship per quantity.')
  }
  const { units, to, minimumUnit, maximumUnit, zeroUnit, threshold } =
    resolveFormatOptions(defaults, true)
  return Object.freeze({
    ...defaults,
    ...(units === undefined ? {} : { units }),
    ...(to === undefined ? {} : { to }),
    ...(minimumUnit === undefined ? {} : { minimumUnit }),
    ...(maximumUnit === undefined ? {} : { maximumUnit }),
    ...(zeroUnit === undefined ? {} : { zeroUnit }),
    ...(defaults.threshold === undefined ? {} : { threshold }),
  })
}

export function readOperationOptions(
  defaults: QuantityFormatOptions,
  input: unknown,
  mode?: 'mixed',
): ResolvedFormatOptions {
  const supplied = readSettings(input, optionKeys) as QuantityFormatOptions
  if (
    mode !== undefined &&
    supplied.mode !== undefined &&
    supplied.mode !== mode
  ) {
    throw combination('Decomposition requires mixed mode.')
  }
  const inherited = { ...defaults }
  const selectedMode =
    mode ??
    (supplied.mode === undefined
      ? (defaults.mode ?? 'preserve')
      : supplied.mode)
  const style = supplied.numberStyle ?? defaults.numberStyle ?? 'digits'
  if (selectedMode !== 'target') delete inherited.to
  if (selectedMode !== 'auto' && selectedMode !== 'mixed') {
    delete inherited.units
    delete inherited.preference
    delete inherited.minimumUnit
    delete inherited.maximumUnit
    delete inherited.zeroUnit
  }
  if (supplied.units !== undefined) delete inherited.preference
  if (supplied.preference !== undefined) delete inherited.units
  if (selectedMode !== 'auto') delete inherited.threshold
  if (selectedMode !== 'mixed') delete inherited.showZeroParts
  if (style === 'words') {
    delete inherited.numberingSystem
    delete inherited.grouping
    delete inherited.fractionDisplay
  }
  if (style !== 'words' && style !== 'both') {
    delete inherited.decimalStyle
    delete inherited.largeNumberPolicy
  }
  if (style !== 'compact') delete inherited.compactOverflow
  else delete inherited.fractionDisplay
  return resolveFormatOptions({ ...inherited, ...supplied, mode: selectedMode })
}

function resolveFormatOptions(
  options: QuantityFormatOptions,
  defaults = false,
): ResolvedFormatOptions {
  const mode = choose(
    options.mode,
    ['preserve', 'target', 'auto', 'mixed'],
    'preserve',
    'mode',
    'INVALID_FORMAT_MODE',
  )
  const numberStyle = choose(
    options.numberStyle,
    ['digits', 'words', 'compact', 'both'],
    'digits',
    'numberStyle',
    'INVALID_NUMBER_STYLE',
  )
  const {
    to,
    minimumUnit,
    maximumUnit,
    zeroUnit,
    threshold,
    showZeroParts,
    preference,
    units,
  } = options
  if (mode === 'target' && to === undefined && !defaults) {
    throw new QuantityKitFormattingError(
      'TARGET_UNIT_REQUIRED',
      'Provide a destination unit in target mode.',
    )
  }
  if (
    mode !== 'target' &&
    (to !== undefined ||
      options.context !== undefined ||
      options.relationship !== undefined)
  )
    throw combination(
      'Destination units and conversion context require target mode.',
    )
  if (
    mode !== 'auto' &&
    mode !== 'mixed' &&
    [units, preference, minimumUnit, maximumUnit, zeroUnit].some(
      (value) => value !== undefined,
    )
  )
    throw combination('Display unit selections require auto or mixed mode.')
  if (units !== undefined && preference !== undefined)
    throw combination('Specify a unit list or a named preference.')
  if (mode !== 'mixed' && showZeroParts !== undefined)
    throw combination('Zero components are an option for mixed mode.')
  if (mode !== 'auto' && threshold !== undefined)
    throw combination('A unit selection threshold requires auto mode.')
  if (mode === 'mixed' && numberStyle === 'compact')
    throw combination('Compact numbers require a single display unit.')
  if (
    numberStyle === 'words' &&
    (options.numberingSystem !== undefined ||
      options.grouping !== undefined ||
      options.fractionDisplay !== undefined)
  )
    throw combination('Digit settings require numeric output.')
  if (
    numberStyle !== 'words' &&
    numberStyle !== 'both' &&
    (options.decimalStyle !== undefined ||
      options.largeNumberPolicy !== undefined)
  )
    throw combination('Spelling settings require written output.')
  if (numberStyle !== 'compact' && options.compactOverflow !== undefined)
    throw combination('Compact overflow requires compact number style.')
  if (numberStyle === 'compact' && options.fractionDisplay !== undefined)
    throw combination('Compact coefficients use decimal output.')
  if (options.decimalPlaces === undefined && options.roundingMode !== undefined)
    throw new QuantityKitNumericError(
      'INVALID_PRECISION',
      'A rounding mode requires explicit decimal places.',
    )
  if (
    options.locale !== undefined &&
    (typeof options.locale !== 'string' || options.locale.length > 255)
  )
    throw new QuantityKitFormattingError(
      'INVALID_FORMAT_OPTIONS',
      'Use a supported output locale identifier.',
    )

  const exactThreshold = threshold === undefined ? one : parseNumber(threshold)
  if (
    exactThreshold.numerator === '0' ||
    exactThreshold.numerator.startsWith('-')
  )
    throw new QuantityKitFormattingError(
      'INVALID_FORMAT_OPTIONS',
      'The selection threshold must be positive.',
    )
  const inputLocale = readInputLocale({ locale: options.inputLocale })
  return {
    ...options,
    ...(to === undefined ? {} : { to: readReference(to) }),
    ...(minimumUnit === undefined
      ? {}
      : { minimumUnit: readReference(minimumUnit) }),
    ...(maximumUnit === undefined
      ? {}
      : { maximumUnit: readReference(maximumUnit) }),
    ...(zeroUnit === undefined ? {} : { zeroUnit: readReference(zeroUnit) }),
    ...(units === undefined ? {} : { units: readChain(units) }),
    ...(preference === undefined
      ? {}
      : { preference: preferenceName(preference) }),
    mode,
    numberStyle,
    threshold: exactThreshold,
    ...(inputLocale === undefined ? {} : { inputLocale }),
    ...(options.decimalPlaces === undefined
      ? {}
      : { decimalPlaces: readDecimalPlaces(options.decimalPlaces) }),
    ...(options.roundingMode === undefined
      ? {}
      : { roundingMode: readRoundingMode(options.roundingMode) }),
    showZeroParts: booleanOption(showZeroParts, false),
    grouping: booleanOption(options.grouping, true),
    unitDisplay: choose(
      options.unitDisplay,
      ['long', 'short', 'symbol'],
      'long',
      'unitDisplay',
    ),
    unitFallback: choose(
      options.unitFallback,
      ['error', 'symbol', 'id'],
      'error',
      'unitFallback',
    ),
    numberingSystem: choose(
      options.numberingSystem,
      ['locale', 'latn', 'arabext', 'arab'],
      'locale',
      'numberingSystem',
    ),
    trailingZeros: choose(
      options.trailingZeros,
      ['trim', 'preserve'],
      'trim',
      'trailingZeros',
    ),
    decimalStyle: choose(
      options.decimalStyle,
      ['digits', 'natural', 'place-value'],
      'digits',
      'decimalStyle',
    ),
    largeNumberPolicy: choose(
      options.largeNumberPolicy,
      ['error', 'power-sum'],
      'error',
      'largeNumberPolicy',
    ),
    fractionDisplay: choose(
      options.fractionDisplay,
      ['decimal', 'ratio'],
      'decimal',
      'fractionDisplay',
    ),
    compactOverflow: choose(
      options.compactOverflow,
      ['error', 'standard'],
      'error',
      'compactOverflow',
    ),
  }
}

export function readPreferences(input: unknown): DisplayPreferences {
  if (input === undefined) return Object.freeze({})
  if (!isRecord(input))
    throw new QuantityKitFormattingError(
      'INVALID_FORMAT_OPTIONS',
      'Display preferences must be an object.',
    )
  const keys = Reflect.ownKeys(input)
  if (keys.length > FORMATTING_LIMITS.preferences)
    throw new QuantityKitFormattingError(
      'FORMATTING_LIMIT_EXCEEDED',
      `Use at most ${FORMATTING_LIMITS.preferences} custom display preferences.`,
    )
  return Object.freeze(
    Object.fromEntries(
      keys.map((key) => {
        const name = preferenceName(key)
        return [name, readChain(readProperty(input, name))]
      }),
    ),
  )
}

function readProperty(object: object, key: string): unknown {
  const property = Object.getOwnPropertyDescriptor(object, key)
  if (!property || !Object.prototype.hasOwnProperty.call(property, 'value'))
    throw new QuantityKitFormattingError(
      'INVALID_FORMAT_OPTIONS',
      'Formatting settings must be own data properties.',
    )
  return property.value
}

function readChain(input: unknown): readonly UnitReference[] {
  const length = Array.isArray(input)
    ? readProperty(input, 'length')
    : undefined
  if (typeof length !== 'number' || !Number.isSafeInteger(length) || length < 1)
    throw new QuantityKitFormattingError(
      'INVALID_DISPLAY_CHAIN',
      'Supply a nonempty display unit list.',
    )
  if (length > FORMATTING_LIMITS.units)
    throw new QuantityKitFormattingError(
      'FORMATTING_LIMIT_EXCEEDED',
      `Use at most ${FORMATTING_LIMITS.units} display units.`,
    )
  return Object.freeze(
    Array.from({ length }, (_, index) =>
      readReference(readProperty(input as object, String(index))),
    ),
  )
}

function readReference(input: unknown): UnitReference {
  if (
    typeof input === 'string' ||
    (typeof input === 'number' && Number.isSafeInteger(input))
  )
    return input
  return readStandardCode(input)
}

function preferenceName(value: unknown): string {
  if (
    typeof value === 'string' &&
    value.length <= 64 &&
    /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(value)
  )
    return value
  throw new QuantityKitFormattingError(
    'INVALID_FORMAT_OPTIONS',
    'Use a lowercase display preference identifier.',
  )
}

function booleanOption(value: unknown, fallback: boolean): boolean {
  if (value === undefined) return fallback
  if (typeof value === 'boolean') return value
  throw new QuantityKitFormattingError(
    'INVALID_FORMAT_OPTIONS',
    'Use a boolean for grouping and zero-component settings.',
  )
}

function choose<T extends string>(
  value: unknown,
  candidates: readonly T[],
  fallback: T,
  label: string,
  code: FormattingErrorCode = 'INVALID_FORMAT_OPTIONS',
): T {
  if (value === undefined) return fallback
  const choice = candidates.find((candidate) => candidate === value)
  if (choice === undefined)
    throw new QuantityKitFormattingError(
      code,
      `Choose a supported ${label} setting.`,
    )
  return choice
}

function combination(message: string): QuantityKitFormattingError {
  return new QuantityKitFormattingError(
    'UNSUPPORTED_FORMAT_COMBINATION',
    message,
  )
}
