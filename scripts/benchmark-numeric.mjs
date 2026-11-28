import assert from 'node:assert/strict'
import { cpus, release } from 'node:os'
import { performance } from 'node:perf_hooks'
import process from 'node:process'
import {
  NUMERIC_LIMITS,
  addExact,
  inspectNumericInput,
  multiplyExact,
  parseNumber,
  roundExact,
} from '@zarbinco/quantity-kit'

const batchCount = 7
const persianInput = '۱۲٬۳۴۵٫۶۷'
const persianOptions = { locale: 'fa-IR' }
const rounding = { decimalPlaces: 2, mode: 'half-up' }
const hundredDigits = '1234567890'.repeat(10)
const largeLeft = parseNumber(`${'1234567890'.repeat(75)}1/1${'0'.repeat(750)}`)
const largeRight = parseNumber(
  `${'9876543210'.repeat(75)}3/${'3141592653'.repeat(75)}7`,
)
const oversizedInput = '1'.repeat(NUMERIC_LIMITS.inputLength + 1)

function valueChecksum(value) {
  return (
    value.numerator.length +
    value.denominator.length +
    value.numerator.charCodeAt(0)
  )
}

const workloads = [
  {
    name: 'Parse canonical monetary input',
    iterations: 30000,
    run: () => valueChecksum(parseNumber('12345.67')),
  },
  {
    name: 'Parse grouped Persian monetary input',
    iterations: 30000,
    run: () => valueChecksum(parseNumber(persianInput, persianOptions)),
  },
  {
    name: 'Inspect incomplete scientific input',
    iterations: 30000,
    run: () => inspectNumericInput('1e-').status.length,
  },
  {
    name: 'Add two exact decimal strings',
    iterations: 30000,
    run: () => valueChecksum(addExact('0.1', '0.2')),
  },
  {
    name: 'Round 1.005 to two decimal places',
    iterations: 30000,
    run: () => valueChecksum(roundExact('1.005', rounding).value),
  },
  {
    name: 'Parse a 100-digit integer',
    iterations: 20000,
    run: () => valueChecksum(parseNumber(hundredDigits)),
  },
  {
    name: 'Multiply two large rational values',
    iterations: 500,
    run: () => valueChecksum(multiplyExact(largeLeft, largeRight)),
  },
  {
    name: `Reject ${oversizedInput.length} code units through inspection`,
    iterations: 20000,
    run: () => inspectNumericInput(oversizedInput).status.length,
  },
]

assert.deepEqual(
  parseNumber(persianInput, persianOptions),
  parseNumber('12345.67'),
)
assert.equal(inspectNumericInput('1e-').status, 'incomplete')
assert.ok(multiplyExact(largeLeft, largeRight).numerator.length > 1000)
const oversized = inspectNumericInput(oversizedInput)
assert.equal(oversized.status, 'invalid')
assert.equal(oversized.code, 'NUMERIC_LIMIT_EXCEEDED')

function runBatch(run, iterations) {
  let checksum = 0
  for (let index = 0; index < iterations; index += 1) {
    checksum += run()
  }
  return checksum
}

process.stdout.write(
  `Node.js ${process.version} (V8 ${process.versions.v8}), ${process.platform} ${release()}, ${process.arch}\n` +
    `CPU: ${cpus()[0]?.model ?? 'unknown'}\n` +
    `${batchCount} measured batches per workload. Warm-up runs one batch at one tenth of the measured iterations.\n` +
    'Timings include public API validation and result construction. Each workload uses fixed input on this host.\n' +
    `Large rational input lengths (numerator/denominator digits): ${largeLeft.numerator.length}/${largeLeft.denominator.length} and ${largeRight.numerator.length}/${largeRight.denominator.length}.\n` +
    'Run-to-run changes in host load, JIT optimization, and garbage collection can affect results.\n\n' +
    'Workload\tIterations per batch\tMedian µs/op\tMin µs/op\tMax µs/op\n',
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
