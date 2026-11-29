# Changelog

## Unreleased

### 1.0.1

- Include a standalone Unicode License v3 file for bundled CLDR data.
- Publish stable releases through GitHub Actions and npm Trusted Publishing with provenance.

## 1.0.0

QuantityKit's first stable release provides:

- Exact BigInt rational arithmetic, localized input parsing, seven explicit rounding modes, and JSON-compatible values.
- Number spelling and cardinal plural selection for Persian, American English, and British English, with support for custom output locales.
- Modular measurement and currency catalogs, custom units, external identifiers, and multiplicative, affine, and reciprocal conversion with explicit exactness. Registered nonlinear and contextual relationships accept caller-supplied data.
- Explicit Iranian rial and toman profiles, named monetary subdivisions for selected currencies, and dynamic localization of supported prefixes.
- Currency metadata covers 154 ordinary currencies and seven metadata-only records. The `displayDecimalPlaces` field replaces the earlier pre-release ISO exponent field. Ordinary values use CLDR 49 display precision, and metadata-only values are `null`.
- Automatic unit selection, mixed-unit and compact formatting, and structured results with original and displayed values and conversion provenance.
- A reactive Alpine.js adapter, integration guides and fixtures for Alpine.js and Livewire 3 and 4, and a local interactive playground.
- Modular ES2020 ESM, TypeScript declarations, and zero mandatory runtime dependencies.
- MIT licensing for the original library source, with separate licenses and attribution for third-party data.

Browsers need native BigInt and `Intl.getCanonicalLocales`. Currency metadata describes a pinned snapshot. Supply exchange rates and choose a monetary profile explicitly. See the [compatibility notes](README.md#compatibility-and-documentation) and [currency guide](docs/currency-data.md).
