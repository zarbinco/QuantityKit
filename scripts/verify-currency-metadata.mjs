import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { format, resolveConfig } from 'prettier'
import { currencyLabelOverrides } from './currency-label-overrides.mjs'
import {
  additionalOrdinaryNames,
  cldrFiles,
  cldrRelease,
  minorUnitOverrides,
  nonOrdinaryCodes,
  numericCodeOverrides,
  retainedMetadataOnly,
  sixPublicationDate,
  sixSha256,
} from './currency-source-manifest.mjs'

const [sixPath, cldrCommonDirectory, mode, ...extra] = process.argv.slice(2)
if (
  !sixPath ||
  !cldrCommonDirectory ||
  (mode !== undefined && mode !== '--write') ||
  extra.length !== 0
) {
  throw new Error(
    'Provide the SIX List One XML and the CLDR common directory, with --write to update the checked-in data.',
  )
}

const sixXml = readSnapshot(sixPath, sixSha256)
const cldr = Object.fromEntries(
  Object.entries(cldrFiles).map(([path, hash]) => [
    path,
    readSnapshot(join(cldrCommonDirectory, path), hash),
  ]),
)
const six = readSix(sixXml)
const supplemental = cldr['supplemental/supplementalData.xml']
const ordinary = selectOrdinaryCurrencies(
  cldr['validity/currency.xml'],
  supplemental,
)
verifySixCoverage(six, ordinary)
const { facts, names, symbols } = collectData(six, cldr, ordinary)

const generatedFiles = {
  'src/catalog/currencies/verified-data.ts': `
export const verifiedCurrencySource = { publishedAt: ${JSON.stringify(sixPublicationDate)}, cldrRelease: ${JSON.stringify(cldrRelease)} } as const
export const currencyFacts = ${JSON.stringify(facts, null, 2)} as const`,
  'src/catalog/currencies/display-symbols.ts': `
const symbols: Readonly<Record<string, string>> = ${JSON.stringify(symbols, null, 2)}

export function currencyDisplaySymbol(code: string): string {
  return Object.prototype.hasOwnProperty.call(symbols, code) ? (symbols[code] ?? code) : code
}`,
  'src/catalog/names/currency-data.ts': `export const currencyNameRows = ${JSON.stringify(names, null, 2)} as const`,
}

for (const [path, source] of Object.entries(generatedFiles)) {
  const destination = fileURLToPath(new URL(`../${path}`, import.meta.url))
  const formatted = await format(
    `// Maintained through scripts/verify-currency-metadata.mjs.\n${source}\n`,
    {
      ...(await resolveConfig(destination)),
      filepath: destination,
    },
  )
  if (mode === '--write') writeFileSync(destination, formatted)
  else
    assert.equal(
      readFileSync(destination, 'utf8').replaceAll('\r\n', '\n'),
      formatted,
      `Currency data differs from the pinned references in ${path}.`,
    )
}

const unshipped = nonOrdinaryCodes.filter(
  (code) => !Object.hasOwn(retainedMetadataOnly, code),
)
process.stdout.write(
  `Verified ${ordinary.length} ordinary currency definitions and ${facts.length - ordinary.length} metadata-only records against ${six.size} unique SIX List One codes (${sixPublicationDate}).\n`,
)
process.stdout.write(
  `Verified licensed CLDR ${cldrRelease} localization data and all pinned source hashes.\n`,
)
process.stdout.write(
  `Nonordinary List One codes outside the shipped selection: ${unshipped.join(', ')}.\n`,
)

function readSnapshot(path, expectedHash) {
  const file = statSync(path)
  if (!file.isFile() || file.size > 2_097_152) {
    throw new Error(
      'Each reference snapshot must be a regular XML file no larger than two megabytes.',
    )
  }
  const bytes = readFileSync(path)
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    expectedHash,
    `Unexpected source hash for ${path}.`,
  )
  return bytes.toString('utf8')
}

function readSix(xml) {
  const publishedAt = /<ISO_4217\b[^>]*\bPblshd="(\d{4}-\d{2}-\d{2})"/u.exec(
    xml,
  )?.[1]
  assert.equal(
    publishedAt,
    sixPublicationDate,
    'The SIX publication date differs from the pinned snapshot.',
  )
  const rows = new Map()
  for (const [, entry] of xml.matchAll(/<CcyNtry>([\s\S]*?)<\/CcyNtry>/gu)) {
    const code = /<Ccy>([A-Z]{3})<\/Ccy>/u.exec(entry)?.[1]
    if (code === undefined) continue
    const numericCode = /<CcyNbr>(\d{3})<\/CcyNbr>/u.exec(entry)?.[1]
    const exponent = /<CcyMnrUnts>(\d+|N\.A\.)<\/CcyMnrUnts>/u.exec(entry)?.[1]
    assert.ok(
      numericCode !== undefined && exponent !== undefined,
      `${code} has an incomplete SIX row.`,
    )
    const minorUnitExponent = exponent === 'N.A.' ? null : Number(exponent)
    const isFund = /<CcyNm\b[^>]*\bIsFund="true"/u.test(entry)
    const record = { numericCode, minorUnitExponent, isFund }
    if (rows.has(code))
      assert.deepEqual(
        rows.get(code),
        record,
        `${code} has conflicting SIX country rows.`,
      )
    else rows.set(code, record)
  }
  return rows
}

function selectOrdinaryCurrencies(validity, supplemental) {
  const source = validity.replace(/<!--[\s\S]*?-->/gu, '')
  const regular = /<id\s+[^>]*\bidStatus=['"]regular['"][^>]*>([^<]*)<\/id>/u
    .exec(source)?.[1]
    ?.trim()
    .split(/\s+/u)
  assert.ok(
    regular?.every((code) => /^[A-Z]{3}$/u.test(code)),
    'CLDR regular currency codes could not be read.',
  )
  const tender = new Set()
  for (const [, attributes] of supplemental.matchAll(
    /<currency\s+([^>]+)\/>/gu,
  )) {
    const code = readAttribute(attributes, 'iso4217')
    const from = readAttribute(attributes, 'from')
    const to = readAttribute(attributes, 'to')
    if (
      code !== undefined &&
      readAttribute(attributes, 'tender') !== 'false' &&
      (from === undefined || from <= sixPublicationDate) &&
      (to === undefined || to >= sixPublicationDate)
    )
      tender.add(code)
  }
  assert.deepEqual(
    [...tender].sort(),
    regular.sort(),
    'CLDR regular codes and dated tender records differ.',
  )

  return [...tender, ...Object.keys(additionalOrdinaryNames)].sort()
}

function verifySixCoverage(six, ordinary) {
  const explicitExclusions = new Set(nonOrdinaryCodes)
  assert.deepEqual(
    [...new Set([...ordinary, ...explicitExclusions])].sort(),
    [...six.keys()].sort(),
    'An official List One code was added or removed without an explicit classification.',
  )
  assert.deepEqual(
    ordinary,
    [...six.keys()].filter((code) => !explicitExclusions.has(code)).sort(),
    'The classified SIX and CLDR ordinary sets differ.',
  )
  assert.ok(
    ordinary.every((code) => six.get(code)?.isFund === false),
    'A fund code was included as an ordinary currency.',
  )
}

function collectData(six, cldr, ordinary) {
  const supplemental = cldr['supplemental/supplementalData.xml']
  const numericMappings = new Map(
    Array.from(
      supplemental.matchAll(
        /<currencyCodes type="([A-Z]{3})" numeric="(\d{1,3})"\s*\/>/gu,
      ),
      ([, code, numeric]) => [code, numeric.padStart(3, '0')],
    ),
  )
  const displayDigits = new Map(
    Array.from(
      supplemental.matchAll(
        /<info iso4217="([A-Z]+)" digits="(\d+)"[^>]*\/>/gu,
      ),
      ([, code, digits]) => [code, Number(digits)],
    ),
  )
  assert.ok(
    displayDigits.has('DEFAULT'),
    'The CLDR display precision default is missing.',
  )

  const english = readNames(cldr['main/en.xml'])
  const british = readNames(cldr['main/en_GB.xml'])
  const persian = readNames(cldr['main/fa.xml'])
  const facts = []
  const names = []
  const symbols = {}
  const numericDifferences = []
  const exponentDifferences = []
  for (const code of [
    ...ordinary,
    ...Object.keys(retainedMetadataOnly),
  ].sort()) {
    const official = six.get(code)
    assert.ok(official, `${code} is absent from SIX List One.`)
    const cldrNumeric = numericMappings.get(code)
    if (cldrNumeric !== official.numericCode) numericDifferences.push(code)
    const numericCode = numericCodeOverrides[code] ?? cldrNumeric
    assert.equal(
      numericCode,
      official.numericCode,
      `${code} has an unverified numeric currency code.`,
    )

    const localization = currencyLabelOverrides[code] ?? {}
    const en = english.get(code)
    const name = localization.name ?? en?.name
    assert.ok(name, `${code} has no verified currency name.`)
    const special = retainedMetadataOnly[code]
    if (special !== undefined) {
      assert.equal(
        special.minorUnitExponent,
        official.minorUnitExponent,
        `${code} has an unverified ISO minor unit.`,
      )
      facts.push([
        code,
        numericCode,
        name,
        special.minorUnitExponent,
        special.classification,
      ])
      continue
    }

    const cldrDigits = displayDigits.get(code) ?? displayDigits.get('DEFAULT')
    if (cldrDigits !== official.minorUnitExponent)
      exponentDifferences.push(code)
    const minorUnitExponent = minorUnitOverrides[code] ?? cldrDigits
    assert.equal(
      minorUnitExponent,
      official.minorUnitExponent,
      `${code} has an unverified ISO minor unit.`,
    )
    facts.push([code, numericCode, name, minorUnitExponent])

    const fa =
      localization.fa ??
      additionalOrdinaryNames[code] ??
      persian.get(code)?.name
    const [one, other] = localization.en ?? [en?.one, en?.other]
    const gb = british.get(code)
    const [gbOne, gbOther] =
      localization.gb ??
      (localization.en === undefined
        ? [gb?.one ?? one, gb?.other ?? other]
        : [one, other])
    assert.ok(
      fa && one && other && gbOne && gbOther,
      `${code} has incomplete ordinary currency localization.`,
    )
    const symbol = localization.symbol ?? en?.symbol ?? code
    if (symbol !== code) symbols[code] = symbol
    const namesRow = [code, fa, one, other]
    if (gbOne !== one || gbOther !== other) namesRow.push(gbOne, gbOther)
    names.push(namesRow)
  }
  assert.deepEqual(
    numericDifferences,
    Object.keys(numericCodeOverrides).sort(),
    'Numeric overrides must match the verified CLDR differences.',
  )
  assert.deepEqual(
    exponentDifferences,
    Object.keys(minorUnitOverrides).sort(),
    'ISO minor unit overrides must match the verified CLDR display differences.',
  )
  return { facts, names, symbols }
}

function readNames(xml) {
  const names = new Map()
  for (const [, code, body] of xml.matchAll(
    /<currency type="([A-Z]{3})">([\s\S]*?)<\/currency>/gu,
  )) {
    const name = readLabel(body, /<displayName>([^<]*)<\/displayName>/u)
    const one = readLabel(
      body,
      /<displayName count="one">([^<]*)<\/displayName>/u,
    )
    const other = readLabel(
      body,
      /<displayName count="other">([^<]*)<\/displayName>/u,
    )
    const symbol = readLabel(body, /<symbol>([^<]*)<\/symbol>/u)
    names.set(code, { name, one, other, symbol })
  }
  return names
}

function readLabel(body, pattern) {
  const value = pattern.exec(body)?.[1]
  if (value === undefined || value === '↑↑↑' || value === '∅∅∅')
    return undefined
  return value.replace(
    /&(amp|apos|quot|lt|gt|#[0-9]+|#x[0-9a-f]+);/giu,
    (_entity, escaped) => {
      if (escaped.startsWith('#x'))
        return String.fromCodePoint(Number.parseInt(escaped.slice(2), 16))
      if (escaped.startsWith('#'))
        return String.fromCodePoint(Number.parseInt(escaped.slice(1), 10))
      return { amp: '&', apos: "'", quot: '"', lt: '<', gt: '>' }[escaped]
    },
  )
}

function readAttribute(attributes, name) {
  return new RegExp(`\\b${name}="([^"]*)"`, 'u').exec(attributes)?.[1]
}
