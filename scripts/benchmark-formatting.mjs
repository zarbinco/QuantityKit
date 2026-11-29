import { cpus, release } from 'node:os'
import { performance } from 'node:perf_hooks'
import process from 'node:process'
import { runFormattingBenchmarks } from './fixtures/formatting-workloads.mjs'

const report = {
  runtime: `Node ${process.version}, V8 ${process.versions.v8}`,
  system: `${process.platform} ${release()} ${process.arch}`,
  cpu: cpus()[0]?.model,
  logicalCpus: cpus().length,
  ...runFormattingBenchmarks(() => performance.now()),
}
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
