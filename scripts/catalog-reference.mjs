import { readFile, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { URL } from 'node:url'
import { BINARY_PREFIXES, SI_PREFIXES } from '@zarbinco/quantity-kit'
import {
  createStandardRegistry,
  standardCatalogs,
} from '@zarbinco/quantity-kit/catalog/all'
import { iranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { densityBridgeCatalog } from '@zarbinco/quantity-kit/catalog/density'
import { getUnitLocalization } from '@zarbinco/quantity-kit/catalog/localization'
import { format } from 'prettier'

const output = new URL('../docs/unit-reference.md', import.meta.url)
const [option, ...extraOptions] = process.argv.slice(2)
if (
  (option !== undefined && option !== '--check') ||
  extraOptions.length !== 0
) {
  throw new Error('Use node scripts/catalog-reference.mjs [--check].')
}

const optionalCatalogs = [densityBridgeCatalog, iranianRialTomanCatalog]
const registry = createStandardRegistry({ catalogs: optionalCatalogs })
const families = [...standardCatalogs, ...optionalCatalogs].sort(
  compareCatalogs,
)
const familyIds = new Set(families.map(({ id }) => id))
const catalogList = listCatalogs(families)
const aliases = listAliases(catalogList)
const prefixFamilies = localizedPrefixFamilies(registry)
const sections = [
  '# Standard unit reference',
  'This reference lists each registered unit in the standard catalogs and the opt-in Iranian monetary profile. In each equation, `x` is an amount in the listed unit, and the result is in the group’s reference unit. The exactness column describes the underlying definition.',
  'Localized names show singular and plural forms where they differ. The [currency data guide](currency-data.md) covers the ISO snapshot and metadata-only codes.',
  `The [prefix families](#prefixed-unit-families) cover ${prefixFamilies.reduce((total, family) => total + family.ids.length, 0)} localized identities, including units that can be derived on demand.`,
  'To rebuild this reference, run `npm run build` and `node scripts/catalog-reference.mjs`. Use `node scripts/catalog-reference.mjs --check` to verify that it matches the build.',
]

const knownUnits = new Set()
for (const catalog of families) {
  const ids = listCatalogs([catalog])
    .filter((member) => member.id === catalog.id || !familyIds.has(member.id))
    .flatMap((member) => (member.units ?? []).map(({ id }) => id))
    .filter((id) => !knownUnits.has(id))
    .sort(lexical)
  if (ids.length === 0) continue
  const units = ids.map((id) => {
    const unit = registry.getUnit(id)
    if (unit === undefined || knownUnits.has(id))
      throw new Error(`Unexpected reference unit ${id}.`)
    knownUnits.add(id)
    return unit
  })
  sections.push(
    `## ${code(catalog.id)}`,
    ...(catalog === iranianRialTomanCatalog
      ? ['Opt-in legacy profile with version `legacy-10-rial-v1`.']
      : []),
    markdownTable(
      [
        'Canonical unit',
        'Symbol',
        'Quantity kind',
        'Group',
        'Reference unit',
        'Reference calculation',
        'Exactness',
        'Standard codes',
        'Aliases',
      ],
      units.map((unit) => {
        const group = registry.getGroup(unit.group)
        if (group === undefined)
          throw new Error(`Missing reference group for ${unit.id}.`)
        return [
          code(unit.id),
          unit.symbol === undefined ? '—' : code(unit.symbol),
          code(unit.quantityKind),
          code(unit.group),
          code(group.referenceUnit),
          code(equation(unit.model)),
          unit.exactness,
          codeList(
            (unit.standardCodes ?? []).map(
              ({ scheme, code: value }) => `${scheme}:${value}`,
            ),
          ),
          codeList(aliases.get(unit.id) ?? []),
        ]
      }),
    ),
    markdownTable(
      ['Canonical unit', 'en-US', 'en-GB', 'fa-IR'],
      units.map(({ id }) => [
        code(id),
        localizedName(id, 'en-US'),
        localizedName(id, 'en-GB'),
        localizedName(id, 'fa-IR'),
      ]),
    ),
  )
}
if (knownUnits.size !== registry.listUnits().length) {
  throw new Error('The catalog reference must include every registered unit.')
}

sections.push(
  '## Prefixed unit families',
  'Registered units appear in the main tables. Other identities in these families have localized names and can be derived using the [prefix and compound APIs](standard-catalogs.md#prefixed-units-and-compound-names). The prefix name replaces `{prefix}`. Square and cubic metre factors use the second or third power of the linear prefix factor.',
  `SI prefix names in ascending scale order are ${SI_PREFIXES.map(({ name }) => code(name)).join(', ')}. Binary prefix names are ${BINARY_PREFIXES.map(({ name }) => code(name)).join(', ')}.`,
  markdownTable(
    [
      'Base unit',
      'Prefix system',
      'Canonical pattern',
      'Localized',
      'Registered',
    ],
    prefixFamilies.map(({ base, system, template, ids }) => [
      code(base),
      system,
      code(template),
      String(ids.length),
      String(ids.filter((id) => knownUnits.has(id)).length),
    ]),
  ),
  '## Reference domains',
  'Domain bounds are inclusive and apply before or after the relevant reference calculation.',
  markdownTable(
    ['Group', 'Reference unit', 'Minimum', 'Maximum'],
    [...new Set(registry.listUnits().map(({ group }) => group))]
      .sort(lexical)
      .flatMap((id) => {
        const { referenceUnit, domain } = registry.getGroup(id)
        return domain === undefined
          ? []
          : [
              [
                code(id),
                code(referenceUnit),
                domainBound(domain.minimum),
                domainBound(domain.maximum),
              ],
            ]
      }),
  ),
  '## Conversion relationships',
  markdownTable(
    [
      'Relationship',
      'Source group',
      'Target group',
      'Operation',
      'Reverse',
      'Exactness',
      'Availability',
    ],
    catalogList
      .flatMap((catalog) =>
        (catalog.relationships ?? []).map(({ id }) => [
          catalog,
          registry.getRelationship(id),
        ]),
      )
      .sort(([, left], [, right]) => lexical(left.id, right.id))
      .map(([catalog, relationship]) => [
        code(relationship.id),
        code(relationship.sourceGroup),
        code(relationship.targetGroup),
        relationshipLabel(relationship),
        (
          relationship.type === 'nonlinear'
            ? relationship.reverse !== undefined
            : relationship.reversible
        )
          ? 'yes'
          : '—',
        relationship.exactness,
        optionalCatalogs.includes(catalog)
          ? `Opt-in ${code(catalog.id)}`
          : 'Standard',
      ]),
  ),
)

const reference = await format(`${sections.join('\n\n')}\n`, {
  parser: 'markdown',
  filepath: output.pathname,
})
if (option === '--check') {
  const checkedIn = (await readFile(output, 'utf8')).replaceAll('\r\n', '\n')
  if (checkedIn !== reference)
    throw new Error('The unit reference differs from the built catalogs.')
  process.stdout.write(`Verified the reference for ${knownUnits.size} units.\n`)
} else {
  await writeFile(output, reference)
  process.stdout.write(`Wrote the reference for ${knownUnits.size} units.\n`)
}

function listCatalogs(catalogs) {
  const found = new Map()
  function visit(catalog) {
    if (found.has(catalog.id)) return
    found.set(catalog.id, catalog)
    for (const dependency of catalog.dependencies ?? []) visit(dependency)
  }
  for (const catalog of catalogs) visit(catalog)
  return [...found.values()].sort(compareCatalogs)
}

function compareCatalogs(left, right) {
  return lexical(left.id, right.id)
}

function listAliases(catalogs) {
  const byUnit = new Map()
  for (const catalog of catalogs) {
    for (const [alias, id] of catalog.aliases ?? []) {
      const list = byUnit.get(id) ?? []
      list.push(
        typeof alias === 'number' ? String(alias) : JSON.stringify(alias),
      )
      byUnit.set(id, list)
    }
  }
  return byUnit
}

function localizedName(id, locale) {
  const localization = getUnitLocalization(id, locale)
  if (localization === undefined)
    throw new Error(`Missing ${locale} localization for ${id}.`)
  const { one, other } = localization.long
  return one === undefined || one === other ? other : `${one} / ${other}`
}

function localizedPrefixFamilies(registry) {
  const entries = registry.listUnits().flatMap(({ id: base, prefixes }) => {
    const [family, name] = base.split('.')
    return (prefixes ?? []).map((system) => ({
      base,
      system,
      template: `${family}.{prefix}${name}`,
    }))
  })
  entries.push(
    {
      base: 'area.square-meter',
      system: 'si',
      template: 'area.square-{prefix}meter',
    },
    {
      base: 'volume.cubic-meter',
      system: 'si',
      template: 'volume.cubic-{prefix}meter',
    },
  )
  return entries
    .sort(
      (left, right) =>
        lexical(left.template, right.template) ||
        lexical(left.system, right.system),
    )
    .map((entry) => {
      const prefixes = entry.system === 'si' ? SI_PREFIXES : BINARY_PREFIXES
      const ids = prefixes.map(({ name }) =>
        entry.template.replace('{prefix}', name),
      )
      for (const id of ids) {
        for (const locale of ['fa-IR', 'en-US', 'en-GB']) {
          const names = getUnitLocalization(id, locale)
          if (!names?.long.one || !names.long.other || !names.symbol) {
            throw new Error(`Missing ${locale} prefix localization for ${id}.`)
          }
        }
      }
      return { ...entry, ids }
    })
}

function equation(model) {
  if (model.type === 'multiplicative') return `x × ${rational(model.factor)}`
  const offset = rational(model.offset)
  return offset.startsWith('-')
    ? `x × ${rational(model.scale)} − ${offset.slice(1)}`
    : `x × ${rational(model.scale)} + ${offset}`
}

function rational({ numerator, denominator }) {
  return denominator === '1' ? numerator : `${numerator}/${denominator}`
}

function domainBound(value) {
  return value === undefined ? '—' : code(rational(value))
}

function relationshipLabel(relationship) {
  switch (relationship.type) {
    case 'reciprocal':
      return code(`${rational(relationship.factor)} ÷ x`)
    case 'contextual': {
      const { name, unit } = relationship.parameter
      const operator = relationship.operation === 'multiply' ? '×' : '÷'
      return `${code(`x ${operator} ${name}`)}${unit === undefined ? '' : ` with ${name} in ${code(unit)}`}`
    }
    case 'nonlinear':
      return 'Registered nonlinear function'
  }
}

function markdownTable(headings, rows) {
  return [
    formatRow(headings),
    formatRow(headings.map(() => '---')),
    ...rows.map(formatRow),
  ].join('\n')
}

function formatRow(cells) {
  return `| ${cells.map((value) => value.replaceAll('|', '\\|')).join(' | ')} |`
}

function code(text) {
  return `\`${text}\``
}

function codeList(values) {
  return values.length === 0
    ? '—'
    : values.slice().sort(lexical).map(code).join(', ')
}

function lexical(left, right) {
  return left < right ? -1 : left > right ? 1 : 0
}
