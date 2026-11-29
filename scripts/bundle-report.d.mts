export interface BundleReportVariant {
  readonly id: string
  readonly label: string
  readonly rawBytes: number
  readonly rawGzipBytes: number
  readonly minifiedBytes: number
  readonly minifiedGzipBytes: number
}

export interface BundleReport {
  readonly packageName: string
  readonly packageVersion: string
  readonly sourceCommit: string | null
  readonly nodeVersion: string
  readonly bundler: { readonly name: string; readonly version: string }
  readonly target: string
  readonly methodology: string
  readonly packedBytes: number
  readonly unpackedBytes: number
  readonly variants: readonly BundleReportVariant[]
}

export const bundleChartWorkloadIds: readonly string[]
export function validateBundleReport(
  report: unknown,
): asserts report is BundleReport
export function serializeBundleReport(report: BundleReport): string
export function renderBundleSizeSvg(report: BundleReport): string
