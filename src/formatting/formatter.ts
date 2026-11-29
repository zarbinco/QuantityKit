import {
  QuantityKitLocalizationError,
  type UnitLocalizer,
} from '../catalog/unit-localizer.js'
import { QuantityKitConversionError } from '../conversion/errors.js'
import {
  createQuantityKit,
  isConfiguredQuantityKit,
} from '../core/create-quantity-kit.js'
import type { LocaleDefinition } from '../locales/types.js'
import { QuantityKitNumericError } from '../numeric/numeric-error.js'
import {
  inspectRationalInput,
  requireCompleteNumericInput,
} from '../numeric/parse.js'
import { toExactValue } from '../numeric/rational.js'
import type { UnitReference } from '../registry/types.js'
import { requireUnitRegistry } from '../registry/registry.js'
import { resolveSpellingLocale } from '../spelling/spelling.js'
import { QuantityKitSpellingError } from '../spelling/spelling-error.js'
import { QuantityKitFormattingError } from './errors.js'
import {
  readDefaults,
  readFactorySettings,
  readOperationOptions,
  readPreferences,
  readSettings,
} from './options.js'
import { STANDARD_DISPLAY_PREFERENCES } from './preferences.js'
import { prepareDisplayValue, singleUnitPlan } from './precision.js'
import { renderDisplay } from './render.js'
import { createDisplayPlan } from './selection.js'
import type {
  DisplayPlan,
  QuantityFormatter,
  QuantityFormatterOptions,
  QuantityFormatResult,
  ResolvedFormatOptions,
} from './types.js'

type ValidInput = Extract<
  ReturnType<typeof inspectRationalInput>,
  { status: 'valid' }
>

export function createCustomQuantityFormatter(
  options: QuantityFormatterOptions & { readonly unitLocalizer: UnitLocalizer },
): QuantityFormatter {
  return buildQuantityFormatter(options)
}

export function buildQuantityFormatter(
  input: unknown,
  fallbackLocalizer?: UnitLocalizer,
): QuantityFormatter {
  const configuration = readFactorySettings(input)
  const { kit: suppliedKit, registry, unitLocalizer, locale } = configuration
  if ((suppliedKit === undefined) === (registry === undefined))
    throw invalidOptions(
      'Supply one configured QuantityKit instance or one unit registry.',
    )
  if (suppliedKit !== undefined && !isConfiguredQuantityKit(suppliedKit))
    throw invalidOptions(
      'Supply a QuantityKit instance created with createQuantityKit.',
    )
  const kit =
    suppliedKit ??
    createQuantityKit({ registry: requireUnitRegistry(registry) })
  const defaults = readDefaults(configuration.defaults)
  const defaultLocale = readLocaleOption(locale)
  resolveSpellingLocale(kit, defaults.locale ?? defaultLocale)
  const preferences = readPreferences(configuration.preferences)
  const localizer =
    unitLocalizer === undefined
      ? fallbackLocalizer
      : readLocalizer(unitLocalizer)
  if (localizer === undefined)
    throw invalidOptions('Supply a unit localizer for custom formatting.')
  const names = localizer

  function parse(input: unknown, options: ResolvedFormatOptions) {
    return inspectRationalInput(
      input,
      options.inputLocale === undefined
        ? undefined
        : { locale: options.inputLocale },
    )
  }

  function plan(
    parsed: ValidInput,
    reference: UnitReference,
    options: ResolvedFormatOptions,
    output: LocaleDefinition,
  ): DisplayPlan {
    const value = toExactValue(parsed.value)
    const source = kit.resolveUnit(reference)
    const prepare = (
      exact: typeof value,
      _unit: typeof source,
      retainWritten: boolean,
    ) =>
      prepareDisplayValue(
        exact,
        options,
        output,
        retainWritten ? parsed.metadata : undefined,
      )
    if (options.mode === 'auto' || options.mode === 'mixed') {
      const preference =
        options.preference ??
        (source.group === 'digital-storage' ? 'digital-decimal' : source.group)
      const units =
        options.units ??
        lookup(preferences, preference) ??
        lookup(STANDARD_DISPLAY_PREFERENCES, preference)
      if (units === undefined)
        throw new QuantityKitFormattingError(
          'MISSING_DISPLAY_PREFERENCE',
          'Choose compatible display units or a named display preference.',
        )
      return createDisplayPlan(kit, value, source, options, units, prepare)
    }
    const conversion = kit.convert(value, source.id, options.to ?? source.id, {
      ...(options.relationship === undefined
        ? {}
        : { relationship: options.relationship }),
      ...(options.context === undefined ? {} : { context: options.context }),
    })
    const target =
      conversion.to === source.id ? source : kit.resolveUnit(conversion.to)
    return singleUnitPlan(
      conversion,
      target,
      prepare(conversion.value, target, conversion.model === 'identity'),
    )
  }

  function finish(
    parsed: ValidInput,
    unit: UnitReference,
    options: ResolvedFormatOptions,
    output: LocaleDefinition,
  ): QuantityFormatResult {
    const calculated = plan(parsed, unit, options, output)
    return Object.freeze({
      conversion: calculated.conversion,
      displayed: calculated.displayed,
      sign: calculated.sign,
      changedByRounding: calculated.changedByRounding,
      mode: options.mode,
      numberStyle: options.numberStyle,
      locale: output.locale,
      direction: output.direction,
      ...renderDisplay(calculated, output, names, options),
    })
  }

  const formatQuantityDetailed: QuantityFormatter['formatQuantityDetailed'] = (
    value,
    unit,
    settings,
  ) => {
    const options = readOperationOptions(defaults, settings)
    const output = resolveSpellingLocale(kit, options.locale ?? defaultLocale)
    return finish(
      requireCompleteNumericInput(parse(value, options)),
      unit,
      options,
      output,
    )
  }

  return Object.freeze<QuantityFormatter>({
    formatQuantity: (value, unit, settings) =>
      formatQuantityDetailed(value, unit, settings).text,
    formatQuantityDetailed,
    inspectQuantity(value, unit, settings) {
      const options = readOperationOptions(defaults, settings)
      const output = resolveSpellingLocale(kit, options.locale ?? defaultLocale)
      const parsed = parse(value, options)
      if (parsed.status !== 'valid') return Object.freeze(parsed)
      try {
        return Object.freeze({
          status: 'valid',
          result: finish(parsed, unit, options, output),
        })
      } catch (error) {
        if (!isDisplayFailure(error)) throw error
        return Object.freeze({
          status: 'invalid',
          code: error.code,
          message: error.message,
        })
      }
    },
    decomposeQuantity(value, unit, settings) {
      const options = readOperationOptions(defaults, settings, 'mixed')
      const output = resolveSpellingLocale(kit, options.locale ?? defaultLocale)
      const calculated = plan(
        requireCompleteNumericInput(parse(value, options)),
        unit,
        options,
        output,
      )
      return Object.freeze({
        conversion: calculated.conversion,
        displayed: calculated.displayed,
        sign: calculated.sign,
        changedByRounding: calculated.changedByRounding,
        displayParts: Object.freeze(
          calculated.parts.map(({ unit, value }) =>
            Object.freeze({ unit: unit.id, value }),
          ),
        ),
      })
    },
  })
}

function lookup<T>(
  values: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.prototype.hasOwnProperty.call(values, key)
    ? values[key]
    : undefined
}

function readLocalizer(input: unknown): UnitLocalizer {
  const { getUnitLocalization, getUnitName } = readSettings(input, [
    'getUnitLocalization',
    'getUnitName',
  ])
  if (
    typeof getUnitLocalization !== 'function' ||
    typeof getUnitName !== 'function'
  )
    throw invalidOptions(
      'A unit localizer must supply name and localization operations.',
    )
  return Object.freeze({ getUnitName, getUnitLocalization }) as UnitLocalizer
}

function readLocaleOption(value: unknown): string | undefined {
  if (value === undefined || (typeof value === 'string' && value.length <= 255))
    return value
  throw invalidOptions('Use a supported output locale identifier.')
}

function invalidOptions(message: string): QuantityKitFormattingError {
  return new QuantityKitFormattingError('INVALID_FORMAT_OPTIONS', message)
}

function isDisplayFailure(
  error: unknown,
): error is
  | QuantityKitFormattingError
  | QuantityKitConversionError
  | QuantityKitNumericError
  | QuantityKitLocalizationError
  | QuantityKitSpellingError {
  return (
    error instanceof QuantityKitFormattingError ||
    error instanceof QuantityKitConversionError ||
    error instanceof QuantityKitNumericError ||
    (error instanceof QuantityKitLocalizationError &&
      error.code === 'MISSING_UNIT_LOCALIZATION') ||
    (error instanceof QuantityKitSpellingError &&
      (error.code === 'SPELLING_OUTPUT_LIMIT_EXCEEDED' ||
        error.code === 'UNSUPPORTED_SPELLING_RANGE'))
  )
}
