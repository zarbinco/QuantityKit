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
import { dirname, join, posix } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import ts from 'typescript'

const npmCli = process.env.npm_execpath
assert.ok(npmCli, 'Run this smoke test with npm run test:distribution.')

const packageName = '@zarbinco/quantity-kit'
const licenseAndNoticeFiles = [
  'LICENSE',
  'LICENSE-UNICODE',
  'THIRD_PARTY_NOTICES.md',
]
const repository = fileURLToPath(new URL('../', import.meta.url))
const publicExports = JSON.parse(
  readFileSync(join(repository, 'package.json'), 'utf8'),
).exports
const publicApi = JSON.parse(
  readFileSync(new URL('./fixtures/public-api.json', import.meta.url), 'utf8'),
)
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
    archive.bundled,
    [],
    'The archive should have no bundled dependencies.',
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
  const packageRoot = dirname(installedManifest)
  assert.deepEqual(
    installed.exports,
    publicExports,
    'The installed package should expose the declared public entry points.',
  )
  assert.equal(installed.type, 'module', 'The package should use ESM.')
  assert.equal(
    installed.license,
    'MIT',
    'The packed project license should be MIT.',
  )
  for (const file of licenseAndNoticeFiles) {
    assert.deepEqual(
      readFileSync(join(packageRoot, file)),
      readFileSync(join(repository, file)),
      `The packed ${file} should match the repository file.`,
    )
  }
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

  const packedFiles = archive.files.map(({ path }) => path).sort()
  assert.deepEqual(
    packedFiles,
    expectedFiles(packageRoot, installed.exports),
    'The pack should contain only public entries, reachable build chunks, source maps, and package documentation.',
  )
  verifyPublicApi(packageRoot, installed.exports)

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
  const catalogFixture = fileURLToPath(
    new URL('./fixtures/catalog-consumer.mjs', import.meta.url),
  )
  copyFileSync(catalogFixture, join(consumer, 'catalog-consumer.mjs'))
  execFileSync(process.execPath, [join(consumer, 'catalog-consumer.mjs')], {
    cwd: consumer,
    stdio: 'inherit',
  })
  process.stdout.write(
    'Verified the packed public API, licenses and notices, TypeScript declarations, and cross-entry conversion in JavaScript and TypeScript.\n',
  )
} finally {
  assert.equal(dirname(realpathSync(consumer)), temporaryRoot)
  rmSync(consumer, { recursive: true, force: true, maxRetries: 3 })
}

function verifyPublicApi(packageRoot, exports) {
  const entries = Object.keys(exports).sort()
  assert.deepEqual(entries, Object.keys(publicApi).sort())
  const specifiers = entries.map((entry) => packageName + entry.slice(1))
  const output = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '--eval',
      `const specifiers = JSON.parse(process.argv[1])
       const names = await Promise.all(specifiers.map(async (name) =>
         Object.keys(await import(name)).sort()))
       process.stdout.write(JSON.stringify(names))`,
      JSON.stringify(specifiers),
    ],
    { cwd: consumer, encoding: 'utf8' },
  )
  const runtimeExports = JSON.parse(output)
  const declarationPaths = entries.map((entry) =>
    join(packageRoot, exports[entry].types),
  )
  const program = ts.createProgram(declarationPaths, {
    module: ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2020,
    types: [],
  })
  const checker = program.getTypeChecker()
  for (const [index, entry] of entries.entries()) {
    const expected = publicApi[entry]
    assert.deepEqual(
      runtimeExports[index],
      expected.runtime,
      `${entry} runtime API`,
    )
    const declaration = program.getSourceFile(declarationPaths[index])
    const symbol = declaration && checker.getSymbolAtLocation(declaration)
    assert.ok(symbol, `Expected a declaration module for ${entry}.`)
    const names = checker
      .getExportsOfModule(symbol)
      .map((item) => item.getName())
    assert.deepEqual(
      names.sort(),
      [...expected.runtime, ...expected.types].sort(),
      `${entry} declaration API`,
    )
  }
}

function expectedFiles(packageRoot, exports) {
  const files = new Set([...licenseAndNoticeFiles, 'README.md', 'package.json'])
  const pending = Object.values(exports).flatMap(({ import: js, types }) => {
    assert.match(js, /^\.\/dist\/.+\.js$/u)
    assert.equal(types, js.replace(/\.js$/u, '.d.ts'))
    return [js.slice(2), types.slice(2)]
  })
  while (pending.length > 0) {
    const file = pending.pop()
    if (files.has(file)) continue
    assert.match(file, /^dist\/.+\.(?:js|d\.ts)$/u)
    const content = readFileSync(join(packageRoot, file), 'utf8')
    files.add(file)
    if (file.endsWith('.js')) {
      const sourceMap = /\/\/# sourceMappingURL=(\S+)\s*$/u.exec(content)
      if (sourceMap === null) {
        assert.match(
          content.trim(),
          /^(?:export \{[^}]+\} from "[^"]+";\s*)+$/u,
          `Expected a source map for ${file}.`,
        )
      } else {
        assert.equal(sourceMap[1], `${posix.basename(file)}.map`)
        files.add(`${file}.map`)
      }
    }

    for (const { fileName } of ts.preProcessFile(content, true, true)
      .importedFiles) {
      assert.match(
        fileName,
        /^\.{1,2}\//u,
        `An external import in ${file} would require a runtime dependency.`,
      )
      const path = posix.join(posix.dirname(file), fileName)
      pending.push(
        file.endsWith('.d.ts') ? path.replace(/\.js$/u, '.d.ts') : path,
      )
    }
  }
  return [...files].sort()
}
