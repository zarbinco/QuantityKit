import { QuantityKitConversionError } from '../conversion/errors.js'
import { divideRationals, multiplyRationals } from '../numeric/arithmetic.js'
import { toExactValue } from '../numeric/rational.js'
import type { ExactValue } from '../numeric/types.js'
import { UNIT_LIMITS } from '../registry/limits.js'
import {
  getRegistryData,
  normalizeUnitForRegistry,
} from '../registry/registry.js'
import type {
  PrefixSystem,
  RegisteredUnit,
  UnitRegistry,
} from '../registry/types.js'
import { isRecord, readOwnData } from '../registry/validation.js'
import {
  readDerivedUnitIdentity,
  type DerivedUnitIdentity,
} from './derived-unit.js'

export interface PrefixSelection {
  readonly system: PrefixSystem
  readonly symbol: string
}

export interface UnitPrefix extends PrefixSelection {
  readonly name: string
  readonly exponent: number
  readonly factor: ExactValue
}

// SI Brochure, 9th edition, section 3, table 7.
export const SI_PREFIXES = /* @__PURE__ */ definePrefixes('si', 10n, [
  ['quecto', 'q', -30],
  ['ronto', 'r', -27],
  ['yocto', 'y', -24],
  ['zepto', 'z', -21],
  ['atto', 'a', -18],
  ['femto', 'f', -15],
  ['pico', 'p', -12],
  ['nano', 'n', -9],
  ['micro', 'μ', -6],
  ['milli', 'm', -3],
  ['centi', 'c', -2],
  ['deci', 'd', -1],
  ['deca', 'da', 1],
  ['hecto', 'h', 2],
  ['kilo', 'k', 3],
  ['mega', 'M', 6],
  ['giga', 'G', 9],
  ['tera', 'T', 12],
  ['peta', 'P', 15],
  ['exa', 'E', 18],
  ['zetta', 'Z', 21],
  ['yotta', 'Y', 24],
  ['ronna', 'R', 27],
  ['quetta', 'Q', 30],
])

// IEC 80000-13:2025, section 4, table 2.
export const BINARY_PREFIXES = /* @__PURE__ */ definePrefixes('binary', 2n, [
  ['kibi', 'Ki', 10],
  ['mebi', 'Mi', 20],
  ['gibi', 'Gi', 30],
  ['tebi', 'Ti', 40],
  ['pebi', 'Pi', 50],
  ['exbi', 'Ei', 60],
  ['zebi', 'Zi', 70],
  ['yobi', 'Yi', 80],
  ['robi', 'Ri', 90],
  ['quebi', 'Qi', 100],
])

export function createPrefixedUnit(
  registry: UnitRegistry,
  baseId: string,
  prefix: PrefixSelection,
  unit: DerivedUnitIdentity,
): RegisteredUnit {
  const data = getRegistryData(registry)
  const base =
    typeof baseId === 'string' && baseId.length <= UNIT_LIMITS.identifierLength
      ? data.units.get(baseId)
      : undefined
  if (base === undefined) {
    throw new QuantityKitConversionError(
      'UNKNOWN_UNIT',
      'The prefix base unit is not registered.',
    )
  }

  const selection = readPrefix(prefix)
  const { definition, model, domain } = base
  if (
    model.type !== 'multiplicative' ||
    definition.prefixed === true ||
    !definition.prefixes?.includes(selection.system)
  ) {
    throw new QuantityKitConversionError(
      'UNSUPPORTED_PREFIX',
      'The base unit does not allow this prefix family.',
    )
  }

  const identity = readDerivedUnitIdentity(unit, 'INVALID_UNIT_DEFINITION')
  const factor = {
    numerator: BigInt(selection.factor.numerator),
    denominator: BigInt(selection.factor.denominator),
  }
  const symbol =
    identity.symbol === undefined && definition.symbol !== undefined
      ? `${selection.symbol}${definition.symbol}`
      : identity.symbol
  const prefixedDomain =
    domain === undefined
      ? undefined
      : {
          ...(domain.minimum === undefined
            ? {}
            : {
                minimum: toExactValue(divideRationals(domain.minimum, factor)),
              }),
          ...(domain.maximum === undefined
            ? {}
            : {
                maximum: toExactValue(divideRationals(domain.maximum, factor)),
              }),
        }

  return normalizeUnitForRegistry(registry, {
    ...identity,
    symbol,
    group: definition.group,
    quantityKind: definition.quantityKind,
    model: {
      type: 'multiplicative',
      factor: toExactValue(multiplyRationals(model.factor, factor)),
    },
    exactness: definition.exactness,
    domain: prefixedDomain,
    provenance:
      identity.provenance === undefined
        ? definition.provenance
        : identity.provenance,
    prefixed: true,
    derivedFrom: [definition.id],
  })
}

function readPrefix(input: unknown): UnitPrefix {
  if (!isRecord(input)) throw unsupportedPrefix()
  const system = readOwnData(input, 'system', 'UNSUPPORTED_PREFIX')
  const symbol = readOwnData(input, 'symbol', 'UNSUPPORTED_PREFIX')
  const prefixes =
    system === 'si'
      ? SI_PREFIXES
      : system === 'binary'
        ? BINARY_PREFIXES
        : undefined
  // Both Unicode representations of micro are accepted. The unit symbol uses Greek mu.
  const requested = symbol === 'µ' ? 'μ' : symbol
  const prefix = prefixes?.find((candidate) => candidate.symbol === requested)
  if (prefix === undefined) throw unsupportedPrefix()
  return prefix
}

function unsupportedPrefix(): QuantityKitConversionError {
  return new QuantityKitConversionError(
    'UNSUPPORTED_PREFIX',
    'Choose a recognized, case-sensitive prefix in the specified family.',
  )
}

function definePrefixes(
  system: PrefixSystem,
  radix: bigint,
  entries: readonly (readonly [
    name: string,
    symbol: string,
    exponent: number,
  ])[],
): readonly UnitPrefix[] {
  return Object.freeze(
    entries.map(([name, symbol, exponent]) => {
      const magnitude = radix ** BigInt(Math.abs(exponent))
      const factor = toExactValue(
        exponent < 0
          ? { numerator: 1n, denominator: magnitude }
          : { numerator: magnitude, denominator: 1n },
      )
      return Object.freeze({ system, name, symbol, exponent, factor })
    }),
  )
}
