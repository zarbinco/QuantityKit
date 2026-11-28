import assert from 'node:assert/strict'
import { cpus, release } from 'node:os'
import { performance } from 'node:perf_hooks'
import process from 'node:process'
import {
  NUMERIC_LIMITS,
  inspectNumberSpelling,
  spellNumber,
  spellNumberDetailed,
} from '@zarbinco/quantity-kit'

const batchCount = 7
const persian = { locale: 'fa-IR' }
const persianPlaceValue = { ...persian, decimalStyle: 'place-value' }
const englishPlaceValue = { locale: 'en-US', decimalStyle: 'place-value' }
const persianInput = { ...persian, inputLocale: 'fa-IR' }
const englishInput = { locale: 'en-GB', inputLocale: 'en-GB' }
const natural = { decimalStyle: 'natural' }
const powerSum = { largeNumberPolicy: 'power-sum' }
const largestNamedInteger = '9'.repeat(66)
const denseInteger = {
  numerator: '9'.repeat(NUMERIC_LIMITS.componentDigits),
  denominator: '1',
}
const oversizedInput = '1'.repeat(NUMERIC_LIMITS.inputLength + 1)
const edits = [
  '',
  '-',
  '-1',
  '-12',
  '-12.',
  '-12.5',
  '-12.50',
  '-12.5',
  '-12.',
  '-12',
  '',
]

function textChecksum(text) {
  return text.length + text.charCodeAt(0)
}

function inspectChecksum(input) {
  const result = inspectNumberSpelling(input)
  return result.status === 'valid'
    ? textChecksum(result.result.text)
    : result.status.length
}

const workloads = [
  {
    name: 'Persian monetary amount with place value',
    iterations: 5000,
    run: () => textChecksum(spellNumber('12450.75', persianPlaceValue)),
  },
  {
    name: 'English monetary amount with place value',
    iterations: 5000,
    run: () => textChecksum(spellNumber('12450.75', englishPlaceValue)),
  },
  {
    name: 'Parse and spell grouped Persian input',
    iterations: 5000,
    run: () => textChecksum(spellNumber('۱۲٬۴۵۰٫۷۵', persianInput)),
  },
  {
    name: 'Parse and spell grouped British English input',
    iterations: 5000,
    run: () => textChecksum(spellNumber('12,450.75', englishInput)),
  },
  {
    name: 'Inspect incomplete input',
    iterations: 10000,
    run: () => inspectChecksum('1e-'),
  },
  {
    name: 'Pronounce decimal digits',
    iterations: 5000,
    run: () => textChecksum(spellNumber('0.00123456789')),
  },
  {
    name: 'Pronounce a natural mixed fraction',
    iterations: 5000,
    run: () => textChecksum(spellNumber('7/3', natural)),
  },
  {
    name: 'Spell a 30-digit integer in Persian',
    iterations: 4000,
    run: () =>
      textChecksum(spellNumber('123456789012345678901234567890', persian)),
  },
  {
    name: 'Spell the largest built-in named integer in English',
    iterations: 3000,
    run: () => textChecksum(spellNumber(largestNamedInteger)),
  },
  {
    name: `Spell a dense ${denseInteger.numerator.length}-digit power sum`,
    iterations: 100,
    run: () => textChecksum(spellNumber(denseInteger, powerSum)),
  },
  {
    name: 'Inspect oversized input',
    iterations: 10000,
    run: () => inspectChecksum(oversizedInput),
  },
  {
    name: `Inspect an interactive sequence of ${edits.length} edits`,
    iterations: 2000,
    run: () => {
      let checksum = 0
      for (const input of edits) checksum += inspectChecksum(input)
      return checksum
    },
  },
]

assert.equal(spellNumber('7/3', natural), 'two and a third')
assert.equal(inspectNumberSpelling('1e-').status, 'incomplete')
const oversized = inspectNumberSpelling(oversizedInput)
assert.equal(oversized.status, 'invalid')
assert.equal(oversized.code, 'NUMERIC_LIMIT_EXCEEDED')
const largePowerSum = spellNumberDetailed(denseInteger, powerSum)
assert.equal(
  largePowerSum.powerSum?.length,
  Math.ceil(denseInteger.numerator.length / 3),
)

function runBatch(run, iterations) {
  let checksum = 0
  for (let index = 0; index < iterations; index += 1) checksum += run()
  return checksum
}

process.stdout.write(
  `Node.js ${process.version} (V8 ${process.versions.v8}), ${process.platform} ${release()}, ${process.arch}\n` +
    `CPU: ${cpus()[0]?.model ?? 'unknown'}\n` +
    `${batchCount} measured batches per workload. Warm-up runs one batch at one tenth of measured iterations.\n` +
    `The dense power sum emits ${largePowerSum.text.length} UTF-16 code units. The edit workload measures complete sequences.\n` +
    'Timings include validation, text construction, and measurement-loop overhead for fixed inputs on this host.\n' +
    'JIT optimization, allocation and garbage collection, and host load can affect results.\n\n' +
    'Workload\tIterations per batch\tMedian µs/iteration\tMin µs/iteration\tMax µs/iteration\n',
)

let checksum = 0
for (const { name, iterations, run } of workloads) {
  checksum += runBatch(run, iterations / 10)
  const measurements = []
  for (let batch = 0; batch < batchCount; batch += 1) {
    const start = performance.now()
    checksum += runBatch(run, iterations)
    measurements.push(((performance.now() - start) * 1000) / iterations)
  }
  measurements.sort((left, right) => left - right)
  const minimum = measurements[0]
  const median = measurements[(batchCount - 1) / 2]
  const maximum = measurements[batchCount - 1]
  process.stdout.write(
    `${name}\t${iterations}\t${median.toFixed(3)}\t${minimum.toFixed(3)}\t${maximum.toFixed(3)}\n`,
  )
}

process.stdout.write(`\nResult checksum: ${checksum}\n`)
