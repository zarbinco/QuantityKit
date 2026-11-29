import {
  isConfiguredQuantityKit,
  type QuantityKit,
} from '../../core/create-quantity-kit.js'
import type {
  QuantityFormatOptions,
  QuantityFormatter,
} from '../../formatting/types.js'
import type { UnitReference } from '../../registry/types.js'
import { isRecord } from '../../registry/validation.js'
import { QuantityKitAlpineError } from './errors.js'
import {
  projectConversionOptions,
  projectFormatOptions,
  projectNumeric,
  projectReference,
  projectSpellingOptions,
  type FormatPreset,
} from './project.js'
import type {
  QuantityMagic,
  QuantityPlugin,
  QuantityPluginOptions,
} from './types.js'

interface Configuration {
  readonly kit: QuantityKit
  readonly formatter: QuantityFormatter | undefined
}

const registered = /* @__PURE__ */ new WeakMap<
  object,
  Map<string, Configuration>
>()
const pluginKeys = ['kit', 'formatter', 'magicName'] as const
const formatterKeys = [
  'formatQuantity',
  'formatQuantityDetailed',
  'inspectQuantity',
  'decomposeQuantity',
] as const
const reservedNames = [
  'data',
  'dispatch',
  'el',
  'event',
  'focus',
  'id',
  'nextTick',
  'persist',
  'prototype',
  'refs',
  'root',
  'store',
  'watch',
  'wire',
] as const

export function createQuantityPlugin(
  options: QuantityPluginOptions,
): QuantityPlugin {
  const { name, kit, formatter } = readOptions(options)
  const configuration = { kit, formatter }
  const magic = createMagic(configuration)

  return (alpine) => {
    if (!isRecord(alpine) || typeof alpine.magic !== 'function') {
      throw new QuantityKitAlpineError(
        'INVALID_ALPINE_HOST',
        'Supply an Alpine host with its magic registration method.',
      )
    }
    const names = registered.get(alpine) ?? new Map<string, Configuration>()
    const previous = names.get(name)
    if (previous !== undefined) {
      if (previous.kit === kit && previous.formatter === formatter) return
      throw new QuantityKitAlpineError(
        'DUPLICATE_MAGIC_NAME',
        'A different QuantityKit configuration already uses that Alpine magic name.',
      )
    }
    alpine.magic(name, () => magic)
    names.set(name, configuration)
    registered.set(alpine, names)
  }
}

function createMagic({ kit, formatter }: Configuration): QuantityMagic {
  function currentFormatter(): QuantityFormatter {
    if (formatter === undefined) {
      throw new QuantityKitAlpineError(
        'FORMATTER_REQUIRED',
        'Supply a QuantityFormatter to use quantity formatting in Alpine.',
      )
    }
    return formatter
  }

  function inspect(
    input: unknown,
    unit: UnitReference,
    options?: QuantityFormatOptions,
    preset?: FormatPreset,
  ) {
    return currentFormatter().inspectQuantity(
      projectNumeric(input),
      projectReference(unit),
      projectFormatOptions(options, preset),
    )
  }

  function textFor(preset?: FormatPreset): QuantityMagic['format'] {
    return (input, unit, options) => {
      const result = inspect(input, unit, options, preset)
      return result.status === 'valid' ? result.result.text : ''
    }
  }

  const inspectNumber: QuantityMagic['inspectNumber'] = (input, options) =>
    kit.inspectNumberSpelling(
      projectNumeric(input),
      projectSpellingOptions(options),
    )

  return Object.freeze<QuantityMagic>({
    words: textFor({ key: 'numberStyle', value: 'words' }),
    digits: textFor({ key: 'numberStyle', value: 'digits' }),
    compact: textFor({ key: 'numberStyle', value: 'compact' }),
    both: textFor({ key: 'numberStyle', value: 'both' }),
    format: textFor(),
    mixed: textFor({ key: 'mode', value: 'mixed' }),
    auto: textFor({ key: 'mode', value: 'auto' }),
    inspect: (input, unit, options) => inspect(input, unit, options),
    isValid: (input, unit, options) =>
      inspect(input, unit, options).status === 'valid',
    formatDetailed: (input, unit, options) =>
      currentFormatter().formatQuantityDetailed(
        projectNumeric(input),
        projectReference(unit),
        projectFormatOptions(options),
      ),
    convert: (input, from, to, options) =>
      kit.convert(
        projectNumeric(input),
        projectReference(from),
        projectReference(to),
        projectConversionOptions(options),
      ),
    decompose: (input, unit, options) =>
      currentFormatter().decomposeQuantity(
        projectNumeric(input),
        projectReference(unit),
        projectFormatOptions(options),
      ),
    spell: (input, options) => {
      const result = inspectNumber(input, options)
      return result.status === 'valid' ? result.result.text : ''
    },
    inspectNumber,
  })
}

function readOptions(
  options: unknown,
): Configuration & { readonly name: string } {
  if (!isRecord(options))
    throw invalidOptions('Alpine quantity plugin options must be an object.')
  const keys = Reflect.ownKeys(options)
  if (
    keys.length > pluginKeys.length ||
    keys.some((key) => !(pluginKeys as readonly PropertyKey[]).includes(key))
  ) {
    throw invalidOptions('Unexpected Alpine quantity plugin option.')
  }
  const kit = readOption(options, 'kit')
  if (!isConfiguredQuantityKit(kit)) {
    throw invalidOptions(
      'Supply a QuantityKit instance created with createQuantityKit.',
    )
  }
  const formatter = readOption(options, 'formatter')
  if (formatter !== undefined && !isFormatter(formatter)) {
    throw invalidOptions(
      'Supply a QuantityFormatter with all its formatting operations.',
    )
  }
  const name = readOption(options, 'magicName')
  if (name === undefined) return { name: 'quantity', kit, formatter }
  if (
    typeof name !== 'string' ||
    name.length > 64 ||
    !/^[A-Za-z][A-Za-z0-9_]*$/u.test(name) ||
    (reservedNames as readonly string[]).includes(name) ||
    Object.prototype.hasOwnProperty.call(Object.prototype, name)
  ) {
    throw new QuantityKitAlpineError(
      'INVALID_MAGIC_NAME',
      'Choose an unreserved Alpine magic identifier without the $ prefix.',
    )
  }
  return { name, kit, formatter }
}

function readOption(object: object, key: string): unknown {
  const property = Object.getOwnPropertyDescriptor(object, key)
  if (property === undefined) return undefined
  if (!Object.prototype.hasOwnProperty.call(property, 'value')) {
    throw invalidOptions(
      'Alpine quantity plugin options must be own data properties.',
    )
  }
  return property.value
}

function isFormatter(value: unknown): value is QuantityFormatter {
  return (
    isRecord(value) &&
    formatterKeys.every((key) => {
      const property = Object.getOwnPropertyDescriptor(value, key)
      return (
        property !== undefined &&
        Object.prototype.hasOwnProperty.call(property, 'value') &&
        typeof property.value === 'function'
      )
    })
  )
}

function invalidOptions(message: string): QuantityKitAlpineError {
  return new QuantityKitAlpineError('INVALID_PLUGIN_OPTIONS', message)
}
