import { BINARY_PREFIXES, SI_PREFIXES } from '../../units/prefixes.js'
import type { UnitLocalizationData, UnitNames } from '../localization-types.js'
import { prefixedNames } from './prefixes.js'

function name(
  fa: string,
  one: string,
  other: string,
  symbol?: string,
  gb?: UnitNames['gb'],
): UnitNames {
  return Object.freeze({
    fa,
    en: Object.freeze([one, other] as const),
    ...(symbol === undefined ? {} : { symbol }),
    ...(gb === undefined ? {} : { gb: Object.freeze(gb) }),
  })
}

function prefixed(
  baseId: string,
  baseNames: UnitNames,
  selection?: readonly string[],
  includeBinary = false,
): (readonly [string, UnitNames])[] {
  const separator = baseId.indexOf('.') + 1
  const namespace = baseId.slice(0, separator)
  const unit = baseId.slice(separator)
  const prefixes = includeBinary
    ? [...SI_PREFIXES, ...BINARY_PREFIXES]
    : SI_PREFIXES
  return prefixes
    .filter(({ name }) => selection === undefined || selection.includes(name))
    .map(
      (prefix) =>
        [
          `${namespace}${prefix.name}${unit}`,
          prefixedNames(baseNames, prefix),
        ] as const,
    )
}

export const engineeringUnitNames: UnitLocalizationData =
  /* @__PURE__ */ buildEngineeringUnitNames()

function buildEngineeringUnitNames(): UnitLocalizationData {
  const baseUnits = {
    'pressure.pascal': name('پاسکال', 'pascal', 'pascals', 'Pa'),
    'pressure.bar': name('بار', 'bar', 'bars', 'bar'),
    'energy.joule': name('ژول', 'joule', 'joules', 'J'),
    'energy.watt-hour': name('وات‌ساعت', 'watt-hour', 'watt-hours', 'Wh'),
    'energy.electronvolt': name(
      'الکترون‌ولت',
      'electronvolt',
      'electronvolts',
      'eV',
    ),
    'power.watt': name('وات', 'watt', 'watts', 'W'),
    'force.newton': name('نیوتن', 'newton', 'newtons', 'N'),
    'angle.radian': name('رادیان', 'radian', 'radians', 'rad'),
    'frequency.hertz': name('هرتز', 'hertz', 'hertz', 'Hz'),
    'digital-storage.bit': name('بیت', 'bit', 'bits', 'bit'),
    'digital-storage.byte': name('بایت', 'byte', 'bytes', 'B'),
    'data-transfer-rate.bit-per-second': name(
      'بیت بر ثانیه',
      'bit per second',
      'bits per second',
      'bit/s',
    ),
    'data-transfer-rate.byte-per-second': name(
      'بایت بر ثانیه',
      'byte per second',
      'bytes per second',
      'B/s',
    ),
  } as const

  const engineeringNames: UnitLocalizationData = {
    'pressure.standard-atmosphere': name(
      'اتمسفر استاندارد',
      'standard atmosphere',
      'standard atmospheres',
      'atm',
    ),
    'pressure.technical-atmosphere': name(
      'اتمسفر فنی',
      'technical atmosphere',
      'technical atmospheres',
      'at',
    ),
    'pressure.torr': name('تور', 'torr', 'torr', 'Torr'),
    'pressure.pound-force-per-square-inch': name(
      'پوند نیرو بر اینچ مربع',
      'pound-force per square inch',
      'pounds-force per square inch',
      'psi',
    ),
    'pressure.millimeter-of-mercury': name(
      'میلی‌متر جیوه',
      'millimeter of mercury',
      'millimeters of mercury',
      'mmHg',
      ['millimetre of mercury', 'millimetres of mercury'],
    ),
    'pressure.inch-of-mercury': name(
      'اینچ جیوه',
      'inch of mercury',
      'inches of mercury',
      'inHg',
    ),
    'pressure.millimeter-of-water': name(
      'میلی‌متر ستون آب',
      'millimeter of water',
      'millimeters of water',
      'mmH₂O',
      ['millimetre of water', 'millimetres of water'],
    ),
    'pressure.centimeter-of-water': name(
      'سانتی‌متر ستون آب',
      'centimeter of water',
      'centimeters of water',
      'cmH₂O',
      ['centimetre of water', 'centimetres of water'],
    ),
    'pressure.inch-of-water': name(
      'اینچ ستون آب',
      'inch of water',
      'inches of water',
      'inH₂O',
    ),
    'energy.thermochemical-calorie': name(
      'کالری ترموشیمیایی',
      'thermochemical calorie',
      'thermochemical calories',
      'calₜₕ',
    ),
    'energy.thermochemical-kilocalorie': name(
      'کیلوکالری ترموشیمیایی',
      'thermochemical kilocalorie',
      'thermochemical kilocalories',
      'kcalₜₕ',
    ),
    'energy.international-table-calorie': name(
      'کالری جدول بین‌المللی',
      'International Table calorie',
      'International Table calories',
      'calᵢₜ',
    ),
    'energy.international-table-btu': name(
      'بی‌تی‌یو جدول بین‌المللی',
      'International Table British thermal unit',
      'International Table British thermal units',
      'Btu_IT',
    ),
    'energy.thermochemical-btu': name(
      'بی‌تی‌یو ترموشیمیایی',
      'thermochemical British thermal unit',
      'thermochemical British thermal units',
      'Btu_th',
    ),
    'energy.erg': name('ارگ', 'erg', 'ergs', 'erg'),
    'energy.foot-pound-force': name(
      'فوت پوند نیرو',
      'foot-pound-force',
      'foot-pounds-force',
      'ft·lbf',
    ),
    'power.mechanical-horsepower': name(
      'اسب بخار مکانیکی',
      'mechanical horsepower',
      'mechanical horsepower',
      'hp (mechanical)',
    ),
    'power.metric-horsepower': name(
      'اسب بخار متریک',
      'metric horsepower',
      'metric horsepower',
      'PS',
    ),
    'power.electrical-horsepower': name(
      'اسب بخار الکتریکی',
      'electrical horsepower',
      'electrical horsepower',
      'hp (electric)',
    ),
    'power.boiler-horsepower': name(
      'اسب بخار دیگ بخار',
      'boiler horsepower',
      'boiler horsepower',
      'hp (boiler)',
    ),
    'force.dyne': name('دین', 'dyne', 'dynes', 'dyn'),
    'force.kilogram-force': name(
      'کیلوگرم نیرو',
      'kilogram-force',
      'kilograms-force',
      'kgf',
    ),
    'force.pound-force': name(
      'پوند نیرو',
      'pound-force',
      'pounds-force',
      'lbf',
    ),
    'force.ounce-force': name(
      'اونس نیرو',
      'ounce-force',
      'ounces-force',
      'ozf',
    ),
    'force.kip': name('کیپ', 'kip', 'kips', 'kip'),
    'angle.degree': name('درجه', 'degree', 'degrees', '°'),
    'angle.arcminute': name('دقیقهٔ قوسی', 'arcminute', 'arcminutes', '′'),
    'angle.arcsecond': name('ثانیهٔ قوسی', 'arcsecond', 'arcseconds', '″'),
    'angle.gradian': name('گرادیان', 'gradian', 'gradians', 'gon'),
    'angle.turn': name('دور', 'turn', 'turns'),
    'frequency.cycle-per-minute': name(
      'چرخه بر دقیقه',
      'cycle per minute',
      'cycles per minute',
      'cycles/min',
    ),
    'count.piece': name('عدد', 'piece', 'pieces'),
    'count.pair': name('جفت', 'pair', 'pairs'),
    'count.dozen': name('دوجین', 'dozen', 'dozen'),
    'count.score': name('گروه بیست‌تایی', 'score', 'score'),
    'count.gross': name('گروه صد و چهل و چهارتایی', 'gross', 'gross'),
    'count.great-gross': name(
      'گروه هزار و هفتصد و بیست و هشت‌تایی',
      'great gross',
      'great gross',
    ),
  }

  const supplementaryNames: readonly (readonly [
    string,
    UnitNames,
    readonly string[],
  ])[] = [
    [
      'electric-current.ampere',
      name('آمپر', 'ampere', 'amperes', 'A'),
      ['micro', 'milli', 'kilo'],
    ],
    [
      'amount-of-substance.mole',
      name('مول', 'mole', 'moles', 'mol'),
      ['micro', 'milli', 'kilo'],
    ],
    [
      'luminous-intensity.candela',
      name('کاندلا', 'candela', 'candelas', 'cd'),
      ['milli'],
    ],
    [
      'electric-charge.coulomb',
      name('کولن', 'coulomb', 'coulombs', 'C'),
      ['nano', 'micro', 'milli'],
    ],
    [
      'voltage.volt',
      name('ولت', 'volt', 'volts', 'V'),
      ['micro', 'milli', 'kilo', 'mega'],
    ],
    [
      'electrical-resistance.ohm',
      name('اهم', 'ohm', 'ohms', 'Ω'),
      ['milli', 'kilo', 'mega'],
    ],
    [
      'electrical-conductance.siemens',
      name('زیمنس', 'siemens', 'siemens', 'S'),
      ['micro', 'milli'],
    ],
    [
      'capacitance.farad',
      name('فاراد', 'farad', 'farads', 'F'),
      ['pico', 'nano', 'micro', 'milli'],
    ],
    [
      'inductance.henry',
      name('هانری', 'henry', 'henries', 'H'),
      ['nano', 'micro', 'milli'],
    ],
    [
      'magnetic-flux.weber',
      name('وبر', 'weber', 'webers', 'Wb'),
      ['micro', 'milli'],
    ],
    [
      'magnetic-flux-density.tesla',
      name('تسلا', 'tesla', 'teslas', 'T'),
      ['nano', 'micro', 'milli'],
    ],
    [
      'luminous-flux.lumen',
      name('لومن', 'lumen', 'lumens', 'lm'),
      ['milli', 'kilo'],
    ],
    ['illuminance.lux', name('لوکس', 'lux', 'lux', 'lx'), ['milli', 'kilo']],
    [
      'radioactive-activity.becquerel',
      name('بکرل', 'becquerel', 'becquerels', 'Bq'),
      ['kilo', 'mega', 'giga'],
    ],
    [
      'absorbed-dose.gray',
      name('گری', 'gray', 'grays', 'Gy'),
      ['micro', 'milli'],
    ],
    [
      'equivalent-dose.sievert',
      name('سیورت', 'sievert', 'sieverts', 'Sv'),
      ['micro', 'milli'],
    ],
    [
      'catalytic-activity.katal',
      name('کاتال', 'katal', 'katals', 'kat'),
      ['nano', 'micro', 'milli'],
    ],
  ]
  const entries: (readonly [string, UnitNames])[] = [
    ...Object.entries(baseUnits),
    ...Object.entries(engineeringNames),
  ]
  for (const [id, names] of Object.entries(baseUnits)) {
    if (id === 'pressure.bar') entries.push(...prefixed(id, names, ['milli']))
    else if (id === 'energy.watt-hour')
      entries.push(...prefixed(id, names, ['kilo', 'mega']))
    else if (id === 'energy.electronvolt')
      entries.push(...prefixed(id, names, ['kilo', 'mega', 'giga', 'tera']))
    else
      entries.push(
        ...prefixed(
          id,
          names,
          undefined,
          id.startsWith('digital-storage.') ||
            id.startsWith('data-transfer-rate.'),
        ),
      )
  }
  for (const [id, names, selection] of supplementaryNames) {
    entries.push([id, names], ...prefixed(id, names, selection))
  }
  entries.push([
    'torque.newton-meter',
    name('نیوتن‌متر', 'newton-meter', 'newton-meters', 'N·m', [
      'newton-metre',
      'newton-metres',
    ]),
  ])
  return Object.freeze(Object.fromEntries(entries))
}
