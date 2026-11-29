import * as quantityKit from '@zarbinco/quantity-kit'
import type {
  CompoundUnitDefinition,
  ConversionContext,
  ConversionErrorCode,
  ConversionOptions,
  ConversionResult,
  PrefixSelection,
  StandardUnitCode,
  UnitDefinition,
  UnitPrefix,
  UnitRegistry,
  UnitRegistryOptions,
  DecimalStringOptions,
  DecimalStyle,
  ExactValue,
  ExternalUnitId,
  FractionWordsInput,
  LargeNumberPolicy,
  LocaleDefinition,
  NumberSpellingInspectionResult,
  NumberSpellingResult,
  NumericErrorCode,
  NumericInput,
  NumericInputLocale,
  NumericInputMetadata,
  NumericInspectionResult,
  NumericParseOptions,
  PluralCategory,
  PluralCategoryOptions,
  PluralOperands,
  PowerSumComponent,
  QuantityKit,
  QuantityKitConfigurationErrorCode,
  QuantityKitOptions,
  RoundingMode,
  RoundingOptions,
  RoundingResult,
  SpellNumberOptions,
  SpellingErrorCode,
  TrailingZeroPolicy,
} from '@zarbinco/quantity-kit'
import {
  createQuantityPlugin,
  QuantityKitAlpineError,
  type AlpineErrorCode,
  type AlpineMagicHost,
  type QuantityMagic,
  type QuantityPlugin,
  type QuantityPluginOptions,
  type QuantityStyleOptions,
} from '@zarbinco/quantity-kit/alpine'
import {
  createCatalogRegistry,
  type CatalogRegistryOptions,
  type UnitCatalog,
} from '@zarbinco/quantity-kit/catalog'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import {
  createCurrencyCatalog,
  createIranianRialTomanCatalog,
  type IranianRialTomanOptions,
} from '@zarbinco/quantity-kit/catalog/currency'
import {
  getCurrencyMetadata,
  type CurrencyMetadata,
} from '@zarbinco/quantity-kit/catalog/currency-metadata'
import { massCatalog } from '@zarbinco/quantity-kit/catalog/mass'
import {
  createUnitLocalizer,
  getUnitName,
  type UnitNameOptions,
} from '@zarbinco/quantity-kit/catalog/localization'
import {
  createCustomQuantityFormatter,
  createQuantityFormatter,
} from '@zarbinco/quantity-kit/formatting'

const {
  BINARY_PREFIXES,
  SI_PREFIXES,
  UNIT_LIMITS,
  QuantityKitConversionError,
  createCompoundUnit,
  createPrefixedUnit,
  createUnitRegistry,
  convert,
  resolveUnit,
  NUMERIC_LIMITS,
  SPELLING_LIMITS,
  QuantityKitConfigurationError,
  QuantityKitNumericError,
  QuantityKitSpellingError,
  absExact,
  addExact,
  compareExact,
  createQuantityKit,
  divideExact,
  inspectNumericInput,
  inspectNumberSpelling,
  isCanonicalUnitId,
  multiplyExact,
  negateExact,
  normalizeDigits,
  parseNumber,
  roundExact,
  selectPluralCategory,
  spellNumber,
  spellNumberDetailed,
  subtractExact,
  toDecimalString,
} = quantityKit

const catalog: UnitCatalog = massCatalog
const catalogOptions: CatalogRegistryOptions = { catalogs: [catalog] }
const catalogRegistry: UnitRegistry = createCatalogRegistry(catalogOptions)
const standardRegistry: UnitRegistry = createStandardRegistry()
const nameOptions: UnitNameOptions = { locale: 'en-GB', value: '2' }

if (
  convert('2500', 'g', 'kg', { registry: catalogRegistry }).value.numerator !==
    '5' ||
  resolveUnit('km', { registry: standardRegistry }).id !== 'length.kilometer' ||
  createQuantityKit({ registry: standardRegistry }).resolveUnit('Hz').id !==
    'frequency.hertz' ||
  getUnitName('length.meter', nameOptions) !== 'metres'
) {
  throw new Error(
    'The packed catalog types and root operations are incompatible.',
  )
}

const legacyOptions: IranianRialTomanOptions = {
  aliases: true,
  legacyIrrAlias: true,
}
const legacyRegistry: UnitRegistry = createStandardRegistry({
  catalogs: [
    createIranianRialTomanCatalog(legacyOptions),
    createCurrencyCatalog(['AZN', 'USD']),
    createCurrencyCatalog(['USD', 'AZN', 'USD']),
  ],
})
const convertedLegacy: ConversionResult = convert('10000', 'IRR', 'TOMAN', {
  registry: legacyRegistry,
})
const rialMetadata: CurrencyMetadata | undefined = getCurrencyMetadata('IRR')
const goldMetadata: CurrencyMetadata | undefined = getCurrencyMetadata('XAU')
if (
  toDecimalString(convertedLegacy.value) !== '1000' ||
  resolveUnit({ scheme: 'iso-4217', code: 'IRR' }, { registry: legacyRegistry })
    .id !== 'currency.irr' ||
  resolveUnit('AZN', { registry: legacyRegistry }).id !== 'currency.azn' ||
  getCurrencyMetadata('AZN')?.numericCode !== '944' ||
  rialMetadata?.displayDecimalPlaces !== 0 ||
  'minorUnitExponent' in rialMetadata ||
  goldMetadata?.displayDecimalPlaces !== null ||
  getCurrencyMetadata('AUD')?.numericCode !== '036' ||
  getUnitName('length.quectometer', nameOptions) !== 'quectometres'
) {
  throw new Error('The packed catalog completion APIs are incompatible.')
}

const persianFormatter = createQuantityFormatter({
  kit: createQuantityKit({ locale: 'fa-IR', registry: legacyRegistry }),
})
const mixedOptions = {
  mode: 'mixed',
  units: ['t', 'kg', 'g'],
  numberStyle: 'words',
} as const satisfies NonNullable<
  Parameters<typeof persianFormatter.formatQuantity>[2]
>
const mixed = persianFormatter.formatQuantityDetailed('1500', 'g', mixedOptions)
const displayedQuantity: ExactValue = mixed.displayed
const detached = JSON.parse(JSON.stringify(mixed)) as typeof mixed
if (
  mixed.text !== 'یک کیلوگرم و پانصد گرم' ||
  mixed.text !== persianFormatter.formatQuantity('1500', 'g', mixedOptions) ||
  mixed.direction !== 'rtl' ||
  mixed.conversion.from !== 'mass.gram' ||
  mixed.displayParts[0]?.unit !== 'mass.kilogram' ||
  detached.displayed.numerator !== displayedQuantity.numerator ||
  detached.displayParts[1]?.value.numerator !== '500' ||
  !Object.isFrozen(mixed.displayParts) ||
  persianFormatter.inspectQuantity('۱۲٫', 'g', { inputLocale: 'fa-IR' })
    .status !== 'incomplete'
) {
  throw new Error(
    'The formatting entry point did not preserve exact mixed quantity data.',
  )
}

const customFormatter = createCustomQuantityFormatter({
  registry: catalogRegistry,
  unitLocalizer: createUnitLocalizer([
    {
      unit: 'mass.kilogram',
      locale: 'en-US',
      long: { one: 'parcel', other: 'parcels' },
    },
  ]),
})
const customQuantity = customFormatter.formatQuantityDetailed('1500', 'g', {
  mode: 'target',
  to: 'kg',
})
if (
  customQuantity.text !== '1.5 parcels' ||
  toDecimalString(customQuantity.displayed) !== '1.5'
) {
  throw new Error('The formatter did not accept a packed custom localizer.')
}

const magicResolvers = new Map<string, () => QuantityMagic>()
const alpine: AlpineMagicHost = {
  magic(name, resolve) {
    magicResolvers.set(name, resolve)
  },
}
const alpineKit = createQuantityKit({
  locale: 'fa-IR',
  registry: legacyRegistry,
  unitAliases: [[25, 'mass.kilogram']],
})
const alpineSettings: QuantityPluginOptions = {
  kit: alpineKit,
  formatter: createQuantityFormatter({ kit: alpineKit }),
}
const alpinePlugin: QuantityPlugin = createQuantityPlugin(alpineSettings)
alpinePlugin(alpine)
const quantityMagic = magicResolvers.get('quantity')?.()
const styles: QuantityStyleOptions<'words'> = { numberStyle: 'words' }
if (
  quantityMagic === undefined ||
  quantityMagic.words('2', 25, styles) !== 'دو کیلوگرم' ||
  quantityMagic.words('10000', 'IRR', { mode: 'target', to: 'TOMAN' }) !==
    'هزار تومان' ||
  quantityMagic.inspect('۱۲٫', 'g', { inputLocale: 'fa-IR' }).status !==
    'incomplete' ||
  quantityMagic.convert('1500', 'g', 25).value.numerator !== '3' ||
  quantityMagic.formatDetailed('1500', 'g', mixedOptions).text !== mixed.text
) {
  throw new Error(
    'The packed Alpine adapter did not preserve cross-entry quantity behavior.',
  )
}
createQuantityPlugin({ kit: createQuantityKit(), magicName: 'numbers' })(alpine)
const numbersMagic = magicResolvers.get('numbers')!()
if (
  numbersMagic.spell('1.5', { decimalStyle: 'natural' }) !== 'one and a half'
) {
  throw new Error(
    'The packed number-only Alpine adapter did not spell independently.',
  )
}
const alpineErrorCode: AlpineErrorCode = 'FORMATTER_REQUIRED'
try {
  numbersMagic.format('1', 'g')
  throw new Error(
    'Missing Alpine formatter configuration unexpectedly succeeded.',
  )
} catch (error) {
  if (
    !(error instanceof QuantityKitAlpineError) ||
    error.code !== alpineErrorCode
  )
    throw error
}

const publicExports = [
  'BINARY_PREFIXES',
  'SI_PREFIXES',
  'UNIT_LIMITS',
  'QuantityKitConversionError',
  'createCompoundUnit',
  'createPrefixedUnit',
  'createUnitRegistry',
  'convert',
  'resolveUnit',
  'NUMERIC_LIMITS',
  'SPELLING_LIMITS',
  'QuantityKitConfigurationError',
  'QuantityKitNumericError',
  'QuantityKitSpellingError',
  'absExact',
  'addExact',
  'compareExact',
  'createQuantityKit',
  'divideExact',
  'inspectNumericInput',
  'inspectNumberSpelling',
  'isCanonicalUnitId',
  'multiplyExact',
  'negateExact',
  'normalizeDigits',
  'parseNumber',
  'roundExact',
  'selectPluralCategory',
  'spellNumber',
  'spellNumberDetailed',
  'subtractExact',
  'toDecimalString',
]

if (
  Object.keys(quantityKit).sort().join(',') !== publicExports.sort().join(',')
) {
  throw new Error('The package exports differ from the public API.')
}

const externalId: ExternalUnitId = 25
const options: QuantityKitOptions = {
  unitAliases: [[externalId, 'mass.kilogram']],
}
const instance: QuantityKit = createQuantityKit(options)
const canonicalId: string | undefined = instance.getUnitAlias(externalId)

if (
  instance.locale !== 'en-US' ||
  canonicalId !== 'mass.kilogram' ||
  !isCanonicalUnitId(canonicalId) ||
  instance.getUnitAlias('25') !== undefined
) {
  throw new Error(
    'The package entry point did not resolve the configured unit alias.',
  )
}

const expectedCode: QuantityKitConfigurationErrorCode = 'INVALID_LOCALE'
try {
  createQuantityKit({ locale: 'fa_IR' })
  throw new Error('Invalid locale configuration was accepted.')
} catch (error) {
  if (
    !(error instanceof QuantityKitConfigurationError) ||
    error.code !== expectedCode
  ) {
    throw error
  }
}

const locale: NumericInputLocale = 'fa-IR'
const parseOptions: NumericParseOptions = { locale }
const persian: NumericInput = '۱٬۲۵۰٫۷۵'
const exact: ExactValue = parseNumber(persian, parseOptions)
const inspected: NumericInspectionResult = inspectNumericInput(
  persian,
  parseOptions,
)
const metadata: NumericInputMetadata | undefined =
  inspected.status === 'valid' ? inspected.metadata : undefined
const mode: RoundingMode = 'half-up'
const rounding: RoundingOptions = { decimalPlaces: 2, mode }
const rounded: RoundingResult = roundExact('1.005', rounding)
const fixed: DecimalStringOptions = { decimalPlaces: 2 }

if (
  exact.numerator !== '5003' ||
  exact.denominator !== '4' ||
  metadata?.notation !== 'decimal' ||
  metadata.fractionalDigits !== 2 ||
  inspectNumericInput('۱۲٫', parseOptions).status !== 'incomplete' ||
  normalizeDigits('۰١2') !== '012' ||
  toDecimalString(addExact('0.1', '0.2')) !== '0.3' ||
  toDecimalString(subtractExact('0.3', '0.2')) !== '0.1' ||
  toDecimalString(multiplyExact(divideExact(1n, 3n), 3n)) !== '1' ||
  compareExact('2/4', '0.5') !== 0 ||
  toDecimalString(negateExact(absExact('-1/8'))) !== '-0.125' ||
  !rounded.changed ||
  toDecimalString(rounded.original) !== '1.005' ||
  toDecimalString(rounded.value, fixed) !== '1.01' ||
  NUMERIC_LIMITS.decimalPlaces !== 1024
) {
  throw new Error(
    'The package entry point did not preserve exact numeric behavior.',
  )
}

const numericErrorCode: NumericErrorCode = 'DIVISION_BY_ZERO'
try {
  divideExact(1n, 0n)
  throw new Error('Division by zero was accepted.')
} catch (error) {
  if (
    !(error instanceof QuantityKitNumericError) ||
    error.code !== numericErrorCode
  ) {
    throw error
  }
}

const decimalStyle: DecimalStyle = 'digits'
const trailingZeros: TrailingZeroPolicy = 'preserve'
const largeNumberPolicy: LargeNumberPolicy = 'power-sum'
const spellingOptions: SpellNumberOptions = {
  locale: 'en-US',
  inputLocale: 'fa-IR',
  decimalStyle,
  trailingZeros,
  largeNumberPolicy,
}
const spelled: NumberSpellingResult = spellNumberDetailed(
  '۱٬۲۵۰٫۵۰',
  spellingOptions,
)
const interactive: NumberSpellingInspectionResult = inspectNumberSpelling(
  '۱۲٫',
  spellingOptions,
)
const pluralOptions: PluralCategoryOptions = { locale: 'en' }
const plural: PluralCategory = selectPluralCategory('1.0', pluralOptions)
const components: readonly PowerSumComponent[] | undefined =
  spellNumberDetailed(10n ** 66n + 5n, { largeNumberPolicy }).powerSum

const custom: LocaleDefinition = {
  locale: 'en-NZ',
  direction: 'ltr',
  maximumIntegerDigits: 4,
  negativeSign: 'minus',
  decimalSeparator: 'point',
  mixedConjunction: 'and',
  ratioSeparator: 'over',
  multiplication: 'times',
  tenToPower: 'ten to the power of',
  addition: 'plus',
  digitWords: [
    'nought',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
  ],
  spellInteger: (digits) =>
    digits === '0'
      ? 'nought'
      : spellNumber(BigInt(digits), { locale: 'en-GB' }),
  spellFraction: (input: FractionWordsInput) =>
    input.style === 'natural' &&
    input.mixed &&
    input.numerator === '1' &&
    input.denominator === '2'
      ? 'a half'
      : undefined,
  selectPluralCategory: ({
    integerDigits,
    fractionalDigits,
  }: PluralOperands) =>
    integerDigits === '1' && fractionalDigits === '' ? 'one' : 'other',
}
const localized = createQuantityKit({ locale: 'en-NZ', locales: [custom] })

if (
  spellNumber(125, { locale: 'en-GB' }) !== 'one hundred and twenty-five' ||
  spellNumber('-3/2', { locale: 'fa', decimalStyle: 'natural' }) !==
    'منفی یک و نیم' ||
  spelled.text !== 'one thousand two hundred fifty point five zero' ||
  spelled.displayedDecimal !== '1250.50' ||
  JSON.parse(JSON.stringify(spelled)).value.numerator !== '2501' ||
  components?.[0]?.exponent !== 66 ||
  components[1]?.coefficient !== '5' ||
  interactive.status !== 'incomplete' ||
  plural !== 'other' ||
  localized.spellNumber(0) !== 'nought' ||
  localized.spellNumber('1/2', { decimalStyle: 'natural' }) !==
    'one over two' ||
  localized.selectPluralCategory('1') !== 'one' ||
  instance.spellNumber(0) !== 'zero' ||
  SPELLING_LIMITS.outputLength !== 65_536
) {
  throw new Error(
    'The package entry point did not preserve number-spelling behavior.',
  )
}

const spellingErrorCode: SpellingErrorCode = 'UNSUPPORTED_OUTPUT_LOCALE'
try {
  spellNumber(0, { locale: 'en-NZ' })
  throw new Error('A custom instance locale leaked into standalone spelling.')
} catch (error) {
  if (
    !(error instanceof QuantityKitSpellingError) ||
    error.code !== spellingErrorCode
  )
    throw error
}

function definition(
  id: string,
  quantityKind: string,
  group: string,
  factor: NumericInput,
  extras: Pick<UnitDefinition, 'prefixes' | 'symbol' | 'standardCodes'> = {},
): UnitDefinition {
  return {
    id,
    quantityKind,
    group,
    model: { type: 'multiplicative', factor },
    exactness: 'exact',
    ...extras,
  }
}

const kilogramCode: StandardUnitCode = { scheme: 'ucum', code: 'kg' }
const fixtureOptions: UnitRegistryOptions = {
  quantityKinds: [
    { id: 'mass', dimension: { mass: 1 } },
    { id: 'volume', dimension: { length: 3 } },
    { id: 'length', dimension: { length: 1 } },
    { id: 'area', dimension: { length: 2 } },
  ],
  groups: [
    {
      id: 'mass',
      quantityKind: 'mass',
      referenceUnit: 'mass.kilogram',
      coherentFactor: '1',
    },
    { id: 'volume', quantityKind: 'volume', referenceUnit: 'volume.liter' },
    {
      id: 'length',
      quantityKind: 'length',
      referenceUnit: 'length.meter',
      coherentFactor: '1',
    },
    {
      id: 'area',
      quantityKind: 'area',
      referenceUnit: 'area.square-meter',
      coherentFactor: '1',
    },
  ],
  units: [
    definition('mass.kilogram', 'mass', 'mass', '1', {
      standardCodes: [kilogramCode],
    }),
    definition('mass.gram', 'mass', 'mass', '0.001', {
      prefixes: ['si'],
      symbol: 'g',
    }),
    definition('volume.liter', 'volume', 'volume', '1'),
    definition('length.meter', 'length', 'length', '1', { prefixes: ['si'] }),
    definition('area.square-meter', 'area', 'area', '1'),
  ],
  aliases: [['G01', 'mass.gram']],
  relationships: [
    {
      id: 'density',
      sourceGroup: 'volume',
      targetGroup: 'mass',
      type: 'contextual',
      operation: 'multiply',
      parameter: { name: 'kilograms-per-liter', positive: true },
      reversible: true,
      exactness: 'exact',
    },
  ],
}

const baseRegistry: UnitRegistry = createUnitRegistry(fixtureOptions)
const centi: PrefixSelection = { system: 'si', symbol: 'c' }
const selectedPrefix: UnitPrefix | undefined = SI_PREFIXES.find(
  ({ symbol }) => symbol === centi.symbol,
)
const centimeter = createPrefixedUnit(baseRegistry, 'length.meter', centi, {
  id: 'length.centimeter',
})
const lengthRegistry = baseRegistry.extend({ units: [centimeter] })
const areaDefinition: CompoundUnitDefinition = {
  id: 'area.square-centimeter',
  group: 'area',
  quantityKind: 'area',
  factors: [{ unit: 'length.centimeter', exponent: 2 }],
}
const squareCentimeter = createCompoundUnit(lengthRegistry, areaDefinition)
const registry = lengthRegistry.extend({ units: [squareCentimeter] })
const application = createQuantityKit({
  registry,
  unitAliases: [
    [25, 'mass.kilogram'],
    ['25', 'mass.gram'],
  ],
})
const specifications: ConversionOptions = { registry, inputLocale: 'fa-IR' }
const massResult: ConversionResult = convert(
  '۱٬۵۰۰',
  'G01',
  kilogramCode,
  specifications,
)
const supplied: ConversionContext = {
  relationship: 'density',
  parameters: [
    {
      name: 'kilograms-per-liter',
      value: '0.8',
      exactness: 'approximate',
      provenance: { source: 'Measured example' },
    },
  ],
}
const volume = application.convert(1000, '25', 'volume.liter', {
  relationship: 'density',
  context: supplied,
})

if (
  resolveUnit(kilogramCode, { registry }).id !== 'mass.kilogram' ||
  resolveUnit('G01', { registry }).id !== 'mass.gram' ||
  application.resolveUnit('25').id !== 'mass.gram' ||
  toDecimalString(application.convert(1500, 'G01', 25).value) !== '1.5' ||
  toDecimalString(massResult.value) !== '1.5' ||
  massResult.exactness !== 'exact' ||
  toDecimalString(volume.value) !== '1.25' ||
  volume.relationship !== 'density' ||
  volume.exactness !== 'approximate' ||
  JSON.parse(JSON.stringify(volume)).value.numerator !== '5' ||
  toDecimalString(
    application.convert(1, 'area.square-meter', 'area.square-centimeter').value,
  ) !== '10000' ||
  selectedPrefix?.factor.denominator !== '100' ||
  BINARY_PREFIXES.find(({ symbol }) => symbol === 'Ki')?.factor.numerator !==
    '1024' ||
  UNIT_LIMITS.units < 5000
) {
  throw new Error(
    'The installed package did not preserve registry-backed conversion behavior.',
  )
}

const conversionErrorCode: ConversionErrorCode = 'REGISTRY_REQUIRED'
try {
  instance.resolveUnit('mass.gram')
  throw new Error('A registry-free instance unexpectedly resolved a unit.')
} catch (error) {
  if (
    !(error instanceof QuantityKitConversionError) ||
    error.code !== conversionErrorCode
  )
    throw error
}

for (const subpath of [
  'dist/index.js',
  'numeric',
  'spelling',
  'locales',
  'conversion',
  'registry',
  'units',
  'formatting/index.js',
  'alpine/plugin.js',
  'adapters/alpine/index.js',
  'dist/adapters/alpine/project.js',
]) {
  try {
    await import(`@zarbinco/quantity-kit/${subpath}`)
    throw new Error(`The package unexpectedly exports ${subpath}.`)
  } catch (error) {
    if (
      typeof error !== 'object' ||
      error === null ||
      !('code' in error) ||
      error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED'
    ) {
      throw error
    }
  }
}
