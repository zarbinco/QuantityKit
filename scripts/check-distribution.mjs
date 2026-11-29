import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

const npmCli = process.env.npm_execpath
assert.ok(npmCli, 'Run this smoke test with npm run test:distribution.')

const packageName = '@zarbinco/quantity-kit'
const repository = fileURLToPath(new URL('../', import.meta.url))
const temporaryRoot = realpathSync(tmpdir())
const consumer = mkdtempSync(join(temporaryRoot, 'quantitykit-consumer-'))

try {
  const packOutput = execFileSync(
    process.execPath,
    [
      npmCli,
      'pack',
      '--json',
      '--ignore-scripts',
      '--pack-destination',
      consumer,
    ],
    { cwd: repository, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  )
  const packResult = JSON.parse(packOutput)
  // npm 12 keys the result by package name. Earlier versions return an array.
  const archive = Array.isArray(packResult)
    ? packResult[0]
    : packResult[packageName]
  assert.equal(
    archive?.name,
    packageName,
    'npm should pack the expected package.',
  )
  assert.deepEqual(
    archive.files.map(({ path }) => path).sort(),
    [
      'README.md',
      'dist/index.d.ts',
      'dist/index.js',
      'dist/index.js.map',
      'package.json',
    ],
    'The archive should contain only the distribution files and package metadata.',
  )

  writeFileSync(
    join(consumer, 'package.json'),
    '{"private":true,"type":"module"}\n',
  )
  execFileSync(
    process.execPath,
    [
      npmCli,
      'install',
      '--prefix',
      consumer,
      '--offline',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--no-package-lock',
      '--no-save',
      `./${archive.filename}`,
    ],
    { cwd: consumer, stdio: 'inherit' },
  )

  const installedManifest = join(
    consumer,
    'node_modules',
    packageName,
    'package.json',
  )
  const installed = JSON.parse(readFileSync(installedManifest, 'utf8'))
  assert.deepEqual(
    Object.keys(installed.exports),
    ['.'],
    'Only the root entry point is public.',
  )
  assert.equal(installed.type, 'module', 'The package should use ESM.')
  assert.deepEqual(
    installed.exports['.'],
    { types: './dist/index.d.ts', import: './dist/index.js' },
    'The public entry point should provide ESM and its declarations.',
  )
  for (const field of [
    'dependencies',
    'optionalDependencies',
    'peerDependencies',
  ]) {
    assert.deepEqual(
      installed[field] ?? {},
      {},
      `The package should have no ${field}.`,
    )
  }

  const fixture = fileURLToPath(
    new URL('./fixtures/package-consumer.mts', import.meta.url),
  )
  copyFileSync(fixture, join(consumer, 'package-consumer.mts'))
  execFileSync(
    process.execPath,
    [
      join(repository, 'node_modules', 'typescript', 'bin', 'tsc'),
      '--ignoreConfig',
      '--strict',
      '--exactOptionalPropertyTypes',
      '--target',
      'ES2020',
      '--lib',
      'ES2020',
      '--module',
      'NodeNext',
      'package-consumer.mts',
    ],
    { cwd: consumer, stdio: 'inherit' },
  )
  execFileSync(process.execPath, [join(consumer, 'package-consumer.mjs')], {
    cwd: consumer,
    stdio: 'inherit',
  })
  process.stdout.write(
    'Verified the packed files, ESM entry point, TypeScript declarations, and registry-backed conversions.\n',
  )
} finally {
  assert.equal(dirname(realpathSync(consumer)), temporaryRoot)
  rmSync(consumer, { recursive: true, force: true, maxRetries: 3 })
}
