export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other'

export interface PluralOperands {
  readonly integerDigits: string
  readonly fractionalDigits: string
}

export interface FractionWordsInput {
  readonly style: 'natural' | 'place-value'
  readonly numerator: string
  readonly denominator: string
  readonly numeratorWords: string
  readonly mixed: boolean
  readonly decimalPlaces?: number
}

export interface LocaleDefinition {
  readonly locale: string
  readonly direction: 'ltr' | 'rtl'
  readonly maximumIntegerDigits: number
  readonly negativeSign: string
  readonly decimalSeparator: string
  readonly mixedConjunction: string
  readonly ratioSeparator: string
  readonly multiplication: string
  readonly tenToPower: string
  readonly addition: string
  readonly digitWords: readonly string[]
  readonly spellInteger: (this: void, digits: string) => string
  readonly spellFraction: (
    this: void,
    input: FractionWordsInput,
  ) => string | undefined
  readonly selectPluralCategory: (
    this: void,
    operands: PluralOperands,
  ) => PluralCategory
}
