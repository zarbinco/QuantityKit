/* global document, navigator, performance */

import { runFormattingBenchmarks } from './formatting-workloads.mjs'

const marker = document.getElementById('quantitykit-result')
try {
  const report = runFormattingBenchmarks(() => performance.now())
  document.getElementById('quantitykit-benchmark').textContent = JSON.stringify(
    {
      runtime: navigator.userAgent,
      logicalCpus: navigator.hardwareConcurrency,
      ...report,
    },
  )
  marker.textContent = `Passed in ${navigator.userAgent}`
} catch (error) {
  marker.textContent = `Failed: ${error.message}`
}
