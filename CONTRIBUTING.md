# Contributing to QuantityKit

Use a current patch of Node.js 22, 24, or 26 and the bundled npm. Run `npm ci` to install dependencies from the lockfile and `npm run check` before submitting a change. Run `npm run test:coverage` when changing runtime behavior and `npm run build` before running the distribution test on its own.

Keep runtime modules browser-compatible and free of framework dependencies. Favor functions, explicit inputs, and per-instance state. Preserve public behavior with tests, and update the README and architecture document when a public contract changes. See [Architecture](docs/architecture.md) for module boundaries and design decisions.

Test observable behavior, including invalid input and relevant edge cases. When updating a development dependency, update `package-lock.json` with npm and run the quality gate.

For changes to browser or framework behavior, build the playground with `npm run build:playground` and run `npm run test:alpine-browser` and `npm run test:playground` with Chrome available. The Livewire fixtures also require PHP and Composer. For the release verification command and external checks, use the [release guide](docs/releasing.md).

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
