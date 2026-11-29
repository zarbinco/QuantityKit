import { describe, expect, it } from 'vitest'
import {
  bundleChartWorkloadIds,
  renderBundleSizeSvg,
  serializeBundleReport,
  validateBundleReport,
  type BundleReport,
} from '../../scripts/bundle-report.mjs'

const chartIds = [
  'digit-normalization',
  'exact-arithmetic',
  'number-spelling',
  'registry-conversion',
  'alpine-number-only',
  'alpine-mass',
  'alpine-standard',
]
const sourceCommit = '2357e081e65fe68b6af8ba61fa2cde39ee206481'

function reportWithSizes(sizes: readonly number[]): BundleReport {
  return {
    packageName: '@example/measure',
    packageVersion: '2.13.4',
    sourceCommit,
    nodeVersion: 'v24.16.0',
    bundler: { name: 'Fixture bundler', version: '2.0.0' },
    target: 'es2020',
    methodology: 'Synthetic data for the bundle report.',
    packedBytes: 342_000,
    unpackedBytes: 912_000,
    variants: [...chartIds, 'other-workload'].map((id, index) => {
      const size = sizes[index] ?? 25_000_000
      return {
        id,
        label: `Workload ${index + 1}`,
        rawBytes: size * 4,
        rawGzipBytes: size * 2,
        minifiedBytes: size * 3,
        minifiedGzipBytes: size,
      }
    }),
  }
}

const sample = reportWithSizes([3, 5, 4_567, 6_060, 18_012, 42_000, 84_000])

function renderedBars(svg: string) {
  return Array.from(
    svg.matchAll(
      /<g data-workload="([a-z0-9-]+)">\s+<text[^>]+>[^<]+<\/text>\s+<rect class="track" [^>]*width="([^"]+)"[^>]*\/>\s+<rect class="bar" [^>]*width="([^"]+)"[^>]*\/>/gu,
    ),
    ([, id, track, bar]) => ({ id, track: Number(track), bar: Number(bar) }),
  )
}

describe('bundle report data', () => {
  it('preserves the measurements as integer bytes in JSON', () => {
    const serialized = serializeBundleReport(sample)
    const restored: unknown = JSON.parse(serialized)
    validateBundleReport(restored)
    expect(restored).toEqual(sample)
    expect(restored.variants[3]).toEqual({
      id: 'registry-conversion',
      label: 'Workload 4',
      rawBytes: 24_240,
      rawGzipBytes: 12_120,
      minifiedBytes: 18_180,
      minifiedGzipBytes: 6_060,
    })
    expect(serialized.endsWith('\n')).toBe(true)
  })

  const firstVariant = sample.variants[0]!
  it.each([
    ['missing metadata', { variants: sample.variants }],
    ['missing variants', { ...sample, variants: null }],
    ['incomplete chart', { ...sample, variants: sample.variants.slice(1) }],
    [
      'duplicate ID',
      { ...sample, variants: [...sample.variants, firstVariant] },
    ],
    [
      'invalid ID',
      { ...sample, variants: [{ ...firstVariant, id: 'Code sample' }] },
    ],
    ['short SHA', { ...sample, sourceCommit: '234ab12' }],
    [
      'missing label',
      { ...sample, variants: [{ ...firstVariant, label: ' ' }] },
    ],
    ['invalid text', { ...sample, packageVersion: '2.0.0\u0000' }],
    ['unsafe integer', { ...sample, packedBytes: 2 ** 53 }],
    ['negative size', { ...sample, unpackedBytes: -1 }],
    [
      'fractional size',
      { ...sample, variants: [{ ...firstVariant, rawBytes: 1.2 }] },
    ],
    [
      'non-numeric size',
      { ...sample, variants: [{ ...firstVariant, minifiedGzipBytes: '12' }] },
    ],
  ])('rejects %s', (_description, invalidReport: unknown) => {
    expect(() => validateBundleReport(invalidReport)).toThrow(TypeError)
  })

  it('rejects data at both output boundaries', () => {
    const invalid = { ...sample, packedBytes: -5 }
    expect(() => serializeBundleReport(invalid)).toThrow('packedBytes')
    expect(() => renderBundleSizeSvg(invalid)).toThrow('packedBytes')
  })
})

describe('bundle size SVG', () => {
  it('selects and orders the representative workloads by stable ID', () => {
    const svg = renderBundleSizeSvg({
      ...sample,
      variants: [...sample.variants].reverse(),
    })
    expect(bundleChartWorkloadIds).toEqual(chartIds)
    expect(renderedBars(svg).map(({ id }) => id)).toEqual(chartIds)
    expect(svg).not.toContain('other-workload')
  })

  it('uses decimal kilobytes with at most two decimal places', () => {
    const svg = renderBundleSizeSvg(sample)
    expect(svg).toContain('&lt;0.01 kB')
    expect(svg).toContain('>0.01 kB</text>')
    expect(svg).toContain('>4.57 kB</text>')
    expect(svg).toContain('>6.06 kB</text>')
    expect(svg).toContain('>42 kB</text>')
  })

  it('keeps bars proportional without inflating subpixel sizes', () => {
    const bars = renderedBars(renderBundleSizeSvg(sample))
    const smallest = bars[0]!
    const half = bars[5]!
    const largest = bars[6]!
    expect(largest.bar).toBe(largest.track)
    expect(half.bar).toBe(largest.bar / 2)
    expect(smallest.bar / largest.bar).toBeCloseTo(3 / 84_000, 10)
    expect(smallest.bar).toBeLessThan(1)
  })

  it('adjusts the scale for much larger values', () => {
    const bigger = reportWithSizes([
      3, 5, 4_567, 6_060, 18_012, 42_000, 126_000_000,
    ])
    const svg = renderBundleSizeSvg(bigger)
    const bars = renderedBars(svg)
    expect(bars[6]!.bar).toBe(bars[6]!.track)
    expect(bars[5]!.bar / bars[6]!.bar).toBeCloseTo(42_000 / 126_000_000, 10)
    expect(svg).toContain('>126,000 kB</text>')
  })

  it('renders zero measurements without an invalid or misleading bar', () => {
    const svg = renderBundleSizeSvg(reportWithSizes([0, 0, 0, 0, 0, 0, 0]))
    expect(renderedBars(svg).map(({ bar }) => bar)).toEqual([
      0, 0, 0, 0, 0, 0, 0,
    ])
    expect(svg).toContain('>0 kB</text>')
  })

  it('includes version and available commit in the visible chart', () => {
    const svg = renderBundleSizeSvg(sample)
    expect(svg).toContain('>v2.13.4 · 2357e08</text>')
    expect(svg).not.toContain(sourceCommit)
    expect(
      renderBundleSizeSvg({
        ...sample,
        packageVersion: '10.8.9',
        sourceCommit: null,
      }),
    ).toContain('>v10.8.9</text>')
  })

  it('escapes dynamic XML and keeps the accessible SVG self-contained', () => {
    const firstVariant = sample.variants[0]!
    const escaped = renderBundleSizeSvg({
      ...sample,
      packageName: '<img>',
      variants: [
        { ...firstVariant, label: `"A & B" <script> 'test'` },
        ...sample.variants.slice(1),
      ],
    })
    expect(escaped).toMatch(
      /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"[^>]+viewBox="0 0 \d+ \d+"[^>]+role="img" aria-labelledby="bundle-title bundle-description"[^>]*>/u,
    )
    expect(escaped).toContain(
      '<title id="bundle-title">Browser bundle size</title>',
    )
    expect(escaped).toContain('<desc id="bundle-description">&lt;img&gt;')
    expect(escaped).toContain(
      '&quot;A &amp; B&quot; &lt;script&gt; &apos;test&apos;',
    )
    expect(escaped).toContain(
      'Each row is an independent import scenario. Sizes are not cumulative.',
    )
    expect(escaped).toContain(
      'Host Alpine.js and Livewire runtimes are excluded.',
    )
    expect(escaped).toContain('@media (prefers-color-scheme: dark)')
    expect(escaped).not.toMatch(
      /<(?:script|foreignObject|image|a)\b|\bon\w+=|\bhref=|@import|url\(/iu,
    )
    expect(escaped).toMatch(/<\/svg>\n$/u)
  })
})
