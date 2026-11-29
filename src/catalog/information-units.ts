import type { UnitDefinition } from '../registry/types.js'
import {
  informationSource,
  ucumPrefixedUnits,
} from './engineering-definitions.js'
import { measurementUnit } from './measurement.js'

export function informationUnits(
  kind: 'digital-storage' | 'data-transfer-rate',
  rate: boolean,
) {
  const idSuffix = rate ? '-per-second' : ''
  const symbolSuffix = rate ? '/s' : ''
  const bit = measurementUnit(`${kind}.bit${idSuffix}`, kind, 1, {
    symbol: `bit${symbolSuffix}`,
    prefixes: ['si', 'binary'],
    standardCodes: [{ scheme: 'ucum', code: `bit${symbolSuffix}` }],
    provenance: informationSource,
  })
  const byte = measurementUnit(`${kind}.byte${idSuffix}`, kind, 8, {
    symbol: `B${symbolSuffix}`,
    prefixes: ['si', 'binary'],
    standardCodes: [{ scheme: 'ucum', code: `By${symbolSuffix}` }],
    provenance: informationSource,
  })
  const bits = [
    bit,
    ...ucumPrefixedUnits(bit, `bit${symbolSuffix}`),
    ...ucumPrefixedUnits(bit, `bit${symbolSuffix}`, undefined, 'binary'),
  ]
  const bytes = [
    byte,
    ...ucumPrefixedUnits(byte, `By${symbolSuffix}`),
    ...ucumPrefixedUnits(byte, `By${symbolSuffix}`, undefined, 'binary'),
  ]
  return {
    referenceUnit: bit.id,
    units: [...bits, ...bytes],
    aliases: [
      ...digitalAliases(bits, rate, true),
      ...digitalAliases(bytes, rate, false),
    ],
  }
}

function digitalAliases(
  units: readonly UnitDefinition[],
  rate: boolean,
  bit: boolean,
): (readonly [string, string])[] {
  const aliases: (readonly [string, string])[] = []
  for (const { id, symbol } of units) {
    // dB is used for decibels, and therefore needs explicit selection as a byte submultiple.
    if (symbol === undefined || symbol === 'dB' || symbol === 'dB/s') continue
    aliases.push([symbol, id])
    if (bit) aliases.push([symbol.replace('bit', 'b'), id])
    if (rate)
      aliases.push([
        symbol.replace(bit ? 'bit/s' : 'B/s', bit ? 'bps' : 'Bps'),
        id,
      ])
  }
  return aliases
}
