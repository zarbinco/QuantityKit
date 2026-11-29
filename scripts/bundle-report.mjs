export const bundleChartWorkloadIds = Object.freeze([
  'digit-normalization',
  'exact-arithmetic',
  'number-spelling',
  'registry-conversion',
  'alpine-number-only',
  'alpine-mass',
  'alpine-standard',
])

const sizeFields = [
  'rawBytes',
  'rawGzipBytes',
  'minifiedBytes',
  'minifiedGzipBytes',
]
const kilobytes = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

export function validateBundleReport(report) {
  requireRecord(report, 'Bundle report')
  for (const field of [
    'packageName',
    'packageVersion',
    'nodeVersion',
    'target',
    'methodology',
  ]) {
    requireText(report[field], field)
  }
  if (
    report.sourceCommit !== null &&
    (typeof report.sourceCommit !== 'string' ||
      !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u.test(report.sourceCommit))
  ) {
    throw new TypeError('sourceCommit must be a full Git commit SHA or null.')
  }
  requireRecord(report.bundler, 'bundler')
  requireText(report.bundler.name, 'bundler.name')
  requireText(report.bundler.version, 'bundler.version')
  requireBytes(report.packedBytes, 'packedBytes')
  requireBytes(report.unpackedBytes, 'unpackedBytes')
  if (!Array.isArray(report.variants)) {
    throw new TypeError('variants must be an array.')
  }

  const variantIds = new Set()
  for (const variant of report.variants) {
    requireRecord(variant, 'Bundle variant')
    if (
      typeof variant.id !== 'string' ||
      !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(variant.id)
    ) {
      throw new TypeError(
        'Bundle variant id must use lowercase words and hyphens.',
      )
    }
    if (variantIds.has(variant.id)) {
      throw new TypeError(`Duplicate bundle variant id "${variant.id}".`)
    }
    variantIds.add(variant.id)
    requireText(variant.label, `${variant.id}.label`)
    for (const field of sizeFields) {
      requireBytes(variant[field], `${variant.id}.${field}`)
    }
  }
  for (const id of bundleChartWorkloadIds) {
    if (!variantIds.has(id)) {
      throw new TypeError(`Missing chart workload "${id}".`)
    }
  }
}

export function serializeBundleReport(report) {
  validateBundleReport(report)
  return `${JSON.stringify(report, null, 2)}\n`
}

export function renderBundleSizeSvg(report) {
  validateBundleReport(report)
  const variants = new Map(
    report.variants.map((variant) => [variant.id, variant]),
  )
  const rows = bundleChartWorkloadIds.map((id) => {
    const { label, minifiedGzipBytes: bytes } = variants.get(id)
    const value =
      bytes > 0 && bytes < 5
        ? '<0.01 kB'
        : `${kilobytes.format(bytes / 1000)} kB`
    return { id, label, bytes, value }
  })
  const maxBytes = Math.max(1, ...rows.map(({ bytes }) => bytes))
  const width = 780
  const margin = 28
  const right = width - margin
  const barX = Math.round(width * 0.46)
  const valueColumnWidth =
    Math.max(...rows.map(({ value }) => value.length)) * 9
  const barWidth = right - barX - valueColumnWidth - 24
  const narrowScale = (right - margin) / barWidth
  const narrowOffset = margin - barX * narrowScale
  const rowHeight = 39
  const firstRow = 121
  const footer = firstRow + (rows.length - 1) * rowHeight + 39
  const height = footer + 48
  const revision = report.sourceCommit
    ? ` · ${report.sourceCommit.slice(0, 7)}`
    : ''
  const version = `v${report.packageVersion}${revision}`
  const importsNote =
    'Each row is an independent import scenario. Sizes are not cumulative.'
  const runtimesNote = 'Host Alpine.js and Livewire runtimes are excluded.'
  const description = [
    `${report.packageName} ${version} minified and gzipped browser bundles in decimal kilobytes.`,
    ...rows.map(({ label, value }) => `${label} measures ${value}.`),
    importsNote,
    runtimesNote,
  ].join(' ')

  const chartRows = rows.map(({ id, label, bytes, value }, index) => {
    const y = firstRow + index * rowHeight
    return `  <g data-workload="${id}">
    <text class="primary label" x="${margin}" y="${y}">${escapeXml(label)}</text>
    <rect class="track" x="${barX}" y="${y - 11}" width="${barWidth}" height="12" rx="3"/>
    <rect class="bar" x="${barX}" y="${y - 11}" width="${(bytes / maxBytes) * barWidth}" height="12" rx="3"/>
    <text class="primary metric" x="${right}" y="${y}" text-anchor="end">${escapeXml(value)}</text>
  </g>`
  })

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="bundle-title bundle-description" xml:lang="en">
  <title id="bundle-title">Browser bundle size</title>
  <desc id="bundle-description">${escapeXml(description)}</desc>
  <style>
    :root { color-scheme: light dark; }
    text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .surface { fill: #ffffff; stroke: #d0d7de; }
    .primary { fill: #202a35; }
    .secondary { fill: #475569; }
    .divider { stroke: #d0d7de; }
    .track { fill: #e7edf4; }
    .bar { fill: #2568a7; }
    .heading { font-size: 25px; font-weight: 650; }
    .label { font-size: 15px; font-weight: 550; }
    .note { font-size: 13px; }
    .metric { font-family: ui-monospace, "SFMono-Regular", Consolas, monospace; font-size: 14px; }
    @media (max-width: 520px) {
      .heading { font-size: 30px; }
      .label, .metric { font-size: 22px; }
      .note { font-size: 17px; }
      .track, .bar {
        height: 6px;
        transform: matrix(${narrowScale}, 0, 0, 1, ${narrowOffset}, 18);
      }
    }
    @media (prefers-color-scheme: dark) {
      .surface { fill: #0d1117; stroke: #30363d; }
      .primary { fill: #f0f6fc; }
      .secondary { fill: #a4b2c2; }
      .divider { stroke: #30363d; }
      .track { fill: #263447; }
      .bar { fill: #6ca8ed; }
    }
  </style>
  <rect class="surface" x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="8"/>
  <text class="primary heading" x="${margin}" y="45">Browser bundle size</text>
  <text class="secondary note" x="${margin}" y="69">Minified + Gzip</text>
  <text class="secondary metric" x="${right}" y="69" text-anchor="end">${escapeXml(version)}</text>
  <path class="divider" d="M ${margin} 89 H ${right}"/>
${chartRows.join('\n')}
  <path class="divider" d="M ${margin} ${footer - 19} H ${right}"/>
  <text class="secondary note" x="${margin}" y="${footer}">${importsNote}</text>
  <text class="secondary note" x="${margin}" y="${footer + 19}">${runtimesNote}</text>
</svg>
`
}

function requireRecord(value, field) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${field} must be an object.`)
  }
}

function requireText(value, field) {
  if (
    typeof value !== 'string' ||
    value.trim() === '' ||
    /[^\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u.test(value)
  ) {
    throw new TypeError(`${field} must contain readable text.`)
  }
}

function requireBytes(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError(`${field} must be a nonnegative integer byte count.`)
  }
}

function escapeXml(text) {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  }
  return text.replace(/[&<>"']/gu, (character) => entities[character])
}
