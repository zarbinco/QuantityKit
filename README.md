# QuantityKit

**Convert. Format. Spell.**

QuantityKit is a precision-first TypeScript toolkit for applications that need unit conversion, number-to-words, and multilingual quantity formatting. It is designed for workflows such as displaying measurements in a preferred unit, spelling invoice amounts, and mapping inventory codes to stable unit identifiers.

The core targets browsers and Node.js without framework or runtime package dependencies. Deterministic operations are designed to run locally. Conversions that depend on external facts, such as exchange rates or density, will take those values from the caller. The numeric design uses exact decimal input and rational arithmetic, with rounding applied at explicit boundaries.

## Current API

The package is private. Its current API covers instance configuration, locale tag validation, and explicit unit aliases. Conversion, number-to-words, quantity formatting, locale data, unit catalogs, and the optional Alpine.js adapter are planned.

```ts
import { createQuantityKit, isCanonicalUnitId } from '@zarbinco/quantity-kit'

const kit = createQuantityKit({
  locale: 'fa-ir',
  unitAliases: [
    [25, 'mass.kilogram'],
    ['KG01', 'mass.kilogram'],
  ],
})

kit.locale // 'fa-IR'
kit.getUnitAlias(25) // 'mass.kilogram'
kit.getUnitAlias('25') // undefined
isCanonicalUnitId('mass.kilogram') // true
```

- `createQuantityKit(options?)` creates a frozen instance with its own alias mappings. The default locale is `en-US`.
- `getUnitAlias(externalId)` returns the explicitly mapped identifier, or `undefined` if there is no mapping. String keys retain their case and whitespace, and numeric keys must be safe integers.
- `isCanonicalUnitId(value)` checks the syntax of a unit identifier. Catalog membership is outside the scope of this check.
- `QuantityKitConfigurationError` exposes a stable `code` for invalid instance options. See the [configuration and error contracts](docs/architecture.md#public-api-and-errors) for details.

Locale identifiers are validated and canonicalized using `Intl.getCanonicalLocales`. Passing an identifier configures a preference for future formatting and locale data.

## Local development

CI uses the latest patches of Node.js 22, 24, and 26. Use a current patch of one of those LTS releases with its bundled npm. The distribution uses ESM and targets ES2020. Browser consumers need native BigInt and `Intl.getCanonicalLocales` support.

```sh
npm ci
npm run check
```

| Command                     | Purpose                                                          |
| --------------------------- | ---------------------------------------------------------------- |
| `npm run build`             | Build ESM, TypeScript declarations, and a JavaScript source map  |
| `npm run dev`               | Rebuild the library when source changes                          |
| `npm test`                  | Run source tests once                                            |
| `npm run test:watch`        | Rerun tests as files change                                      |
| `npm run test:coverage`     | Report coverage in the terminal and under `coverage/`            |
| `npm run test:distribution` | Verify the built tarball from a separate consumer project        |
| `npm run typecheck`         | Check TypeScript without emitting files                          |
| `npm run lint`              | Check lint rules                                                 |
| `npm run lint:fix`          | Apply safe ESLint fixes                                          |
| `npm run format`            | Apply repository formatting                                      |
| `npm run format:check`      | Verify repository formatting                                     |
| `npm run check`             | Run format, lint, types, source tests, build, and package checks |

See [Architecture](docs/architecture.md) for the design and [Contributing](CONTRIBUTING.md) for development conventions.
