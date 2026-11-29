# Unit registries and exact conversion

QuantityKit converts registered units in browsers and Node.js. Create a registry with the units, quantity kinds, and relationships your application uses. An empty registry starts without any standard units or currencies.

## Register and resolve units

```ts
import {
  convert,
  createQuantityKit,
  createUnitRegistry,
  resolveUnit,
  toDecimalString,
} from '@zarbinco/quantity-kit'

const registry = createUnitRegistry({
  quantityKinds: [{ id: 'mass', dimension: { mass: 1 } }],
  groups: [
    {
      id: 'metric-mass',
      quantityKind: 'mass',
      referenceUnit: 'mass.kilogram',
      coherentFactor: '1',
    },
  ],
  units: [
    {
      id: 'mass.kilogram',
      quantityKind: 'mass',
      group: 'metric-mass',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
      standardCodes: [{ scheme: 'ucum', code: 'kg' }],
    },
    {
      id: 'mass.gram',
      quantityKind: 'mass',
      group: 'metric-mass',
      model: { type: 'multiplicative', factor: '0.001' },
      exactness: 'exact',
      prefixes: ['si'],
      symbol: 'g',
    },
  ],
  aliases: [['G01', 'mass.gram']],
})

resolveUnit({ scheme: 'ucum', code: 'kg' }, { registry }).id // 'mass.kilogram'
toDecimalString(convert('1500', 'G01', 'mass.kilogram', { registry }).value) // '1.5'

const kit = createQuantityKit({
  registry,
  locale: 'fa-IR',
  unitAliases: [
    [25, 'mass.kilogram'],
    ['25', 'mass.gram'],
  ],
})

kit.getUnitAlias(25) // 'mass.kilogram'
kit.resolveUnit('25').id // 'mass.gram'
toDecimalString(kit.convert('۱٬۵۰۰', '25', 25, { inputLocale: 'fa-IR' }).value) // '1.5'
```

Canonical unit IDs use two dot-separated lowercase ASCII segments, with digits and hyphens permitted inside segments. A quantity kind, group, or relationship uses one lowercase ASCII identifier with optional interior digits and hyphens. A canonical ID's namespace and a unit's quantity kind are separate fields. Syntax validation with `isCanonicalUnitId` leaves membership checking to the registry.

External aliases compare exactly. A numeric identifier must be a safe integer. A string identifier must contain a non-whitespace character. Case, spaces, and leading zeros remain significant. The number `25`, the string `'25'`, and the string `'025'` are distinct. Numeric `0` and `-0` share a key. Registry aliases and instance aliases can point to units registered later. `getUnitAlias` looks up only the instance mapping and still returns its configured target even when that target is absent from the registry. `resolveUnit` checks membership. A conflicting canonical or registry alias assignment is rejected.

Standard codes are explicit object references with `scheme` and `code`. UCUM codes compare with case preserved and use printable ASCII without whitespace. ISO 4217 codes use three uppercase letters. The registry validates these storage rules and rejects conflicting mappings. Symbols and names have no automatic lookup behavior. An application can add an explicit alias for ambiguous strings such as `ton`, `gallon`, `ounce`, `dollar`, or `$`.

## Dimensions and reference groups

A quantity kind supplies a dimension vector using the SI base dimensions `length`, `mass`, `time`, `electricCurrent`, `temperature`, `amountOfSubstance`, and `luminousIntensity`. Properties represent integer exponents. Omitted and zero exponents are equivalent and removed from normalized vectors. Use `{}` for dimensionless kinds.

A group identifies a quantity kind and one registered reference unit. The reference unit must belong to that group and have an exact multiplicative factor of one. Multiple groups can share a kind while retaining independent reference bases. `registry.areUnitsCompatible(from, to)` checks ordinary structural group compatibility. It does not evaluate domains, context, or bridge availability. Energy and torque remain distinct even with matching dimensions. Duration, frequency, radioactive activity, absolute temperature, temperature difference, currencies, and packaging can likewise have independent kinds or groups.

Operations such as `registry.getUnit(id)`, `registry.getGroup(id)`, and `registry.listUnits()` return read-only definitions. `registry.extend(additions)` builds a new registry from the existing definitions and additions. Immutable registries can be shared among instances.

## Multiplicative and affine conversion

A multiplicative model stores a positive `factor` from the unit to its group reference. An affine model stores a positive `scale` and a signed `offset`, with `reference = value × scale + offset`. Conversion applies the source relationship and the inverse target relationship. Supply factors and offsets as exact numeric inputs, such as decimal strings, fraction strings, or rational objects.

```ts
const temperatures = createUnitRegistry({
  quantityKinds: [
    { id: 'absolute-temperature', dimension: { temperature: 1 } },
  ],
  groups: [
    {
      id: 'absolute-temperature',
      quantityKind: 'absolute-temperature',
      referenceUnit: 'temperature.kelvin',
      domain: { minimum: '0' },
    },
  ],
  units: [
    {
      id: 'temperature.kelvin',
      quantityKind: 'absolute-temperature',
      group: 'absolute-temperature',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
    },
    {
      id: 'temperature.celsius',
      quantityKind: 'absolute-temperature',
      group: 'absolute-temperature',
      model: { type: 'affine', scale: '1', offset: '273.15' },
      exactness: 'exact',
    },
    {
      id: 'temperature.fahrenheit',
      quantityKind: 'absolute-temperature',
      group: 'absolute-temperature',
      model: { type: 'affine', scale: '5/9', offset: '45967/180' },
      exactness: 'exact',
    },
  ],
})

toDecimalString(
  convert(0, 'temperature.celsius', 'temperature.fahrenheit', {
    registry: temperatures,
  }).value,
) // '32'
```

An optional `domain` gives inclusive `minimum` and `maximum` bounds. A unit's bounds apply when it is an endpoint. A group's bounds apply to intermediate reference values. Bridge bounds use their corresponding reference values. A Kelvin group minimum of zero allows negative Celsius and Fahrenheit values at or above absolute zero. Use a separate quantity kind and purely multiplicative relationships for temperature differences.

## Registered relationships

Conversion paths use an identity, an ordinary reference group, or a single direct bridge between groups. A bridge names `sourceGroup` and `targetGroup` and declares its model and exactness. When multiple direct relationships could apply, specify `relationship` by identifier. The engine does not compose bridge paths.

| Bridge     | Definition and direction                                                                                                                                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reciprocal | `type: 'reciprocal'`, with positive `factor`. The target reference equals factor divided by the source reference. Set `reversible: true` for the reciprocal inverse.                                                 |
| Contextual | `type: 'contextual'`, with `operation: 'multiply'` or `'divide'` and one named `parameter`. It applies to reference values. Set `reversible: true` to permit the inverse operation using the same quoted parameter.  |
| Nonlinear  | `type: 'nonlinear'`, with a trusted `forward` callback and optional `reverse` callback. Each accepts a normalized reference value and validated parameters and returns a numeric input in the other reference basis. |

Reversible contextual relationships require a nonzero factor in both directions. One-way contextual division also requires a nonzero factor. The engine checks the factor after unit normalization and reports `INVALID_CONVERSION_CONTEXT` when it is zero. One-way multiplication accepts zero if the parameter and conversion domains allow it. A parameter with `positive: true` still requires a strictly positive value.

A fuel-economy bridge can connect a km/L reference to an L/100 km reference with factor `'100'`. Register each reference as a distinct quantity kind and group. With `reversible: true`, a source of 20 km/L converts to 5 L/100 km and back. The reciprocal model rejects zero. Set both reference domains to `{ minimum: '0' }` for a fuel relationship so negative inputs are rejected in either direction. The denominator and factor are exact rationals throughout.

### Density and supplied parameters

The following extension adds representative volume and density definitions to the first example. The relationship's forward direction multiplies cubic meters by kilograms per cubic meter to produce kilograms.

```ts
const densityRegistry = registry.extend({
  quantityKinds: [
    { id: 'volume', dimension: { length: 3 } },
    { id: 'density', dimension: { mass: 1, length: -3 } },
  ],
  groups: [
    {
      id: 'volume',
      quantityKind: 'volume',
      referenceUnit: 'volume.cubic-meter',
    },
    {
      id: 'density',
      quantityKind: 'density',
      referenceUnit: 'density.kilogram-per-cubic-meter',
    },
  ],
  units: [
    {
      id: 'volume.cubic-meter',
      quantityKind: 'volume',
      group: 'volume',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
    },
    {
      id: 'volume.milliliter',
      quantityKind: 'volume',
      group: 'volume',
      model: { type: 'multiplicative', factor: '0.000001' },
      exactness: 'exact',
    },
    {
      id: 'density.kilogram-per-cubic-meter',
      quantityKind: 'density',
      group: 'density',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
    },
    {
      id: 'density.gram-per-milliliter',
      quantityKind: 'density',
      group: 'density',
      model: { type: 'multiplicative', factor: '1000' },
      exactness: 'exact',
    },
  ],
  relationships: [
    {
      id: 'volume-by-density',
      sourceGroup: 'volume',
      targetGroup: 'metric-mass',
      type: 'contextual',
      operation: 'multiply',
      reversible: true,
      exactness: 'exact',
      parameter: {
        name: 'density',
        unit: 'density.kilogram-per-cubic-meter',
        positive: true,
      },
    },
  ],
})

const result = convert('1000', 'mass.gram', 'volume.milliliter', {
  registry: densityRegistry,
  relationship: 'volume-by-density',
  context: {
    relationship: 'volume-by-density',
    parameters: [
      {
        name: 'density',
        value: '0.8',
        unit: 'density.gram-per-milliliter',
        exactness: 'approximate',
        provenance: { source: 'Application measurement' },
      },
    ],
  },
})

toDecimalString(result.value) // '1250'
result.exactness // 'approximate'
```

Context identifies its relationship and supplies named values with their exactness classification. A parameter that declares a unit requires a supplied unit in the same reference group. The engine converts the parameter to the declared unit. A parameter without a unit is a scalar in the bridge formula. Missing, extra, duplicate, or incompatible parameters produce explicit errors. Nonlinear callbacks receive the exact normalized value and frozen resolved parameters. They may use numeric functions such as `multiplyExact(value, value)` for a square, or return an approximate decimal string when the relationship is explicitly declared approximate. Supply a distinct `reverse` function when an inverse is available. Callback results go through the numeric parser. Unexpected exceptions propagate. Callbacks are trusted application code.

For example, an application can define an index as the square of the mass expressed in kilograms.

```ts
import { multiplyExact } from '@zarbinco/quantity-kit'

const indices = registry.extend({
  quantityKinds: [{ id: 'mass-index', dimension: {} }],
  groups: [
    {
      id: 'mass-index',
      quantityKind: 'mass-index',
      referenceUnit: 'index.mass',
    },
  ],
  units: [
    {
      id: 'index.mass',
      quantityKind: 'mass-index',
      group: 'mass-index',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
    },
  ],
  relationships: [
    {
      id: 'mass-index',
      sourceGroup: 'metric-mass',
      targetGroup: 'mass-index',
      type: 'nonlinear',
      exactness: 'exact',
      sourceDomain: { minimum: '0' },
      forward: ({ value }) => multiplyExact(value, value),
    },
  ],
})

toDecimalString(
  convert('2500', 'mass.gram', 'index.mass', { registry: indices }).value,
) // '6.25'
```

### Packaging and currency

A piece group and a carton group can be connected explicitly. With a forward carton-to-piece contextual multiplication by a positive `pieces-per-carton` parameter, 3 cartons convert to 72 pieces with a supplied factor of 24. A factor of 12 yields 36 pieces. A reverse result may be fractional, such as `1/24` carton. For fixed packaging, create product-specific groups and define the unit factor in each product's selected reference basis.

Register dollars and cents within a USD group, with factor `'0.01'` for cents relative to dollars. Use a separate EUR group for euros and euro cents. To exchange USD to EUR, register a contextual bridge from the USD reference to the EUR reference and declare a positive scalar `eur-per-usd`. Supply the quote, source, effective time, and exactness in context. A quote of `'0.92'` converts 100 USD to 92 EUR. The reverse requires an explicitly reversible relationship and uses the inverse of that same quote.

A rial/toman profile is an application definition. For a rial reference, factor `'10'` for toman makes 15 rial equal 1.5 toman. Store a profile version or effective period in provenance and use independent registries for conflicting profiles. Currency codes are explicit standard mappings only when verified.

## Prefixes and compounds

`createPrefixedUnit(registry, baseId, prefix, options)` constructs a definition for extension using an explicit canonical ID. The base unit must be multiplicative and opt into the prefix family. A derived prefixed unit cannot receive a second prefix. Use gram as a prefixable base even if kilogram is the group reference.

```ts
import { createPrefixedUnit } from '@zarbinco/quantity-kit'

const milligram = createPrefixedUnit(
  registry,
  'mass.gram',
  { system: 'si', symbol: 'm' },
  {
    id: 'mass.milligram',
  },
)
const extendedMass = registry.extend({ units: [milligram] })
toDecimalString(
  convert(2500, 'mass.milligram', 'mass.gram', { registry: extendedMass })
    .value,
) // '2.5'
```

Prefix matching is case-sensitive. SI prefixes cover quecto through quetta, with Greek `μ` and the explicit micro sign alias `µ` (U+00B5). Binary prefixes cover kibi through quebi and use powers of two. For a byte with both families enabled, `k` means 1,000 bytes and `Ki` means 1,024 bytes.

`createCompoundUnit(registry, options)` combines a bounded list of registered `{ unit, exponent }` factors. Use negative exponents for divisors. Declare the new canonical ID, kind, and group. The engine validates the calculated dimensional vector against the declared kind. It uses each group's explicitly declared exact `coherentFactor` to translate its reference basis to a shared coherent scale and then divides by the target group's coherent factor. Component prefix factors are applied before powers. A centimeter squared contributes `0.01²` meters squared. A newton-meter can target torque or energy according to its declared kind, and these kinds retain separate conversions.

```ts
import { createCompoundUnit, createUnitRegistry } from '@zarbinco/quantity-kit'

const geometry = createUnitRegistry({
  quantityKinds: [
    { id: 'length', dimension: { length: 1 } },
    { id: 'area', dimension: { length: 2 } },
  ],
  groups: [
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
    {
      id: 'length.meter',
      group: 'length',
      quantityKind: 'length',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
    },
    {
      id: 'length.centimeter',
      group: 'length',
      quantityKind: 'length',
      model: { type: 'multiplicative', factor: '0.01' },
      exactness: 'exact',
    },
    {
      id: 'area.square-meter',
      group: 'area',
      quantityKind: 'area',
      model: { type: 'multiplicative', factor: '1' },
      exactness: 'exact',
    },
  ],
})

const squareCentimeter = createCompoundUnit(geometry, {
  id: 'area.square-centimeter',
  group: 'area',
  quantityKind: 'area',
  factors: [{ unit: 'length.centimeter', exponent: 2 }],
})
const geometryWithCentimeters = geometry.extend({ units: [squareCentimeter] })
```

Affine units and domain-restricted or undeclared reference scales are excluded from automatic compound construction. Currency and packaging can use separate groups without coherent factors, keeping them out of physical compound construction.

## Exactness, results, and limits

The declared exactness of unit factors, bridge relationships, and used context values propagates conservatively. Approximate physical factors are still computed as exact rational representations of the supplied values. That classification does not quantify uncertainty. Identity preserves the same exact value while applying applicable domains. Metadata such as `source`, `version`, `effectiveAt`, and `note` is copied and frozen.

A conversion result provides `original`, `value`, `from`, `to`, `model`, `exactness`, `provenance`, and an applicable relationship identifier. Both values are immutable JSON-compatible rationals. Use `toDecimalString(result.value)` for a terminating exact decimal, or explicitly request precision and rounding through the numeric API.

`QuantityKitConversionError.code` identifies registry, compatibility, domain, context, or construction failures. Invalid numerical inputs and numeric resource failures use the numeric error contract where applicable. Catch these errors at the application boundary and use the codes for recovery. A kit created without a registry preserves its spelling, configuration, and `getUnitAlias` behavior and reports `REGISTRY_REQUIRED` when asked to resolve or convert.

`UNIT_LIMITS` exposes the registry and compound limits. A registry allows up to 8,192 units and registry aliases, 256 quantity kinds, 1,024 groups, and 2,048 direct relationships. A context includes up to 16 parameters, and a unit can list up to 16 standard codes. A compound accepts up to 32 factors, arithmetic exponents up to magnitude 16, and dimensional exponents up to magnitude 32. Newly registered semantic identifiers, standard codes, and metadata have bounded lengths. The existing numeric limits still govern intermediate and final rational sizes. A mathematically valid operation can exceed those bounds.

## References

The definitions in this guide are application fixtures. For ready-to-use definitions and catalog composition, see [Standard catalogs](standard-catalogs.md) and the [supported-unit reference](unit-reference.md). Standard-code lookups use the explicit mappings on registered definitions.

- Coherent SI units, dimensional conventions, and decimal prefixes. [BIPM SI Brochure](https://www.bipm.org/en/si-brochure-9) and [BIPM SI prefixes](https://www.bipm.org/en/measurement-units/si-prefixes/)
- Binary prefix names, symbols, and range. [IEC 80000-13:2025](https://webstore.iec.ch/en/publication/87379) and [BIPM SI Brochure](https://www.bipm.org/en/si-brochure-9)
- International inch, foot, mile, and temperature relationships. [NIST Handbook 133 (2026), Appendix E](https://nvlpubs.nist.gov/nistpubs/hb/2025/NIST.HB.133-2026.pdf) and [NIST Guide to the SI](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9)
- External code schemes. [UCUM](https://ucum.org/ucum) and [SIX ISO 4217 maintenance data](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html)
