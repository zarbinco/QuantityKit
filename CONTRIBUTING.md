# Contributing to QuantityKit

Use a current patch of Node.js 22, 24, or 26 and the bundled npm. Run `npm ci` to install dependencies from the lockfile and `npm run check` before submitting a change. Run `npm run test:coverage` when changing runtime behavior and `npm run build` before running the distribution test on its own.

Keep runtime modules browser-compatible and free of framework dependencies. Favor functions, explicit inputs, and per-instance state. Preserve public behavior with tests, and update the README and architecture document when a public contract changes. See [Architecture](docs/architecture.md) for module boundaries and design decisions.

Test observable behavior, including invalid input and relevant edge cases. When updating a development dependency, update `package-lock.json` with npm and run the quality gate.

For changes to browser or framework behavior, build the playground with `npm run build:playground` and run `npm run test:alpine-browser` and `npm run test:playground` with Chrome available. The Livewire fixtures also require PHP and Composer. For the release verification command and external checks, use the [release guide](docs/releasing.md).

## Bundle size reporting

Run `npm run report:bundle` to build the library and produce `.bundle-report/bundle-report.json` and `.bundle-report/bundle-size.svg`. Once dependencies are installed, the command works offline on Windows and Linux without GitHub authentication. Local measurements include changes in your worktree, and the source revision identifies the checked-out commit when Git is available.

The verifier installs the packed npm package into a temporary consumer and bundles each import scenario independently as browser-targeted ES2020 ESM with the locked Rolldown version. The JSON records raw, gzipped, minified, and minified-plus-gzipped byte counts for every workload. The chart uses minified-plus-gzipped sizes in decimal kilobytes. Scenarios are independent and exclude host Alpine.js and Livewire runtimes. Packed and unpacked npm sizes describe the complete npm distribution.

To add a chart workload, give its definition in `scripts/check-browser-bundles.mjs` a stable identifier and add its tree-shaking expectations. Add that identifier to `bundleChartWorkloadIds` in `scripts/bundle-report.mjs` and update the chart selection test. Run the local report command to check the result.

GitHub Actions refreshes the public report branch after all verification jobs pass for a push to `main`. The publication job uses the built-in `GITHUB_TOKEN` with `contents: write`. If GitHub rejects the update, check the repository's Actions policies and the rulesets for `bundle-report` so the workflow can create and update that branch.

## Packed browser smoke test

When Chrome is available, use a detached installation of the packed package to test the public catalog imports in a real browser. This PowerShell 7 example uses the default Chrome installation path on Windows.

```powershell
npm run build
$consumer = [System.IO.Directory]::CreateTempSubdirectory('quantitykit-browser-').FullName
npm pack --ignore-scripts --pack-destination $consumer
$archive = Get-ChildItem -LiteralPath $consumer -Filter '*.tgz'
[System.IO.File]::WriteAllText((Join-Path $consumer 'package.json'), '{"private":true,"type":"module"}')
Push-Location -LiteralPath $consumer
try {
  npm install --offline --ignore-scripts --no-audit --no-fund --no-package-lock --no-save "./$($archive.Name)"
} finally {
  Pop-Location
}
node scripts/check-catalog-browser.mjs $consumer 'C:\Program Files\Google\Chrome\Application\chrome.exe'
```

The runner creates an ES2020 browser bundle from the detached installation, checks it in Headless Chrome, and removes its fixture and browser profile. The detached installation and tarball are disposable.
