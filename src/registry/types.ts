import type {
  ExactValue,
  NumericInput,
  NumericInputLocale,
} from '../numeric/types.js'

export type ExternalUnitId = string | number

export interface StandardUnitCode {
  readonly scheme: 'ucum' | 'iso-4217'
  readonly code: string
}

export type UnitReference = ExternalUnitId | StandardUnitCode
export type ConversionExactness = 'exact' | 'approximate'
export type PrefixSystem = 'si' | 'binary'

export interface PhysicalDimension {
  readonly length?: number
  readonly mass?: number
  readonly time?: number
  readonly electricCurrent?: number
  readonly temperature?: number
  readonly amountOfSubstance?: number
  readonly luminousIntensity?: number
}

export interface QuantityKindDefinition {
  readonly id: string
  readonly dimension: PhysicalDimension
}

export interface Provenance {
  readonly source?: string
  readonly version?: string
  readonly effectiveAt?: string
  readonly note?: string
}

export interface ConversionDomain<Value = NumericInput> {
  readonly minimum?: Value
  readonly maximum?: Value
}

export interface ConversionGroup<Value = NumericInput> {
  readonly id: string
  readonly quantityKind: string
  readonly referenceUnit: string
  readonly coherentFactor?: Value
  readonly domain?: ConversionDomain<Value>
  readonly provenance?: Provenance
}

export type ConversionModel<Value = NumericInput> =
  | { readonly type: 'multiplicative'; readonly factor: Value }
  | { readonly type: 'affine'; readonly scale: Value; readonly offset: Value }

export interface UnitDefinition<Value = NumericInput> {
  readonly id: string
  readonly quantityKind: string
  readonly group: string
  readonly model: ConversionModel<Value>
  readonly exactness: ConversionExactness
  readonly domain?: ConversionDomain<Value>
  readonly standardCodes?: readonly StandardUnitCode[]
  readonly symbol?: string
  readonly prefixes?: readonly PrefixSystem[]
  readonly prefixed?: boolean
  readonly provenance?: Provenance
  readonly derivedFrom?: readonly string[]
}

export interface ContextParameter {
  readonly name: string
  readonly unit?: string
  readonly positive?: boolean
}

export interface ContextValue {
  readonly name: string
  readonly value: NumericInput
  readonly unit?: UnitReference
  readonly exactness: ConversionExactness
  readonly provenance?: Provenance
}

export interface ResolvedContextValue {
  readonly name: string
  readonly value: ExactValue
  readonly unit?: string
  readonly exactness: ConversionExactness
  readonly provenance?: Provenance
}

export interface ConversionContext {
  readonly relationship: string
  readonly parameters: readonly ContextValue[]
}

export interface ConversionCallbackInput {
  readonly value: ExactValue
  readonly parameters: readonly ResolvedContextValue[]
}

export type ConversionCallback = (
  this: void,
  input: ConversionCallbackInput,
) => NumericInput

interface RelationshipBase<Value> {
  readonly id: string
  readonly sourceGroup: string
  readonly targetGroup: string
  readonly exactness: ConversionExactness
  readonly sourceDomain?: ConversionDomain<Value>
  readonly targetDomain?: ConversionDomain<Value>
  readonly provenance?: Provenance
}

export type ConversionRelationship<Value = NumericInput> =
  RelationshipBase<Value> &
    (
      | {
          readonly type: 'reciprocal'
          readonly factor: Value
          readonly reversible?: boolean
        }
      | {
          readonly type: 'contextual'
          readonly parameter: ContextParameter
          readonly operation: 'multiply' | 'divide'
          readonly reversible?: boolean
        }
      | {
          readonly type: 'nonlinear'
          readonly parameters?: readonly ContextParameter[]
          readonly forward: ConversionCallback
          readonly reverse?: ConversionCallback
        }
    )

export type RegisteredUnit = UnitDefinition<ExactValue>
export type RegisteredConversionGroup = ConversionGroup<ExactValue>
export type RegisteredRelationship = ConversionRelationship<ExactValue>

export interface UnitRegistryOptions {
  readonly quantityKinds?: readonly QuantityKindDefinition[]
  readonly groups?: readonly ConversionGroup[]
  readonly units?: readonly UnitDefinition[]
  readonly relationships?: readonly ConversionRelationship[]
  readonly aliases?: readonly (readonly [ExternalUnitId, string])[]
}

export interface UnitRegistry {
  readonly getQuantityKind: (id: string) => QuantityKindDefinition | undefined
  readonly getGroup: (id: string) => RegisteredConversionGroup | undefined
  readonly getUnit: (id: string) => RegisteredUnit | undefined
  readonly getRelationship: (id: string) => RegisteredRelationship | undefined
  readonly getAlias: (id: ExternalUnitId) => string | undefined
  readonly listUnits: () => readonly RegisteredUnit[]
  readonly findRelationships: (
    sourceGroup: string,
    targetGroup: string,
  ) => readonly RegisteredRelationship[]
  readonly resolveUnit: (reference: UnitReference) => RegisteredUnit
  readonly areUnitsCompatible: (
    from: UnitReference,
    to: UnitReference,
  ) => boolean
  readonly extend: (options: UnitRegistryOptions) => UnitRegistry
}

export interface ConversionSettings {
  readonly inputLocale?: NumericInputLocale
  readonly relationship?: string
  readonly context?: ConversionContext
}

export interface ConversionOptions extends ConversionSettings {
  readonly registry: UnitRegistry
}

export interface ConversionProvenanceEntry {
  readonly type: 'unit' | 'group' | 'relationship' | 'context'
  readonly id: string
  readonly exactness?: ConversionExactness
  readonly metadata?: Provenance
}

export interface ConversionResult {
  readonly original: ExactValue
  readonly value: ExactValue
  readonly from: string
  readonly to: string
  readonly model:
    'identity' | 'multiplicative' | 'affine' | ConversionRelationship['type']
  readonly exactness: ConversionExactness
  readonly relationship?: string
  readonly provenance: readonly ConversionProvenanceEntry[]
}
