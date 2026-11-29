import { ucumSpecification } from './physical-factors.js'
import {
  metricPrefixedUnits,
  physicalCatalog,
  physicalUnit,
  prefixedAliases,
} from './physical-measurement.js'

export const durationCatalog = /* @__PURE__ */ createDurationCatalog()

function createDurationCatalog() {
  const second = physicalUnit('duration.second', 'duration', 1, 's', 's', {
    prefixes: ['si'],
  })
  const prefixed = metricPrefixedUnits(second, ['nano', 'micro', 'milli'])
  return physicalCatalog(
    'duration',
    { time: 1 },
    'duration.second',
    [
      second,
      ...prefixed,
      physicalUnit('duration.minute', 'duration', 60, 'min', 'min'),
      physicalUnit('duration.hour', 'duration', 3600, 'h', 'h'),
      physicalUnit('duration.day', 'duration', 86400, 'd', 'd', {
        note: 'A fixed duration of 24 hours.',
      }),
      physicalUnit('duration.week', 'duration', 604800, 'wk', 'wk', {
        source: ucumSpecification,
        note: 'A fixed duration of seven days.',
      }),
    ],
    [
      ['s', 'duration.second'],
      ...prefixedAliases(prefixed),
      ['min', 'duration.minute'],
      ['h', 'duration.hour'],
      ['d', 'duration.day'],
      ['wk', 'duration.week'],
    ],
  )
}
