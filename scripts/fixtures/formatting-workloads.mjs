import { createPrefixedUnit } from '@zarbinco/quantity-kit'
import { createStandardRegistry } from '@zarbinco/quantity-kit/catalog/all'
import { createIranianRialTomanCatalog } from '@zarbinco/quantity-kit/catalog/currency'
import { createUnitLocalizer } from '@zarbinco/quantity-kit/catalog/localization'
import { createQuantityFormatter } from '@zarbinco/quantity-kit/formatting'

const rounds = 5

export function runFormattingBenchmarks(now) {
  const iranian = createIranianRialTomanCatalog({
    aliases: true,
    legacyIrrAlias: true,
  })
  const registryOptions = { catalogs: [iranian] }
  const buildRegistry = () => createStandardRegistry(registryOptions)
  const standard = buildRegistry()
  const extreme = createPrefixedUnit(
    standard,
    'mass.gram',
    { system: 'si', symbol: 'Q' },
    { id: 'mass.quettagram' },
  )
  const registry = standard.extend({ units: [extreme] })
  const localizerDefinitions = [
    {
      unit: 'mass.quettagram',
      locale: 'en-US',
      long: { one: 'quettagram', other: 'quettagrams' },
    },
  ]
  const buildLocalizer = () => createUnitLocalizer(localizerDefinitions)
  const unitLocalizer = buildLocalizer()
  const formatterOptions = { registry, unitLocalizer }
  const buildFormatter = () => createQuantityFormatter(formatterOptions)
  const {
    formatQuantity,
    formatQuantityDetailed,
    inspectQuantity,
    decomposeQuantity,
  } = buildFormatter()

  const words = { numberStyle: 'words' }
  const persianWords = { ...words, locale: 'fa-IR', inputLocale: 'fa-IR' }
  const splitDuration = { units: ['h', 'min', 's'] }
  const mixedDuration = { mode: 'mixed', ...splitDuration, ...words }
  const carryOptions = {
    mode: 'mixed',
    units: ['kg', 'g'],
    decimalPlaces: 0,
    roundingMode: 'half-up',
  }
  const autoOptions = { mode: 'auto', units: ['t', 'kg', 'g'] }
  const natural = { ...words, decimalStyle: 'natural' }
  const digitsFa = {
    locale: 'fa-IR',
    numberingSystem: 'arabext',
    grouping: true,
  }
  const target = { mode: 'target', to: 'kg' }
  const compactFa = { numberStyle: 'compact', locale: 'fa-IR' }
  const hugeInteger = '1234567890'.repeat(10)
  const typing = ['', '-', '1', '12', '12.', '12.5', '12.50', '12..']
  const carry = formatQuantityDetailed('1999.6', 'g', carryOptions)
  if (
    carry.displayParts.length !== 1 ||
    carry.displayParts[0].unit !== 'mass.kilogram' ||
    carry.displayParts[0].value.numerator !== '2' ||
    carry.displayParts[0].value.denominator !== '1' ||
    !carry.changedByRounding ||
    inspectQuantity('', 'kg').status !== 'empty' ||
    inspectQuantity('1.', 'kg').status !== 'incomplete' ||
    inspectQuantity('12..', 'kg').status !== 'invalid'
  ) {
    throw new Error('Formatting benchmark fixtures failed exact setup checks.')
  }

  const initialization = [
    ['Build standard registry plus local money profiles', 35, buildRegistry],
    ['Build unit localizer with one override', 1000, buildLocalizer],
    [
      'Build formatter from prebuilt registry and localizer',
      1000,
      buildFormatter,
    ],
  ]
  const formatting = [
    [
      'Persian monetary words',
      1000,
      () => formatQuantity('۱۲٬۵۰۰٫۲۵', 'TOMAN', persianWords),
    ],
    [
      'English monetary words',
      1000,
      () => formatQuantity('12500.25', 'USD', words),
    ],
    ['Preserve unit', 3000, () => formatQuantity('1500.25', 'g')],
    [
      'Convert to target unit',
      2500,
      () => formatQuantity('1500.25', 'g', target),
    ],
    [
      'Automatically select unit',
      1200,
      () => formatQuantity('1500.25', 'g', autoOptions),
    ],
    [
      'Decompose mixed units without rendering',
      1000,
      () => decomposeQuantity('3665', 's', splitDuration),
    ],
    [
      'Render mixed units',
      750,
      () => formatQuantity('3665', 's', mixedDuration),
    ],
    [
      'Compact Persian currency',
      1500,
      () => formatQuantity('1250000', 'TOMAN', compactFa),
    ],
    [
      'Compose natural fraction',
      1300,
      () => formatQuantity('1/4', 'kg', natural),
    ],
    [
      'Localized digits and grouping',
      2200,
      () => formatQuantity('1234567.25', 'g', digitsFa),
    ],
    [
      'Format 100-digit exact integer',
      300,
      () => formatQuantity(hugeInteger, 'g', digitsFa),
    ],
    [
      'Format a derived quettagram',
      1000,
      () => formatQuantity('1.5', extreme.id, natural),
    ],
    [
      'Carry rounded mixed units',
      1000,
      () => formatQuantity('1999.6', 'g', carryOptions),
    ],
    ['Inspect empty input', 3000, () => inspectQuantity('', 'kg')],
    ['Inspect incomplete input', 3000, () => inspectQuantity('12.', 'kg')],
    ['Inspect invalid input', 2500, () => inspectQuantity('12..', 'kg')],
    [
      'Inspect a typing sequence',
      2500,
      (index) => inspectQuantity(typing[index % typing.length], 'kg'),
    ],
  ]

  return {
    rounds,
    method:
      'Wall-clock microseconds per operation, after 20% warm-up with a minimum of 10 operations. Five passes per workload. Includes allocations, GC, and runtime scheduling.',
    sizes: { registeredUnits: registry.listUnits().length },
    initialization: measure(initialization, now),
    formatting: measure(formatting, now),
  }
}

function measure(workloads, now) {
  return workloads.map(([workload, iterations, run]) => {
    const warmup = Math.max(10, Math.floor(iterations / 5))
    for (let index = 0; index < warmup; index++) run(index)
    const timings = []
    let lastResult
    for (let round = 0; round < rounds; round++) {
      const start = now()
      for (let index = 0; index < iterations; index++) lastResult = run(index)
      timings.push(((now() - start) * 1000) / iterations)
    }
    if (lastResult === undefined) throw new Error(`No result for ${workload}.`)
    timings.sort((first, second) => first - second)
    return {
      workload,
      warmup,
      iterationsPerRound: iterations,
      medianUs: Number(timings[Math.floor(rounds / 2)].toFixed(3)),
      minUs: Number(timings[0].toFixed(3)),
      maxUs: Number(timings.at(-1).toFixed(3)),
    }
  })
}
