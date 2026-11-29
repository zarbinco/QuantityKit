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
  currencySelectionDate,
  czechNumericCodes,
  metadataOnlyClassifications,
} from './currency-source-manifest.mjs'

const [cldrCommonDirectory, mode, ...extra] = process.argv.slice(2)
if (
  !cldrCommonDirectory ||
  (mode !== undefined && mode !== '--write') ||
  extra.length !== 0
) {
  throw new Error(
    'Provide the pinned CLDR common directory, with --write to update the checked-in data.',
  )
}

const cldr = Object.fromEntries(
  Object.entries(cldrFiles).map(([path, hash]) => [
    path,
    readSnapshot(join(cldrCommonDirectory, path), hash),
  ]),
)
const supplemental = cldr['supplemental/supplementalData.xml']
const ordinary = selectOrdinaryCurrencies(
  cldr['validity/currency.xml'],
  supplemental,
)
const { facts, names, symbols } = collectData(cldr, ordinary)

const generatedFiles = {
  'src/catalog/currencies/verified-data.ts': `
export const verifiedCurrencySource = { publishedAt: ${JSON.stringify(currencySelectionDate)}, cldrRelease: ${JSON.stringify(cldrRelease)} } as const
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

process.stdout.write(
  `${mode === '--write' ? 'Generated' : 'Verified'} ${ordinary.length} ordinary currencies and ${facts.length - ordinary.length} metadata-only records for ${currencySelectionDate} from pinned CLDR ${cldrRelease} inputs and maintained Czech codebook mappings.\n`,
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
      (from === undefined || from <= currencySelectionDate) &&
      (to === undefined || to >= currencySelectionDate)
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

function collectData(cldr, ordinary) {
  const supplemental = cldr['supplemental/supplementalData.xml']
  const numericMappings = new Map(
    Array.from(
      supplemental.matchAll(
        /<currencyCodes type="([A-Z]{3})" numeric="(\d{1,3})"\s*\/>/gu,
      ),
      ([, code, numeric]) => [code, numeric.padStart(3, '0')],
    ),
  )
  const codes = [
    ...ordinary,
    ...Object.keys(metadataOnlyClassifications),
  ].sort()
  assert.equal(
    new Set(codes).size,
    codes.length,
    'Selected currency codes overlap.',
  )
  for (const [code, numeric] of Object.entries(czechNumericCodes)) {
    assert.ok(
      codes.includes(code) && !numericMappings.has(code),
      `The Czech codebook mapping for ${code} is not needed by this selection.`,
    )
    numericMappings.set(code, numeric)
  }
  const displayDigits = new Map(
    Array.from(
      supplemental.matchAll(
        /<info iso4217="([A-Z]+)" digits="(\d+)"[^>]*\/>/gu,
      ),
      ([, code, digits]) => [code, Number(digits)],
    ),
  )
  const defaultDigits = displayDigits.get('DEFAULT')
  assert.ok(
    defaultDigits !== undefined,
    'The CLDR display precision default is missing.',
  )

  const english = readNames(cldr['main/en.xml'])
  const british = readNames(cldr['main/en_GB.xml'])
  const persian = readNames(cldr['main/fa.xml'])
  const facts = []
  const names = []
  const symbols = {}
  for (const code of codes) {
    const numericCode = numericMappings.get(code)
    assert.match(
      numericCode ?? '',
      /^\d{3}$/u,
      `${code} must have a three-digit numeric code.`,
    )

    const localization = currencyLabelOverrides[code] ?? {}
    const en = english.get(code)
    const name = localization.name ?? en?.name
    assert.ok(name, `${code} has no currency name.`)
    const classification = metadataOnlyClassifications[code]
    if (classification !== undefined) {
      facts.push([code, numericCode, name, null, classification])
      continue
    }

    const displayDecimalPlaces = displayDigits.get(code) ?? defaultDigits
    facts.push([code, numericCode, name, displayDecimalPlaces])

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
