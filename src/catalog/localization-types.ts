export interface UnitNames {
  readonly fa: string
  readonly en: readonly [one: string, other: string]
  readonly gb?: readonly [one: string, other: string]
  readonly symbol?: string
}

export type UnitLocalizationData = Readonly<Record<string, UnitNames>>
