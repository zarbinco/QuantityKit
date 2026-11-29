import {
  FORMATTING_LIMITS,
  QuantityKitFormattingError,
} from '../../formatting/errors.js'
import { optionKeys as formatOptionKeys } from '../../formatting/options.js'
import type {
  QuantityFormatOptions,
  QuantityNumberStyle,
} from '../../formatting/types.js'
import { UNIT_LIMITS } from '../../registry/limits.js'
import type { ConversionSettings } from '../../registry/types.js'
import { isRecord } from '../../registry/validation.js'
import type { SpellNumberOptions } from '../../spelling/types.js'

export type FormatPreset =
  | { readonly key: 'numberStyle'; readonly value: QuantityNumberStyle }
  | { readonly key: 'mode'; readonly value: 'auto' | 'mixed' }

type PropertyProjection = (key: PropertyKey, value: unknown) => unknown

const spellingKeys = [
  'locale',
  'inputLocale',
  'decimalStyle',
  'decimalPlaces',
  'roundingMode',
  'trailingZeros',
  'largeNumberPolicy',
] as const satisfies readonly (keyof SpellNumberOptions)[]
const conversionKeys = [
  'inputLocale',
  'relationship',
  'context',
] as const satisfies readonly (keyof ConversionSettings)[]

export function projectNumeric<Input>(input: Input): Input {
  if (!isRecord(input)) return input
  const prototype = Object.getPrototypeOf(input)
  // The numeric reader accepts plain records, including records from another realm.
  if (prototype !== null && Object.getPrototypeOf(prototype) !== null)
    return input
  return projectProperties(input, ['numerator', 'denominator']) as Input
}

export function projectReference<Input>(input: Input): Input {
  return projectProperties(input, ['scheme', 'code']) as Input
}

export function projectSpellingOptions(
  options: SpellNumberOptions | undefined,
): SpellNumberOptions | undefined {
  return projectProperties(options, spellingKeys) as
    SpellNumberOptions | undefined
}

export function projectConversionOptions(
  options: ConversionSettings | undefined,
): ConversionSettings | undefined {
  return projectProperties(options, conversionKeys, projectOption) as
    ConversionSettings | undefined
}

export function projectFormatOptions(
  options: QuantityFormatOptions | undefined,
  preset?: FormatPreset,
): QuantityFormatOptions | undefined {
  if (options === undefined)
    return preset === undefined ? undefined : { [preset.key]: preset.value }
  if (!isRecord(options)) return options
  // Key enumeration tracks additions and removals on the reactive options object.
  const keys = Reflect.ownKeys(options)
  if (
    keys.length > formatOptionKeys.length ||
    keys.some(
      (key) => !(formatOptionKeys as readonly PropertyKey[]).includes(key),
    )
  )
    return options

  const projected = projectProperties(
    options,
    keys,
    projectOption,
  ) as QuantityFormatOptions
  if (preset === undefined) return projected
  const descriptor = Object.getOwnPropertyDescriptor(projected, preset.key)
  if (descriptor !== undefined) {
    if (!isDataProperty(descriptor)) return projected
    if (descriptor.value !== undefined && descriptor.value !== preset.value) {
      throw new QuantityKitFormattingError(
        'UNSUPPORTED_FORMAT_COMBINATION',
        `This Alpine quantity method fixes ${preset.key} to ${preset.value}.`,
      )
    }
  }
  Object.defineProperty(projected, preset.key, {
    value: preset.value,
    enumerable: true,
  })
  return projected
}

function projectOption(key: PropertyKey, value: unknown): unknown {
  switch (key) {
    case 'to':
    case 'minimumUnit':
    case 'maximumUnit':
    case 'zeroUnit':
      return projectReference(value)
    case 'units':
      return projectList(value, FORMATTING_LIMITS.units, projectReference)
    case 'threshold':
      return projectNumeric(value)
    case 'context':
      return projectProperties(
        value,
        ['relationship', 'parameters'],
        (property, entry) =>
          property === 'parameters'
            ? projectList(
                entry,
                UNIT_LIMITS.contextParameters,
                projectContextParameter,
              )
            : entry,
      )
    default:
      return value
  }
}

function projectContextParameter(input: unknown): unknown {
  return projectProperties(
    input,
    ['name', 'value', 'unit', 'exactness', 'provenance'],
    (key, value) => {
      switch (key) {
        case 'value':
          return projectNumeric(value)
        case 'unit':
          return projectReference(value)
        case 'provenance':
          return projectProperties(value, [
            'source',
            'version',
            'effectiveAt',
            'note',
          ])
        default:
          return value
      }
    },
  )
}

function projectList(
  input: unknown,
  limit: number,
  project: (value: unknown) => unknown,
): unknown {
  if (!Array.isArray(input)) return input
  const size = Object.getOwnPropertyDescriptor(input, 'length')
  const length: unknown = Reflect.get(input, 'length')
  if (
    typeof length !== 'number' ||
    !Number.isSafeInteger(length) ||
    length !== size?.value ||
    length < 0 ||
    length > limit
  )
    return input

  const projected = new Array<unknown>(length)
  for (let index = 0; index < length; index++) {
    copyProperty(input, projected, String(index), (_key, value) =>
      project(value),
    )
  }
  return projected
}

function projectProperties(
  input: unknown,
  keys: readonly PropertyKey[],
  project?: PropertyProjection,
): unknown {
  if (!isRecord(input)) return input
  const projected: object = Object.create(null) as object
  for (const key of keys) copyProperty(input, projected, key, project)
  return projected
}

function copyProperty(
  input: object,
  projected: object,
  key: PropertyKey,
  project: PropertyProjection | undefined,
): void {
  const descriptor = Object.getOwnPropertyDescriptor(input, key)
  if (descriptor === undefined) {
    // A later insertion can complete a partial reactive value or list.
    Reflect.has(input, key)
    return
  }
  if (!isDataProperty(descriptor)) {
    Object.defineProperty(projected, key, descriptor)
    return
  }
  // The descriptor guards the read. Ordinary property access registers a dependency.
  const value: unknown = Reflect.get(input, key)
  Object.defineProperty(projected, key, {
    value: project === undefined ? value : project(key, value),
    enumerable: true,
    configurable: true,
  })
}

function isDataProperty(descriptor: PropertyDescriptor): boolean {
  return Object.prototype.hasOwnProperty.call(descriptor, 'value')
}
