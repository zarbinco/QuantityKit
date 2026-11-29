# Releasing QuantityKit

## Prepare the candidate

1. Confirm the package name `@zarbinco/quantity-kit`, the target version, matching package and lockfile metadata, and the intended public entry points. Read the [public API and error contracts](architecture.md#public-api-and-errors) and review the [changelog](../CHANGELOG.md).
2. Verify that the original source carries the approved MIT license and the approved Zarbinco attribution. Confirm the manifest, lockfile, and packed license agree. [Project license](../LICENSE)
3. Verify the licenses and attribution for the actual distributed data. Confirm the selected currency records come from the pinned CLDR inputs, attributed ČSÚ mappings, and QuantityKit's selection and classification policy. Keep the package private while any required technical or licensing check is blocked. [Currency data sources](currency-data.md#source-and-update-procedure) · [Third-party notices](../THIRD_PARTY_NOTICES.md)
4. With a supported Node.js version, npm, Chrome, PHP, and Composer available, run the quality checks below. Review them along with the coverage, actual browser results, and the bundle report. Use the [Livewire fixture instructions](livewire.md#run-the-browser-fixtures) for PHP prerequisites.
5. Run the npm dependency checks and both Composer fixture audits. Verify the pinned input hashes, rerun the [currency metadata verifier](currency-data.md#source-and-update-procedure), and compare the codes with the dated ČSÚ workbook. Inspect bundles, declarations, and embedded source-map content for unintended inputs. Record failed or unavailable checks when reviewing the results.

```sh
npm ci
npm run release:check
npm audit --json
npm audit --omit=dev --json
npm audit signatures --json
composer --working-dir=scripts/fixtures/livewire/3 audit --locked --format=json
composer --working-dir=scripts/fixtures/livewire/4 audit --locked --format=json
```

Run `npm pack --dry-run --json` after building, then create the actual tarball in an existing directory outside the checkout. Inspect the tarball contents, record its SHA-256 and npm integrity value, and install it in a fresh ESM consumer. The distribution test also installs a tarball offline and verifies its public imports, TypeScript declarations, and reachable files.

```sh
npm pack --json --pack-destination /path/to/release
npm install --offline --ignore-scripts /path/to/release/zarbinco-quantity-kit-1.0.0.tgz
```

Run the installation command from the fresh consumer directory.

## Confirm publishing prerequisites

Check the package and version against the public registry and confirm the intended scope permissions in npm. A missing public registry entry does not establish ownership or publishing permission. Confirm the maintainer's authentication and two-factor publishing requirements directly in npm. Keep credentials out of source files and workflows. [Scoped public packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/) · [npm two-factor publishing requirements](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification/)

```sh
npm view @zarbinco/quantity-kit --json --registry=https://registry.npmjs.org/
npm view @zarbinco/quantity-kit@1.0.0 version --registry=https://registry.npmjs.org/
```

After all required licensing and technical checks pass, confirm that the publication artifact has `private: false`, `license: "MIT"`, and `publishConfig.access: "public"`. Repeat the release checks and pack the final configuration. Record the exact tarball path, SHA-256, npm integrity value, and clean consumer results in the review. Record the actual release date in the changelog when known.

## Publish and verify

The authorized maintainer publishes manually. Verify the checksum against the final review and use the exact inspected publication tarball.

```sh
npm publish /path/to/release/zarbinco-quantity-kit-1.0.0.tgz --access public --registry=https://registry.npmjs.org/
```

Verify the registry's version, package metadata, and integrity value. Install `@zarbinco/quantity-kit@1.0.0` from the public registry in a separate ESM project and try the README examples. Then follow the owner's release process to tag the matching source and publish its GitHub release. npm reserves each published name and version. Publish a new version for corrections. [npm publish](https://docs.npmjs.com/cli/v12/commands/npm-publish/)

CI verifies builds and tests. Publication is a manual maintainer action.

## Versioning

Use Semantic Versioning for the documented public API, including exported types, canonical unit identifiers, option contracts, and machine-readable error codes.

- **Patch** for backward-compatible corrections.
- **Minor** for backward-compatible capabilities and additions to the public API.
- **Major** for incompatible changes such as removing a canonical identifier or an export, tightening accepted inputs, or changing the specified meaning of an option or error code.

Document data updates with their sources and the affected units, currencies, or locales. Corrected names or facts can change displayed output, so record those effects in the release notes. Choose the release type according to the effect on the public contract. Public subpath imports are part of that contract. Internal files and generated chunk names can change between releases.
