import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { renderBundleSizeSvg, validateBundleReport } from './bundle-report.mjs'

const mainRef = 'refs/heads/main'
const reportRef = 'refs/heads/bundle-report'
const reportFiles = ['bundle-report.json', 'bundle-size.svg']
const repository = fileURLToPath(new URL('../', import.meta.url))
const [directory, ...extra] = process.argv.slice(2)

assert.ok(
  directory && extra.length === 0,
  'Provide the downloaded report directory.',
)
assert.ok(
  process.env.GITHUB_ACTIONS === 'true' &&
    process.env.GITHUB_EVENT_NAME === 'push' &&
    process.env.GITHUB_REF === mainRef &&
    process.env.GITHUB_REPOSITORY?.toLowerCase() === 'zarbinco/quantitykit',
  'Bundle report publication requires a push to QuantityKit main in GitHub Actions.',
)

const { GITHUB_SHA: sourceCommit, GITHUB_RUN_NUMBER: runNumber } = process.env
assert.match(
  sourceCommit ?? '',
  /^[a-f0-9]{40}$/u,
  'Invalid workflow source commit.',
)
assert.match(runNumber ?? '', /^[1-9]\d*$/u, 'Invalid workflow run number.')
assert.equal(
  git(['rev-parse', 'HEAD']),
  sourceCommit,
  'The checkout does not match the workflow source.',
)

const files = readdirSync(directory, { withFileTypes: true })
assert.deepEqual(
  files.map(({ name }) => name).sort(),
  reportFiles,
  'The artifact must contain exactly the JSON report and SVG chart.',
)
assert.ok(
  files.every((file) => file.isFile()),
  'The artifact entries must be regular files.',
)
const [json, svg] = reportFiles.map((name) =>
  readFileSync(join(directory, name)),
)
const report = JSON.parse(json.toString('utf8'))
validateBundleReport(report)
assert.equal(
  report.sourceCommit,
  sourceCommit,
  'The report does not match the workflow source.',
)
const manifest = JSON.parse(
  readFileSync(join(repository, 'package.json'), 'utf8'),
)
assert.equal(
  report.packageName,
  manifest.name,
  'Unexpected report package name.',
)
assert.equal(
  report.packageVersion,
  manifest.version,
  'Unexpected report package version.',
)
assert.ok(
  svg.equals(Buffer.from(renderBundleSizeSvg(report))),
  'The SVG must match the chart rendered from the validated JSON report.',
)

publish([json, svg])

function publish(contents) {
  const current = remoteRefs()
  const mainHead = fetchMainHead(current.get(mainRef))
  if (!isAncestor(sourceCommit, mainHead)) {
    reportOutdated()
    return
  }

  const parent = current.get(reportRef)
  if (parent !== undefined) {
    git(['fetch', '--no-tags', 'origin', parent])
    assert.deepEqual(
      git(['ls-tree', '--name-only', parent]).split('\n'),
      reportFiles,
      'The bundle-report branch already contains unexpected files. Review the branch before publishing.',
    )
    if (alreadyPublishedNewerReport(parent, mainHead)) {
      process.stdout.write(
        'A newer workflow already published the bundle report.\n',
      )
      return
    }
  }

  // Build a tree containing only the validated files without changing the checkout.
  const entries = reportFiles.map((name, index) => {
    const blob = git(['hash-object', '-w', '--stdin'], contents[index])
    return `100644 blob ${blob}\t${name}\n`
  })
  const tree = git(['mktree'], entries.join(''))
  if (parent !== undefined && git(['rev-parse', `${parent}^{tree}`]) === tree) {
    process.stdout.write('The bundle report is already current.\n')
    return
  }
  const commit = git([
    '-c',
    'user.name=github-actions[bot]',
    '-c',
    'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit-tree',
    tree,
    ...(parent === undefined ? [] : ['-p', parent]),
    '-m',
    'docs: update browser bundle report',
    '-m',
    `Workflow-Run: ${runNumber}`,
  ])

  const latest = remoteRefs()
  if (!isAncestor(sourceCommit, fetchMainHead(latest.get(mainRef)))) {
    reportOutdated()
    return
  }
  assert.equal(
    latest.get(reportRef),
    parent,
    'The bundle-report branch changed during publication. Rerun the publication job.',
  )
  try {
    git(['push', '--no-follow-tags', 'origin', `${commit}:${reportRef}`])
  } catch (cause) {
    throw new Error(
      'Could not update bundle-report. Confirm the Actions GITHUB_TOKEN can write repository contents and branch rules permit direct report updates.',
      { cause },
    )
  }
  process.stdout.write(`Published the bundle report for ${sourceCommit}.\n`)
}

function remoteRefs() {
  const refs = new Map(
    git(['ls-remote', '--refs', 'origin', mainRef, reportRef])
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [commit, ref] = line.split('\t')
        return [ref, commit]
      }),
  )
  assert.ok(
    refs.has(mainRef),
    'The origin remote does not expose the main branch.',
  )
  return refs
}

function fetchMainHead(remoteHead) {
  if (hasCommit(remoteHead)) return remoteHead
  git(['fetch', '--no-tags', 'origin', mainRef])
  return git(['rev-parse', 'FETCH_HEAD'])
}

function alreadyPublishedNewerReport(parent, mainHead) {
  const previousSource = JSON.parse(
    git(['show', `${parent}:bundle-report.json`]),
  ).sourceCommit
  assert.match(
    previousSource ?? '',
    /^[a-f0-9]{40}$/u,
    'The existing bundle report does not identify its source commit.',
  )
  if (
    previousSource !== sourceCommit &&
    hasCommit(previousSource) &&
    isAncestor(previousSource, mainHead)
  ) {
    if (isAncestor(sourceCommit, previousSource)) return true
    if (isAncestor(previousSource, sourceCommit)) return false
  }

  // Run numbers order reports if their commits cannot be ordered on current main.
  const previousRun = git([
    'show',
    '-s',
    '--format=%(trailers:key=Workflow-Run,valueonly)',
    parent,
  ])
  return (
    /^[1-9]\d*$/u.test(previousRun) && BigInt(previousRun) > BigInt(runNumber)
  )
}

function reportOutdated() {
  process.stdout.write(
    'The workflow commit is no longer in main history. No report was published.\n',
  )
}

function hasCommit(commit) {
  return gitTest(['rev-parse', '--verify', '--quiet', `${commit}^{commit}`])
}

function isAncestor(ancestor, descendant) {
  return gitTest(['merge-base', '--is-ancestor', ancestor, descendant])
}

function gitTest(args) {
  const result = spawnSync('git', args, { cwd: repository, encoding: 'utf8' })
  if (result.error) throw result.error
  if (result.status === 0 || result.status === 1) return result.status === 0
  throw new Error(`git ${args.join(' ')} failed. ${result.stderr.trim()}`)
}

function git(args, input) {
  return execFileSync('git', args, {
    cwd: repository,
    encoding: 'utf8',
    input,
  }).trim()
}
