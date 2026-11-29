# Standard unit reference

This reference lists each registered unit in the standard catalogs and the opt-in Iranian monetary profile. In each equation, `x` is an amount in the listed unit, and the result is in the group’s reference unit. The exactness column describes the underlying definition.

Localized names show singular and plural forms where they differ. The [currency data guide](currency-data.md) covers the ISO snapshot and metadata-only codes.

The [prefix families](#prefixed-unit-families) cover 952 localized identities, including units that can be derived on demand.

To rebuild this reference, run `npm run build` and `node scripts/catalog-reference.mjs`. Use `node scripts/catalog-reference.mjs --check` to verify that it matches the build.

## `acceleration`

| Canonical unit                               | Symbol  | Quantity kind  | Group          | Reference unit                          | Reference calculation | Exactness | Standard codes   | Aliases            |
| -------------------------------------------- | ------- | -------------- | -------------- | --------------------------------------- | --------------------- | --------- | ---------------- | ------------------ |
| `acceleration.centimeter-per-second-squared` | `cm/s²` | `acceleration` | `acceleration` | `acceleration.meter-per-second-squared` | `x × 1/100`           | exact     | `ucum:cm/s2`     | `"cm/s²"`          |
| `acceleration.foot-per-second-squared`       | `ft/s²` | `acceleration` | `acceleration` | `acceleration.meter-per-second-squared` | `x × 381/1250`        | exact     | `ucum:[ft_i]/s2` | `"ft/s²"`          |
| `acceleration.gal`                           | `Gal`   | `acceleration` | `acceleration` | `acceleration.meter-per-second-squared` | `x × 1/100`           | exact     | `ucum:Gal`       | `"Gal"`            |
| `acceleration.meter-per-second-squared`      | `m/s²`  | `acceleration` | `acceleration` | `acceleration.meter-per-second-squared` | `x × 1`               | exact     | `ucum:m/s2`      | `"m/s2"`, `"m/s²"` |
| `acceleration.standard-gravity`              | `gₙ`    | `acceleration` | `acceleration` | `acceleration.meter-per-second-squared` | `x × 196133/20000`    | exact     | `ucum:[g]`       | `"gₙ"`             |

| Canonical unit                               | en-US                                                          | en-GB                                                          | fa-IR                    |
| -------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------ |
| `acceleration.centimeter-per-second-squared` | centimeter per second squared / centimeters per second squared | centimetre per second squared / centimetres per second squared | سانتی‌متر بر مجذور ثانیه |
| `acceleration.foot-per-second-squared`       | foot per second squared / feet per second squared              | foot per second squared / feet per second squared              | فوت بر مجذور ثانیه       |
| `acceleration.gal`                           | gal / gals                                                     | gal / gals                                                     | گال                      |
| `acceleration.meter-per-second-squared`      | meter per second squared / meters per second squared           | metre per second squared / metres per second squared           | متر بر مجذور ثانیه       |
| `acceleration.standard-gravity`              | standard gravity / standard gravities                          | standard gravity / standard gravities                          | شتاب استاندارد گرانش     |

## `additional-si`

| Canonical unit                        | Symbol | Quantity kind            | Group                    | Reference unit                   | Reference calculation | Exactness | Standard codes | Aliases        |
| ------------------------------------- | ------ | ------------------------ | ------------------------ | -------------------------------- | --------------------- | --------- | -------------- | -------------- |
| `absorbed-dose.gray`                  | `Gy`   | `absorbed-dose`          | `absorbed-dose`          | `absorbed-dose.gray`             | `x × 1`               | exact     | `ucum:Gy`      | `"Gy"`         |
| `absorbed-dose.microgray`             | `μGy`  | `absorbed-dose`          | `absorbed-dose`          | `absorbed-dose.gray`             | `x × 1/1000000`       | exact     | `ucum:uGy`     | `"μGy"`        |
| `absorbed-dose.milligray`             | `mGy`  | `absorbed-dose`          | `absorbed-dose`          | `absorbed-dose.gray`             | `x × 1/1000`          | exact     | `ucum:mGy`     | `"mGy"`        |
| `amount-of-substance.kilomole`        | `kmol` | `amount-of-substance`    | `amount-of-substance`    | `amount-of-substance.mole`       | `x × 1000`            | exact     | `ucum:kmol`    | `"kmol"`       |
| `amount-of-substance.micromole`       | `μmol` | `amount-of-substance`    | `amount-of-substance`    | `amount-of-substance.mole`       | `x × 1/1000000`       | exact     | `ucum:umol`    | `"μmol"`       |
| `amount-of-substance.millimole`       | `mmol` | `amount-of-substance`    | `amount-of-substance`    | `amount-of-substance.mole`       | `x × 1/1000`          | exact     | `ucum:mmol`    | `"mmol"`       |
| `amount-of-substance.mole`            | `mol`  | `amount-of-substance`    | `amount-of-substance`    | `amount-of-substance.mole`       | `x × 1`               | exact     | `ucum:mol`     | `"mol"`        |
| `capacitance.farad`                   | `F`    | `capacitance`            | `capacitance`            | `capacitance.farad`              | `x × 1`               | exact     | `ucum:F`       | `"F"`          |
| `capacitance.microfarad`              | `μF`   | `capacitance`            | `capacitance`            | `capacitance.farad`              | `x × 1/1000000`       | exact     | `ucum:uF`      | `"μF"`         |
| `capacitance.millifarad`              | `mF`   | `capacitance`            | `capacitance`            | `capacitance.farad`              | `x × 1/1000`          | exact     | `ucum:mF`      | `"mF"`         |
| `capacitance.nanofarad`               | `nF`   | `capacitance`            | `capacitance`            | `capacitance.farad`              | `x × 1/1000000000`    | exact     | `ucum:nF`      | `"nF"`         |
| `capacitance.picofarad`               | `pF`   | `capacitance`            | `capacitance`            | `capacitance.farad`              | `x × 1/1000000000000` | exact     | `ucum:pF`      | `"pF"`         |
| `catalytic-activity.katal`            | `kat`  | `catalytic-activity`     | `catalytic-activity`     | `catalytic-activity.katal`       | `x × 1`               | exact     | `ucum:kat`     | `"kat"`        |
| `catalytic-activity.microkatal`       | `μkat` | `catalytic-activity`     | `catalytic-activity`     | `catalytic-activity.katal`       | `x × 1/1000000`       | exact     | `ucum:ukat`    | `"μkat"`       |
| `catalytic-activity.millikatal`       | `mkat` | `catalytic-activity`     | `catalytic-activity`     | `catalytic-activity.katal`       | `x × 1/1000`          | exact     | `ucum:mkat`    | `"mkat"`       |
| `catalytic-activity.nanokatal`        | `nkat` | `catalytic-activity`     | `catalytic-activity`     | `catalytic-activity.katal`       | `x × 1/1000000000`    | exact     | `ucum:nkat`    | `"nkat"`       |
| `electric-charge.coulomb`             | `C`    | `electric-charge`        | `electric-charge`        | `electric-charge.coulomb`        | `x × 1`               | exact     | `ucum:C`       | `"C"`          |
| `electric-charge.microcoulomb`        | `μC`   | `electric-charge`        | `electric-charge`        | `electric-charge.coulomb`        | `x × 1/1000000`       | exact     | `ucum:uC`      | `"μC"`         |
| `electric-charge.millicoulomb`        | `mC`   | `electric-charge`        | `electric-charge`        | `electric-charge.coulomb`        | `x × 1/1000`          | exact     | `ucum:mC`      | `"mC"`         |
| `electric-charge.nanocoulomb`         | `nC`   | `electric-charge`        | `electric-charge`        | `electric-charge.coulomb`        | `x × 1/1000000000`    | exact     | `ucum:nC`      | `"nC"`         |
| `electric-current.ampere`             | `A`    | `electric-current`       | `electric-current`       | `electric-current.ampere`        | `x × 1`               | exact     | `ucum:A`       | `"A"`          |
| `electric-current.kiloampere`         | `kA`   | `electric-current`       | `electric-current`       | `electric-current.ampere`        | `x × 1000`            | exact     | `ucum:kA`      | `"kA"`         |
| `electric-current.microampere`        | `μA`   | `electric-current`       | `electric-current`       | `electric-current.ampere`        | `x × 1/1000000`       | exact     | `ucum:uA`      | `"μA"`         |
| `electric-current.milliampere`        | `mA`   | `electric-current`       | `electric-current`       | `electric-current.ampere`        | `x × 1/1000`          | exact     | `ucum:mA`      | `"mA"`         |
| `electrical-conductance.microsiemens` | `μS`   | `electrical-conductance` | `electrical-conductance` | `electrical-conductance.siemens` | `x × 1/1000000`       | exact     | `ucum:uS`      | `"μS"`         |
| `electrical-conductance.millisiemens` | `mS`   | `electrical-conductance` | `electrical-conductance` | `electrical-conductance.siemens` | `x × 1/1000`          | exact     | `ucum:mS`      | `"mS"`         |
| `electrical-conductance.siemens`      | `S`    | `electrical-conductance` | `electrical-conductance` | `electrical-conductance.siemens` | `x × 1`               | exact     | `ucum:S`       | `"S"`          |
| `electrical-resistance.kiloohm`       | `kΩ`   | `electrical-resistance`  | `electrical-resistance`  | `electrical-resistance.ohm`      | `x × 1000`            | exact     | `ucum:kOhm`    | `"kΩ"`         |
| `electrical-resistance.megaohm`       | `MΩ`   | `electrical-resistance`  | `electrical-resistance`  | `electrical-resistance.ohm`      | `x × 1000000`         | exact     | `ucum:MOhm`    | `"MΩ"`         |
| `electrical-resistance.milliohm`      | `mΩ`   | `electrical-resistance`  | `electrical-resistance`  | `electrical-resistance.ohm`      | `x × 1/1000`          | exact     | `ucum:mOhm`    | `"mΩ"`         |
| `electrical-resistance.ohm`           | `Ω`    | `electrical-resistance`  | `electrical-resistance`  | `electrical-resistance.ohm`      | `x × 1`               | exact     | `ucum:Ohm`     | `"ohm"`, `"Ω"` |
| `equivalent-dose.microsievert`        | `μSv`  | `equivalent-dose`        | `equivalent-dose`        | `equivalent-dose.sievert`        | `x × 1/1000000`       | exact     | `ucum:uSv`     | `"μSv"`        |
| `equivalent-dose.millisievert`        | `mSv`  | `equivalent-dose`        | `equivalent-dose`        | `equivalent-dose.sievert`        | `x × 1/1000`          | exact     | `ucum:mSv`     | `"mSv"`        |
| `equivalent-dose.sievert`             | `Sv`   | `equivalent-dose`        | `equivalent-dose`        | `equivalent-dose.sievert`        | `x × 1`               | exact     | `ucum:Sv`      | `"Sv"`         |
| `illuminance.kilolux`                 | `klx`  | `illuminance`            | `illuminance`            | `illuminance.lux`                | `x × 1000`            | exact     | `ucum:klx`     | `"klx"`        |
| `illuminance.lux`                     | `lx`   | `illuminance`            | `illuminance`            | `illuminance.lux`                | `x × 1`               | exact     | `ucum:lx`      | `"lx"`         |
| `illuminance.millilux`                | `mlx`  | `illuminance`            | `illuminance`            | `illuminance.lux`                | `x × 1/1000`          | exact     | `ucum:mlx`     | `"mlx"`        |
| `inductance.henry`                    | `H`    | `inductance`             | `inductance`             | `inductance.henry`               | `x × 1`               | exact     | `ucum:H`       | `"H"`          |
| `inductance.microhenry`               | `μH`   | `inductance`             | `inductance`             | `inductance.henry`               | `x × 1/1000000`       | exact     | `ucum:uH`      | `"μH"`         |
| `inductance.millihenry`               | `mH`   | `inductance`             | `inductance`             | `inductance.henry`               | `x × 1/1000`          | exact     | `ucum:mH`      | `"mH"`         |
| `inductance.nanohenry`                | `nH`   | `inductance`             | `inductance`             | `inductance.henry`               | `x × 1/1000000000`    | exact     | `ucum:nH`      | `"nH"`         |
| `luminous-flux.kilolumen`             | `klm`  | `luminous-flux`          | `luminous-flux`          | `luminous-flux.lumen`            | `x × 1000`            | exact     | `ucum:klm`     | `"klm"`        |
| `luminous-flux.lumen`                 | `lm`   | `luminous-flux`          | `luminous-flux`          | `luminous-flux.lumen`            | `x × 1`               | exact     | `ucum:lm`      | `"lm"`         |
| `luminous-flux.millilumen`            | `mlm`  | `luminous-flux`          | `luminous-flux`          | `luminous-flux.lumen`            | `x × 1/1000`          | exact     | `ucum:mlm`     | `"mlm"`        |
| `luminous-intensity.candela`          | `cd`   | `luminous-intensity`     | `luminous-intensity`     | `luminous-intensity.candela`     | `x × 1`               | exact     | `ucum:cd`      | `"cd"`         |
| `luminous-intensity.millicandela`     | `mcd`  | `luminous-intensity`     | `luminous-intensity`     | `luminous-intensity.candela`     | `x × 1/1000`          | exact     | `ucum:mcd`     | `"mcd"`        |
| `magnetic-flux-density.microtesla`    | `μT`   | `magnetic-flux-density`  | `magnetic-flux-density`  | `magnetic-flux-density.tesla`    | `x × 1/1000000`       | exact     | `ucum:uT`      | `"μT"`         |
| `magnetic-flux-density.millitesla`    | `mT`   | `magnetic-flux-density`  | `magnetic-flux-density`  | `magnetic-flux-density.tesla`    | `x × 1/1000`          | exact     | `ucum:mT`      | `"mT"`         |
| `magnetic-flux-density.nanotesla`     | `nT`   | `magnetic-flux-density`  | `magnetic-flux-density`  | `magnetic-flux-density.tesla`    | `x × 1/1000000000`    | exact     | `ucum:nT`      | `"nT"`         |
| `magnetic-flux-density.tesla`         | `T`    | `magnetic-flux-density`  | `magnetic-flux-density`  | `magnetic-flux-density.tesla`    | `x × 1`               | exact     | `ucum:T`       | `"T"`          |
| `magnetic-flux.microweber`            | `μWb`  | `magnetic-flux`          | `magnetic-flux`          | `magnetic-flux.weber`            | `x × 1/1000000`       | exact     | `ucum:uWb`     | `"μWb"`        |
| `magnetic-flux.milliweber`            | `mWb`  | `magnetic-flux`          | `magnetic-flux`          | `magnetic-flux.weber`            | `x × 1/1000`          | exact     | `ucum:mWb`     | `"mWb"`        |
| `magnetic-flux.weber`                 | `Wb`   | `magnetic-flux`          | `magnetic-flux`          | `magnetic-flux.weber`            | `x × 1`               | exact     | `ucum:Wb`      | `"Wb"`         |
| `radioactive-activity.becquerel`      | `Bq`   | `radioactive-activity`   | `radioactive-activity`   | `radioactive-activity.becquerel` | `x × 1`               | exact     | `ucum:Bq`      | `"Bq"`         |
| `radioactive-activity.gigabecquerel`  | `GBq`  | `radioactive-activity`   | `radioactive-activity`   | `radioactive-activity.becquerel` | `x × 1000000000`      | exact     | `ucum:GBq`     | `"GBq"`        |
| `radioactive-activity.kilobecquerel`  | `kBq`  | `radioactive-activity`   | `radioactive-activity`   | `radioactive-activity.becquerel` | `x × 1000`            | exact     | `ucum:kBq`     | `"kBq"`        |
| `radioactive-activity.megabecquerel`  | `MBq`  | `radioactive-activity`   | `radioactive-activity`   | `radioactive-activity.becquerel` | `x × 1000000`         | exact     | `ucum:MBq`     | `"MBq"`        |
| `torque.newton-meter`                 | `N·m`  | `torque`                 | `torque`                 | `torque.newton-meter`            | `x × 1`               | exact     | —              | —              |
| `voltage.kilovolt`                    | `kV`   | `voltage`                | `voltage`                | `voltage.volt`                   | `x × 1000`            | exact     | `ucum:kV`      | `"kV"`         |
| `voltage.megavolt`                    | `MV`   | `voltage`                | `voltage`                | `voltage.volt`                   | `x × 1000000`         | exact     | `ucum:MV`      | `"MV"`         |
| `voltage.microvolt`                   | `μV`   | `voltage`                | `voltage`                | `voltage.volt`                   | `x × 1/1000000`       | exact     | `ucum:uV`      | `"μV"`         |
| `voltage.millivolt`                   | `mV`   | `voltage`                | `voltage`                | `voltage.volt`                   | `x × 1/1000`          | exact     | `ucum:mV`      | `"mV"`         |
| `voltage.volt`                        | `V`    | `voltage`                | `voltage`                | `voltage.volt`                   | `x × 1`               | exact     | `ucum:V`       | `"V"`          |

| Canonical unit                        | en-US                          | en-GB                          | fa-IR       |
| ------------------------------------- | ------------------------------ | ------------------------------ | ----------- |
| `absorbed-dose.gray`                  | gray / grays                   | gray / grays                   | گری         |
| `absorbed-dose.microgray`             | microgray / micrograys         | microgray / micrograys         | میکروگری    |
| `absorbed-dose.milligray`             | milligray / milligrays         | milligray / milligrays         | میلی‌گری    |
| `amount-of-substance.kilomole`        | kilomole / kilomoles           | kilomole / kilomoles           | کیلومول     |
| `amount-of-substance.micromole`       | micromole / micromoles         | micromole / micromoles         | میکرومول    |
| `amount-of-substance.millimole`       | millimole / millimoles         | millimole / millimoles         | میلی‌مول    |
| `amount-of-substance.mole`            | mole / moles                   | mole / moles                   | مول         |
| `capacitance.farad`                   | farad / farads                 | farad / farads                 | فاراد       |
| `capacitance.microfarad`              | microfarad / microfarads       | microfarad / microfarads       | میکروفاراد  |
| `capacitance.millifarad`              | millifarad / millifarads       | millifarad / millifarads       | میلی‌فاراد  |
| `capacitance.nanofarad`               | nanofarad / nanofarads         | nanofarad / nanofarads         | نانوفاراد   |
| `capacitance.picofarad`               | picofarad / picofarads         | picofarad / picofarads         | پیکوفاراد   |
| `catalytic-activity.katal`            | katal / katals                 | katal / katals                 | کاتال       |
| `catalytic-activity.microkatal`       | microkatal / microkatals       | microkatal / microkatals       | میکروکاتال  |
| `catalytic-activity.millikatal`       | millikatal / millikatals       | millikatal / millikatals       | میلی‌کاتال  |
| `catalytic-activity.nanokatal`        | nanokatal / nanokatals         | nanokatal / nanokatals         | نانوکاتال   |
| `electric-charge.coulomb`             | coulomb / coulombs             | coulomb / coulombs             | کولن        |
| `electric-charge.microcoulomb`        | microcoulomb / microcoulombs   | microcoulomb / microcoulombs   | میکروکولن   |
| `electric-charge.millicoulomb`        | millicoulomb / millicoulombs   | millicoulomb / millicoulombs   | میلی‌کولن   |
| `electric-charge.nanocoulomb`         | nanocoulomb / nanocoulombs     | nanocoulomb / nanocoulombs     | نانوکولن    |
| `electric-current.ampere`             | ampere / amperes               | ampere / amperes               | آمپر        |
| `electric-current.kiloampere`         | kiloampere / kiloamperes       | kiloampere / kiloamperes       | کیلوآمپر    |
| `electric-current.microampere`        | microampere / microamperes     | microampere / microamperes     | میکروآمپر   |
| `electric-current.milliampere`        | milliampere / milliamperes     | milliampere / milliamperes     | میلی‌آمپر   |
| `electrical-conductance.microsiemens` | microsiemens                   | microsiemens                   | میکروزیمنس  |
| `electrical-conductance.millisiemens` | millisiemens                   | millisiemens                   | میلی‌زیمنس  |
| `electrical-conductance.siemens`      | siemens                        | siemens                        | زیمنس       |
| `electrical-resistance.kiloohm`       | kilohm / kilohms               | kilohm / kilohms               | کیلواهم     |
| `electrical-resistance.megaohm`       | megohm / megohms               | megohm / megohms               | مگااهم      |
| `electrical-resistance.milliohm`      | milliohm / milliohms           | milliohm / milliohms           | میلی‌اهم    |
| `electrical-resistance.ohm`           | ohm / ohms                     | ohm / ohms                     | اهم         |
| `equivalent-dose.microsievert`        | microsievert / microsieverts   | microsievert / microsieverts   | میکروسیورت  |
| `equivalent-dose.millisievert`        | millisievert / millisieverts   | millisievert / millisieverts   | میلی‌سیورت  |
| `equivalent-dose.sievert`             | sievert / sieverts             | sievert / sieverts             | سیورت       |
| `illuminance.kilolux`                 | kilolux                        | kilolux                        | کیلولوکس    |
| `illuminance.lux`                     | lux                            | lux                            | لوکس        |
| `illuminance.millilux`                | millilux                       | millilux                       | میلی‌لوکس   |
| `inductance.henry`                    | henry / henries                | henry / henries                | هانری       |
| `inductance.microhenry`               | microhenry / microhenries      | microhenry / microhenries      | میکروهانری  |
| `inductance.millihenry`               | millihenry / millihenries      | millihenry / millihenries      | میلی‌هانری  |
| `inductance.nanohenry`                | nanohenry / nanohenries        | nanohenry / nanohenries        | نانوهانری   |
| `luminous-flux.kilolumen`             | kilolumen / kilolumens         | kilolumen / kilolumens         | کیلولومن    |
| `luminous-flux.lumen`                 | lumen / lumens                 | lumen / lumens                 | لومن        |
| `luminous-flux.millilumen`            | millilumen / millilumens       | millilumen / millilumens       | میلی‌لومن   |
| `luminous-intensity.candela`          | candela / candelas             | candela / candelas             | کاندلا      |
| `luminous-intensity.millicandela`     | millicandela / millicandelas   | millicandela / millicandelas   | میلی‌کاندلا |
| `magnetic-flux-density.microtesla`    | microtesla / microteslas       | microtesla / microteslas       | میکروتسلا   |
| `magnetic-flux-density.millitesla`    | millitesla / milliteslas       | millitesla / milliteslas       | میلی‌تسلا   |
| `magnetic-flux-density.nanotesla`     | nanotesla / nanoteslas         | nanotesla / nanoteslas         | نانوتسلا    |
| `magnetic-flux-density.tesla`         | tesla / teslas                 | tesla / teslas                 | تسلا        |
| `magnetic-flux.microweber`            | microweber / microwebers       | microweber / microwebers       | میکرووبر    |
| `magnetic-flux.milliweber`            | milliweber / milliwebers       | milliweber / milliwebers       | میلی‌وبر    |
| `magnetic-flux.weber`                 | weber / webers                 | weber / webers                 | وبر         |
| `radioactive-activity.becquerel`      | becquerel / becquerels         | becquerel / becquerels         | بکرل        |
| `radioactive-activity.gigabecquerel`  | gigabecquerel / gigabecquerels | gigabecquerel / gigabecquerels | گیگابکرل    |
| `radioactive-activity.kilobecquerel`  | kilobecquerel / kilobecquerels | kilobecquerel / kilobecquerels | کیلوبکرل    |
| `radioactive-activity.megabecquerel`  | megabecquerel / megabecquerels | megabecquerel / megabecquerels | مگابکرل     |
| `torque.newton-meter`                 | newton-meter / newton-meters   | newton-metre / newton-metres   | نیوتن‌متر   |
| `voltage.kilovolt`                    | kilovolt / kilovolts           | kilovolt / kilovolts           | کیلوولت     |
| `voltage.megavolt`                    | megavolt / megavolts           | megavolt / megavolts           | مگاولت      |
| `voltage.microvolt`                   | microvolt / microvolts         | microvolt / microvolts         | میکروولت    |
| `voltage.millivolt`                   | millivolt / millivolts         | millivolt / millivolts         | میلی‌ولت    |
| `voltage.volt`                        | volt / volts                   | volt / volts                   | ولت         |

## `angle`

| Canonical unit       | Symbol  | Quantity kind | Group   | Reference unit | Reference calculation                                                            | Exactness   | Standard codes | Aliases        |
| -------------------- | ------- | ------------- | ------- | -------------- | -------------------------------------------------------------------------------- | ----------- | -------------- | -------------- |
| `angle.arcminute`    | `′`     | `angle`       | `angle` | `angle.degree` | `x × 1/60`                                                                       | exact       | `ucum:'`       | `"arcmin"`     |
| `angle.arcsecond`    | `″`     | `angle`       | `angle` | `angle.degree` | `x × 1/3600`                                                                     | exact       | `ucum:''`      | `"arcsec"`     |
| `angle.attoradian`   | `arad`  | `angle`       | `angle` | `angle.degree` | `x × 9000/157079632679489661923`                                                 | approximate | `ucum:arad`    | `"arad"`       |
| `angle.centiradian`  | `crad`  | `angle`       | `angle` | `angle.degree` | `x × 90000000000000000000/157079632679489661923`                                 | approximate | `ucum:crad`    | `"crad"`       |
| `angle.decaradian`   | `darad` | `angle`       | `angle` | `angle.degree` | `x × 90000000000000000000000/157079632679489661923`                              | approximate | `ucum:darad`   | `"darad"`      |
| `angle.deciradian`   | `drad`  | `angle`       | `angle` | `angle.degree` | `x × 900000000000000000000/157079632679489661923`                                | approximate | `ucum:drad`    | `"drad"`       |
| `angle.degree`       | `°`     | `angle`       | `angle` | `angle.degree` | `x × 1`                                                                          | exact       | `ucum:deg`     | `"deg"`, `"°"` |
| `angle.exaradian`    | `Erad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000000000/157079632679489661923`             | approximate | `ucum:Erad`    | `"Erad"`       |
| `angle.femtoradian`  | `frad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000/157079632679489661923`                                              | approximate | `ucum:frad`    | `"frad"`       |
| `angle.gigaradian`   | `Grad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000/157079632679489661923`                      | approximate | `ucum:Grad`    | `"Grad"`       |
| `angle.gradian`      | `gon`   | `angle`       | `angle` | `angle.degree` | `x × 9/10`                                                                       | exact       | `ucum:gon`     | `"gon"`        |
| `angle.hectoradian`  | `hrad`  | `angle`       | `angle` | `angle.degree` | `x × 900000000000000000000000/157079632679489661923`                             | approximate | `ucum:hrad`    | `"hrad"`       |
| `angle.kiloradian`   | `krad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000/157079632679489661923`                            | approximate | `ucum:krad`    | `"krad"`       |
| `angle.megaradian`   | `Mrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000/157079632679489661923`                         | approximate | `ucum:Mrad`    | `"Mrad"`       |
| `angle.microradian`  | `μrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000/157079632679489661923`                                     | approximate | `ucum:urad`    | `"μrad"`       |
| `angle.milliradian`  | `mrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000/157079632679489661923`                                  | approximate | `ucum:mrad`    | `"mrad"`       |
| `angle.nanoradian`   | `nrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000/157079632679489661923`                                        | approximate | `ucum:nrad`    | `"nrad"`       |
| `angle.petaradian`   | `Prad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000000/157079632679489661923`                | approximate | `ucum:Prad`    | `"Prad"`       |
| `angle.picoradian`   | `prad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000/157079632679489661923`                                           | approximate | `ucum:prad`    | `"prad"`       |
| `angle.quectoradian` | `qrad`  | `angle`       | `angle` | `angle.degree` | `x × 9/157079632679489661923000000000`                                           | approximate | —              | `"qrad"`       |
| `angle.quettaradian` | `Qrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000000000000000000000/157079632679489661923` | approximate | —              | `"Qrad"`       |
| `angle.radian`       | `rad`   | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000/157079632679489661923`                               | approximate | `ucum:rad`     | `"rad"`        |
| `angle.ronnaradian`  | `Rrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000000000000000000/157079632679489661923`    | approximate | —              | `"Rrad"`       |
| `angle.rontoradian`  | `rrad`  | `angle`       | `angle` | `angle.degree` | `x × 9/157079632679489661923000000`                                              | approximate | —              | `"rrad"`       |
| `angle.teraradian`   | `Trad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000/157079632679489661923`                   | approximate | `ucum:Trad`    | `"Trad"`       |
| `angle.turn`         | —       | `angle`       | `angle` | `angle.degree` | `x × 360`                                                                        | exact       | `ucum:circ`    | `"turn"`       |
| `angle.yoctoradian`  | `yrad`  | `angle`       | `angle` | `angle.degree` | `x × 9/157079632679489661923000`                                                 | approximate | `ucum:yrad`    | `"yrad"`       |
| `angle.yottaradian`  | `Yrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000000000000000/157079632679489661923`       | approximate | `ucum:Yrad`    | `"Yrad"`       |
| `angle.zeptoradian`  | `zrad`  | `angle`       | `angle` | `angle.degree` | `x × 9/157079632679489661923`                                                    | approximate | `ucum:zrad`    | `"zrad"`       |
| `angle.zettaradian`  | `Zrad`  | `angle`       | `angle` | `angle.degree` | `x × 9000000000000000000000000000000000000000000/157079632679489661923`          | approximate | `ucum:Zrad`    | `"Zrad"`       |

| Canonical unit       | en-US                        | en-GB                        | fa-IR        |
| -------------------- | ---------------------------- | ---------------------------- | ------------ |
| `angle.arcminute`    | arcminute / arcminutes       | arcminute / arcminutes       | دقیقهٔ قوسی   |
| `angle.arcsecond`    | arcsecond / arcseconds       | arcsecond / arcseconds       | ثانیهٔ قوسی   |
| `angle.attoradian`   | attoradian / attoradians     | attoradian / attoradians     | آتورادیان    |
| `angle.centiradian`  | centiradian / centiradians   | centiradian / centiradians   | سانتی‌رادیان |
| `angle.decaradian`   | decaradian / decaradians     | decaradian / decaradians     | دکارادیان    |
| `angle.deciradian`   | deciradian / deciradians     | deciradian / deciradians     | دسی‌رادیان   |
| `angle.degree`       | degree / degrees             | degree / degrees             | درجه         |
| `angle.exaradian`    | exaradian / exaradians       | exaradian / exaradians       | اگزارادیان   |
| `angle.femtoradian`  | femtoradian / femtoradians   | femtoradian / femtoradians   | فمتورادیان   |
| `angle.gigaradian`   | gigaradian / gigaradians     | gigaradian / gigaradians     | گیگارادیان   |
| `angle.gradian`      | gradian / gradians           | gradian / gradians           | گرادیان      |
| `angle.hectoradian`  | hectoradian / hectoradians   | hectoradian / hectoradians   | هکتورادیان   |
| `angle.kiloradian`   | kiloradian / kiloradians     | kiloradian / kiloradians     | کیلورادیان   |
| `angle.megaradian`   | megaradian / megaradians     | megaradian / megaradians     | مگارادیان    |
| `angle.microradian`  | microradian / microradians   | microradian / microradians   | میکرورادیان  |
| `angle.milliradian`  | milliradian / milliradians   | milliradian / milliradians   | میلی‌رادیان  |
| `angle.nanoradian`   | nanoradian / nanoradians     | nanoradian / nanoradians     | نانورادیان   |
| `angle.petaradian`   | petaradian / petaradians     | petaradian / petaradians     | پتارادیان    |
| `angle.picoradian`   | picoradian / picoradians     | picoradian / picoradians     | پیکورادیان   |
| `angle.quectoradian` | quectoradian / quectoradians | quectoradian / quectoradians | کوئکتورادیان |
| `angle.quettaradian` | quettaradian / quettaradians | quettaradian / quettaradians | کوئتارادیان  |
| `angle.radian`       | radian / radians             | radian / radians             | رادیان       |
| `angle.ronnaradian`  | ronnaradian / ronnaradians   | ronnaradian / ronnaradians   | رونارادیان   |
| `angle.rontoradian`  | rontoradian / rontoradians   | rontoradian / rontoradians   | رونتورادیان  |
| `angle.teraradian`   | teraradian / teraradians     | teraradian / teraradians     | ترارادیان    |
| `angle.turn`         | turn / turns                 | turn / turns                 | دور          |
| `angle.yoctoradian`  | yoctoradian / yoctoradians   | yoctoradian / yoctoradians   | یوکتورادیان  |
| `angle.yottaradian`  | yottaradian / yottaradians   | yottaradian / yottaradians   | یوتارادیان   |
| `angle.zeptoradian`  | zeptoradian / zeptoradians   | zeptoradian / zeptoradians   | زپتورادیان   |
| `angle.zettaradian`  | zettaradian / zettaradians   | zettaradian / zettaradians   | زتارادیان    |

## `area`

| Canonical unit           | Symbol | Quantity kind | Group  | Reference unit      | Reference calculation   | Exactness | Standard codes | Aliases          |
| ------------------------ | ------ | ------------- | ------ | ------------------- | ----------------------- | --------- | -------------- | ---------------- |
| `area.acre`              | `ac`   | `area`        | `area` | `area.square-meter` | `x × 316160658/78125`   | exact     | —              | `"ac"`           |
| `area.are`               | `a`    | `area`        | `area` | `area.square-meter` | `x × 100`               | exact     | `ucum:ar`      | —                |
| `area.hectare`           | `ha`   | `area`        | `area` | `area.square-meter` | `x × 10000`             | exact     | `ucum:har`     | `"ha"`           |
| `area.square-centimeter` | `cm²`  | `area`        | `area` | `area.square-meter` | `x × 1/10000`           | exact     | `ucum:cm2`     | `"cm2"`, `"cm²"` |
| `area.square-decimeter`  | `dm²`  | `area`        | `area` | `area.square-meter` | `x × 1/100`             | exact     | `ucum:dm2`     | `"dm2"`, `"dm²"` |
| `area.square-foot`       | `ft²`  | `area`        | `area` | `area.square-meter` | `x × 145161/1562500`    | exact     | `ucum:[sft_i]` | `"ft²"`          |
| `area.square-inch`       | `in²`  | `area`        | `area` | `area.square-meter` | `x × 16129/25000000`    | exact     | `ucum:[sin_i]` | `"in²"`          |
| `area.square-kilometer`  | `km²`  | `area`        | `area` | `area.square-meter` | `x × 1000000`           | exact     | `ucum:km2`     | `"km2"`, `"km²"` |
| `area.square-meter`      | `m²`   | `area`        | `area` | `area.square-meter` | `x × 1`                 | exact     | `ucum:m2`      | `"m2"`, `"m²"`   |
| `area.square-micrometer` | `μm²`  | `area`        | `area` | `area.square-meter` | `x × 1/1000000000000`   | exact     | `ucum:um2`     | `"μm²"`          |
| `area.square-mile`       | `mi²`  | `area`        | `area` | `area.square-meter` | `x × 40468564224/15625` | exact     | `ucum:[mi_i]2` | `"mi²"`          |
| `area.square-millimeter` | `mm²`  | `area`        | `area` | `area.square-meter` | `x × 1/1000000`         | exact     | `ucum:mm2`     | `"mm2"`, `"mm²"` |
| `area.square-yard`       | `yd²`  | `area`        | `area` | `area.square-meter` | `x × 1306449/1562500`   | exact     | `ucum:[syd_i]` | `"yd²"`          |

| Canonical unit           | en-US                                  | en-GB                                  | fa-IR          |
| ------------------------ | -------------------------------------- | -------------------------------------- | -------------- |
| `area.acre`              | acre / acres                           | acre / acres                           | ایکر           |
| `area.are`               | are / ares                             | are / ares                             | آر             |
| `area.hectare`           | hectare / hectares                     | hectare / hectares                     | هکتار          |
| `area.square-centimeter` | square centimeter / square centimeters | square centimetre / square centimetres | سانتی‌متر مربع |
| `area.square-decimeter`  | square decimeter / square decimeters   | square decimetre / square decimetres   | دسی‌متر مربع   |
| `area.square-foot`       | square foot / square feet              | square foot / square feet              | فوت مربع       |
| `area.square-inch`       | square inch / square inches            | square inch / square inches            | اینچ مربع      |
| `area.square-kilometer`  | square kilometer / square kilometers   | square kilometre / square kilometres   | کیلومتر مربع   |
| `area.square-meter`      | square meter / square meters           | square metre / square metres           | متر مربع       |
| `area.square-micrometer` | square micrometer / square micrometers | square micrometre / square micrometres | میکرومتر مربع  |
| `area.square-mile`       | square mile / square miles             | square mile / square miles             | مایل مربع      |
| `area.square-millimeter` | square millimeter / square millimeters | square millimetre / square millimetres | میلی‌متر مربع  |
| `area.square-yard`       | square yard / square yards             | square yard / square yards             | یارد مربع      |

## `count`

| Canonical unit      | Symbol | Quantity kind | Group   | Reference unit | Reference calculation | Exactness | Standard codes | Aliases             |
| ------------------- | ------ | ------------- | ------- | -------------- | --------------------- | --------- | -------------- | ------------------- |
| `count.dozen`       | —      | `count`       | `count` | `count.piece`  | `x × 12`              | exact     | —              | `"dozen"`           |
| `count.great-gross` | —      | `count`       | `count` | `count.piece`  | `x × 1728`            | exact     | —              | `"great gross"`     |
| `count.gross`       | —      | `count`       | `count` | `count.piece`  | `x × 144`             | exact     | —              | `"gross"`           |
| `count.pair`        | —      | `count`       | `count` | `count.piece`  | `x × 2`               | exact     | —              | `"pair"`            |
| `count.piece`       | —      | `count`       | `count` | `count.piece`  | `x × 1`               | exact     | —              | `"item"`, `"piece"` |
| `count.score`       | —      | `count`       | `count` | `count.piece`  | `x × 20`              | exact     | —              | `"score"`           |

| Canonical unit      | en-US          | en-GB          | fa-IR                               |
| ------------------- | -------------- | -------------- | ----------------------------------- |
| `count.dozen`       | dozen          | dozen          | دوجین                               |
| `count.great-gross` | great gross    | great gross    | گروه هزار و هفتصد و بیست و هشت‌تایی |
| `count.gross`       | gross          | gross          | گروه صد و چهل و چهارتایی            |
| `count.pair`        | pair / pairs   | pair / pairs   | جفت                                 |
| `count.piece`       | piece / pieces | piece / pieces | عدد                                 |
| `count.score`       | score          | score          | گروه بیست‌تایی                      |

## `currency`

| Canonical unit       | Symbol  | Quantity kind | Group          | Reference unit | Reference calculation | Exactness | Standard codes | Aliases |
| -------------------- | ------- | ------------- | -------------- | -------------- | --------------------- | --------- | -------------- | ------- |
| `currency.aed`       | `AED`   | `currency`    | `currency-aed` | `currency.aed` | `x × 1`               | exact     | `iso-4217:AED` | `"AED"` |
| `currency.aed-fils`  | `fils`  | `currency`    | `currency-aed` | `currency.aed` | `x × 1/100`           | exact     | —              | —       |
| `currency.afn`       | `AFN`   | `currency`    | `currency-afn` | `currency.afn` | `x × 1`               | exact     | `iso-4217:AFN` | `"AFN"` |
| `currency.all`       | `ALL`   | `currency`    | `currency-all` | `currency.all` | `x × 1`               | exact     | `iso-4217:ALL` | `"ALL"` |
| `currency.amd`       | `AMD`   | `currency`    | `currency-amd` | `currency.amd` | `x × 1`               | exact     | `iso-4217:AMD` | `"AMD"` |
| `currency.aoa`       | `AOA`   | `currency`    | `currency-aoa` | `currency.aoa` | `x × 1`               | exact     | `iso-4217:AOA` | `"AOA"` |
| `currency.ars`       | `ARS`   | `currency`    | `currency-ars` | `currency.ars` | `x × 1`               | exact     | `iso-4217:ARS` | `"ARS"` |
| `currency.aud`       | `A$`    | `currency`    | `currency-aud` | `currency.aud` | `x × 1`               | exact     | `iso-4217:AUD` | `"AUD"` |
| `currency.awg`       | `AWG`   | `currency`    | `currency-awg` | `currency.awg` | `x × 1`               | exact     | `iso-4217:AWG` | `"AWG"` |
| `currency.azn`       | `AZN`   | `currency`    | `currency-azn` | `currency.azn` | `x × 1`               | exact     | `iso-4217:AZN` | `"AZN"` |
| `currency.bam`       | `BAM`   | `currency`    | `currency-bam` | `currency.bam` | `x × 1`               | exact     | `iso-4217:BAM` | `"BAM"` |
| `currency.bbd`       | `BBD`   | `currency`    | `currency-bbd` | `currency.bbd` | `x × 1`               | exact     | `iso-4217:BBD` | `"BBD"` |
| `currency.bdt`       | `BDT`   | `currency`    | `currency-bdt` | `currency.bdt` | `x × 1`               | exact     | `iso-4217:BDT` | `"BDT"` |
| `currency.bhd`       | `BHD`   | `currency`    | `currency-bhd` | `currency.bhd` | `x × 1`               | exact     | `iso-4217:BHD` | `"BHD"` |
| `currency.bhd-fils`  | `fils`  | `currency`    | `currency-bhd` | `currency.bhd` | `x × 1/1000`          | exact     | —              | —       |
| `currency.bif`       | `BIF`   | `currency`    | `currency-bif` | `currency.bif` | `x × 1`               | exact     | `iso-4217:BIF` | `"BIF"` |
| `currency.bmd`       | `BMD`   | `currency`    | `currency-bmd` | `currency.bmd` | `x × 1`               | exact     | `iso-4217:BMD` | `"BMD"` |
| `currency.bnd`       | `BND`   | `currency`    | `currency-bnd` | `currency.bnd` | `x × 1`               | exact     | `iso-4217:BND` | `"BND"` |
| `currency.bob`       | `BOB`   | `currency`    | `currency-bob` | `currency.bob` | `x × 1`               | exact     | `iso-4217:BOB` | `"BOB"` |
| `currency.brl`       | `BRL`   | `currency`    | `currency-brl` | `currency.brl` | `x × 1`               | exact     | `iso-4217:BRL` | `"BRL"` |
| `currency.bsd`       | `BSD`   | `currency`    | `currency-bsd` | `currency.bsd` | `x × 1`               | exact     | `iso-4217:BSD` | `"BSD"` |
| `currency.btn`       | `BTN`   | `currency`    | `currency-btn` | `currency.btn` | `x × 1`               | exact     | `iso-4217:BTN` | `"BTN"` |
| `currency.bwp`       | `BWP`   | `currency`    | `currency-bwp` | `currency.bwp` | `x × 1`               | exact     | `iso-4217:BWP` | `"BWP"` |
| `currency.byn`       | `BYN`   | `currency`    | `currency-byn` | `currency.byn` | `x × 1`               | exact     | `iso-4217:BYN` | `"BYN"` |
| `currency.bzd`       | `BZD`   | `currency`    | `currency-bzd` | `currency.bzd` | `x × 1`               | exact     | `iso-4217:BZD` | `"BZD"` |
| `currency.cad`       | `C$`    | `currency`    | `currency-cad` | `currency.cad` | `x × 1`               | exact     | `iso-4217:CAD` | `"CAD"` |
| `currency.cdf`       | `CDF`   | `currency`    | `currency-cdf` | `currency.cdf` | `x × 1`               | exact     | `iso-4217:CDF` | `"CDF"` |
| `currency.chf`       | `CHF`   | `currency`    | `currency-chf` | `currency.chf` | `x × 1`               | exact     | `iso-4217:CHF` | `"CHF"` |
| `currency.clp`       | `CLP`   | `currency`    | `currency-clp` | `currency.clp` | `x × 1`               | exact     | `iso-4217:CLP` | `"CLP"` |
| `currency.cny`       | `CNY`   | `currency`    | `currency-cny` | `currency.cny` | `x × 1`               | exact     | `iso-4217:CNY` | `"CNY"` |
| `currency.cop`       | `COP`   | `currency`    | `currency-cop` | `currency.cop` | `x × 1`               | exact     | `iso-4217:COP` | `"COP"` |
| `currency.crc`       | `CRC`   | `currency`    | `currency-crc` | `currency.crc` | `x × 1`               | exact     | `iso-4217:CRC` | `"CRC"` |
| `currency.cup`       | `CUP`   | `currency`    | `currency-cup` | `currency.cup` | `x × 1`               | exact     | `iso-4217:CUP` | `"CUP"` |
| `currency.cve`       | `CVE`   | `currency`    | `currency-cve` | `currency.cve` | `x × 1`               | exact     | `iso-4217:CVE` | `"CVE"` |
| `currency.czk`       | `CZK`   | `currency`    | `currency-czk` | `currency.czk` | `x × 1`               | exact     | `iso-4217:CZK` | `"CZK"` |
| `currency.djf`       | `DJF`   | `currency`    | `currency-djf` | `currency.djf` | `x × 1`               | exact     | `iso-4217:DJF` | `"DJF"` |
| `currency.dkk`       | `DKK`   | `currency`    | `currency-dkk` | `currency.dkk` | `x × 1`               | exact     | `iso-4217:DKK` | `"DKK"` |
| `currency.dop`       | `DOP`   | `currency`    | `currency-dop` | `currency.dop` | `x × 1`               | exact     | `iso-4217:DOP` | `"DOP"` |
| `currency.dzd`       | `DZD`   | `currency`    | `currency-dzd` | `currency.dzd` | `x × 1`               | exact     | `iso-4217:DZD` | `"DZD"` |
| `currency.egp`       | `EGP`   | `currency`    | `currency-egp` | `currency.egp` | `x × 1`               | exact     | `iso-4217:EGP` | `"EGP"` |
| `currency.ern`       | `ERN`   | `currency`    | `currency-ern` | `currency.ern` | `x × 1`               | exact     | `iso-4217:ERN` | `"ERN"` |
| `currency.etb`       | `ETB`   | `currency`    | `currency-etb` | `currency.etb` | `x × 1`               | exact     | `iso-4217:ETB` | `"ETB"` |
| `currency.eur`       | `€`     | `currency`    | `currency-eur` | `currency.eur` | `x × 1`               | exact     | `iso-4217:EUR` | `"EUR"` |
| `currency.eur-cent`  | `c`     | `currency`    | `currency-eur` | `currency.eur` | `x × 1/100`           | exact     | —              | —       |
| `currency.fjd`       | `FJD`   | `currency`    | `currency-fjd` | `currency.fjd` | `x × 1`               | exact     | `iso-4217:FJD` | `"FJD"` |
| `currency.fkp`       | `FKP`   | `currency`    | `currency-fkp` | `currency.fkp` | `x × 1`               | exact     | `iso-4217:FKP` | `"FKP"` |
| `currency.gbp`       | `£`     | `currency`    | `currency-gbp` | `currency.gbp` | `x × 1`               | exact     | `iso-4217:GBP` | `"GBP"` |
| `currency.gbp-penny` | `p`     | `currency`    | `currency-gbp` | `currency.gbp` | `x × 1/100`           | exact     | —              | —       |
| `currency.gel`       | `GEL`   | `currency`    | `currency-gel` | `currency.gel` | `x × 1`               | exact     | `iso-4217:GEL` | `"GEL"` |
| `currency.ghs`       | `GHS`   | `currency`    | `currency-ghs` | `currency.ghs` | `x × 1`               | exact     | `iso-4217:GHS` | `"GHS"` |
| `currency.gip`       | `GIP`   | `currency`    | `currency-gip` | `currency.gip` | `x × 1`               | exact     | `iso-4217:GIP` | `"GIP"` |
| `currency.gmd`       | `GMD`   | `currency`    | `currency-gmd` | `currency.gmd` | `x × 1`               | exact     | `iso-4217:GMD` | `"GMD"` |
| `currency.gnf`       | `GNF`   | `currency`    | `currency-gnf` | `currency.gnf` | `x × 1`               | exact     | `iso-4217:GNF` | `"GNF"` |
| `currency.gtq`       | `GTQ`   | `currency`    | `currency-gtq` | `currency.gtq` | `x × 1`               | exact     | `iso-4217:GTQ` | `"GTQ"` |
| `currency.gyd`       | `GYD`   | `currency`    | `currency-gyd` | `currency.gyd` | `x × 1`               | exact     | `iso-4217:GYD` | `"GYD"` |
| `currency.hkd`       | `HKD`   | `currency`    | `currency-hkd` | `currency.hkd` | `x × 1`               | exact     | `iso-4217:HKD` | `"HKD"` |
| `currency.hnl`       | `HNL`   | `currency`    | `currency-hnl` | `currency.hnl` | `x × 1`               | exact     | `iso-4217:HNL` | `"HNL"` |
| `currency.htg`       | `HTG`   | `currency`    | `currency-htg` | `currency.htg` | `x × 1`               | exact     | `iso-4217:HTG` | `"HTG"` |
| `currency.huf`       | `HUF`   | `currency`    | `currency-huf` | `currency.huf` | `x × 1`               | exact     | `iso-4217:HUF` | `"HUF"` |
| `currency.idr`       | `IDR`   | `currency`    | `currency-idr` | `currency.idr` | `x × 1`               | exact     | `iso-4217:IDR` | `"IDR"` |
| `currency.ils`       | `ILS`   | `currency`    | `currency-ils` | `currency.ils` | `x × 1`               | exact     | `iso-4217:ILS` | `"ILS"` |
| `currency.inr`       | `₹`     | `currency`    | `currency-inr` | `currency.inr` | `x × 1`               | exact     | `iso-4217:INR` | `"INR"` |
| `currency.iqd`       | `IQD`   | `currency`    | `currency-iqd` | `currency.iqd` | `x × 1`               | exact     | `iso-4217:IQD` | `"IQD"` |
| `currency.irr`       | `IRR`   | `currency`    | `currency-irr` | `currency.irr` | `x × 1`               | exact     | `iso-4217:IRR` | `"IRR"` |
| `currency.isk`       | `ISK`   | `currency`    | `currency-isk` | `currency.isk` | `x × 1`               | exact     | `iso-4217:ISK` | `"ISK"` |
| `currency.jmd`       | `JMD`   | `currency`    | `currency-jmd` | `currency.jmd` | `x × 1`               | exact     | `iso-4217:JMD` | `"JMD"` |
| `currency.jod`       | `JOD`   | `currency`    | `currency-jod` | `currency.jod` | `x × 1`               | exact     | `iso-4217:JOD` | `"JOD"` |
| `currency.jpy`       | `¥`     | `currency`    | `currency-jpy` | `currency.jpy` | `x × 1`               | exact     | `iso-4217:JPY` | `"JPY"` |
| `currency.kes`       | `KES`   | `currency`    | `currency-kes` | `currency.kes` | `x × 1`               | exact     | `iso-4217:KES` | `"KES"` |
| `currency.kgs`       | `KGS`   | `currency`    | `currency-kgs` | `currency.kgs` | `x × 1`               | exact     | `iso-4217:KGS` | `"KGS"` |
| `currency.khr`       | `KHR`   | `currency`    | `currency-khr` | `currency.khr` | `x × 1`               | exact     | `iso-4217:KHR` | `"KHR"` |
| `currency.kmf`       | `KMF`   | `currency`    | `currency-kmf` | `currency.kmf` | `x × 1`               | exact     | `iso-4217:KMF` | `"KMF"` |
| `currency.kpw`       | `KPW`   | `currency`    | `currency-kpw` | `currency.kpw` | `x × 1`               | exact     | `iso-4217:KPW` | `"KPW"` |
| `currency.krw`       | `₩`     | `currency`    | `currency-krw` | `currency.krw` | `x × 1`               | exact     | `iso-4217:KRW` | `"KRW"` |
| `currency.kwd`       | `KWD`   | `currency`    | `currency-kwd` | `currency.kwd` | `x × 1`               | exact     | `iso-4217:KWD` | `"KWD"` |
| `currency.kwd-fils`  | `fils`  | `currency`    | `currency-kwd` | `currency.kwd` | `x × 1/1000`          | exact     | —              | —       |
| `currency.kyd`       | `KYD`   | `currency`    | `currency-kyd` | `currency.kyd` | `x × 1`               | exact     | `iso-4217:KYD` | `"KYD"` |
| `currency.kzt`       | `KZT`   | `currency`    | `currency-kzt` | `currency.kzt` | `x × 1`               | exact     | `iso-4217:KZT` | `"KZT"` |
| `currency.lak`       | `LAK`   | `currency`    | `currency-lak` | `currency.lak` | `x × 1`               | exact     | `iso-4217:LAK` | `"LAK"` |
| `currency.lbp`       | `LBP`   | `currency`    | `currency-lbp` | `currency.lbp` | `x × 1`               | exact     | `iso-4217:LBP` | `"LBP"` |
| `currency.lkr`       | `LKR`   | `currency`    | `currency-lkr` | `currency.lkr` | `x × 1`               | exact     | `iso-4217:LKR` | `"LKR"` |
| `currency.lrd`       | `LRD`   | `currency`    | `currency-lrd` | `currency.lrd` | `x × 1`               | exact     | `iso-4217:LRD` | `"LRD"` |
| `currency.lsl`       | `LSL`   | `currency`    | `currency-lsl` | `currency.lsl` | `x × 1`               | exact     | `iso-4217:LSL` | `"LSL"` |
| `currency.lyd`       | `LYD`   | `currency`    | `currency-lyd` | `currency.lyd` | `x × 1`               | exact     | `iso-4217:LYD` | `"LYD"` |
| `currency.mad`       | `MAD`   | `currency`    | `currency-mad` | `currency.mad` | `x × 1`               | exact     | `iso-4217:MAD` | `"MAD"` |
| `currency.mdl`       | `MDL`   | `currency`    | `currency-mdl` | `currency.mdl` | `x × 1`               | exact     | `iso-4217:MDL` | `"MDL"` |
| `currency.mga`       | `MGA`   | `currency`    | `currency-mga` | `currency.mga` | `x × 1`               | exact     | `iso-4217:MGA` | `"MGA"` |
| `currency.mkd`       | `MKD`   | `currency`    | `currency-mkd` | `currency.mkd` | `x × 1`               | exact     | `iso-4217:MKD` | `"MKD"` |
| `currency.mmk`       | `MMK`   | `currency`    | `currency-mmk` | `currency.mmk` | `x × 1`               | exact     | `iso-4217:MMK` | `"MMK"` |
| `currency.mnt`       | `MNT`   | `currency`    | `currency-mnt` | `currency.mnt` | `x × 1`               | exact     | `iso-4217:MNT` | `"MNT"` |
| `currency.mop`       | `MOP`   | `currency`    | `currency-mop` | `currency.mop` | `x × 1`               | exact     | `iso-4217:MOP` | `"MOP"` |
| `currency.mru`       | `MRU`   | `currency`    | `currency-mru` | `currency.mru` | `x × 1`               | exact     | `iso-4217:MRU` | `"MRU"` |
| `currency.mur`       | `MUR`   | `currency`    | `currency-mur` | `currency.mur` | `x × 1`               | exact     | `iso-4217:MUR` | `"MUR"` |
| `currency.mvr`       | `MVR`   | `currency`    | `currency-mvr` | `currency.mvr` | `x × 1`               | exact     | `iso-4217:MVR` | `"MVR"` |
| `currency.mwk`       | `MWK`   | `currency`    | `currency-mwk` | `currency.mwk` | `x × 1`               | exact     | `iso-4217:MWK` | `"MWK"` |
| `currency.mxn`       | `MX$`   | `currency`    | `currency-mxn` | `currency.mxn` | `x × 1`               | exact     | `iso-4217:MXN` | `"MXN"` |
| `currency.myr`       | `MYR`   | `currency`    | `currency-myr` | `currency.myr` | `x × 1`               | exact     | `iso-4217:MYR` | `"MYR"` |
| `currency.mzn`       | `MZN`   | `currency`    | `currency-mzn` | `currency.mzn` | `x × 1`               | exact     | `iso-4217:MZN` | `"MZN"` |
| `currency.nad`       | `NAD`   | `currency`    | `currency-nad` | `currency.nad` | `x × 1`               | exact     | `iso-4217:NAD` | `"NAD"` |
| `currency.ngn`       | `NGN`   | `currency`    | `currency-ngn` | `currency.ngn` | `x × 1`               | exact     | `iso-4217:NGN` | `"NGN"` |
| `currency.nio`       | `NIO`   | `currency`    | `currency-nio` | `currency.nio` | `x × 1`               | exact     | `iso-4217:NIO` | `"NIO"` |
| `currency.nok`       | `NOK`   | `currency`    | `currency-nok` | `currency.nok` | `x × 1`               | exact     | `iso-4217:NOK` | `"NOK"` |
| `currency.npr`       | `NPR`   | `currency`    | `currency-npr` | `currency.npr` | `x × 1`               | exact     | `iso-4217:NPR` | `"NPR"` |
| `currency.nzd`       | `NZD`   | `currency`    | `currency-nzd` | `currency.nzd` | `x × 1`               | exact     | `iso-4217:NZD` | `"NZD"` |
| `currency.omr`       | `OMR`   | `currency`    | `currency-omr` | `currency.omr` | `x × 1`               | exact     | `iso-4217:OMR` | `"OMR"` |
| `currency.pab`       | `PAB`   | `currency`    | `currency-pab` | `currency.pab` | `x × 1`               | exact     | `iso-4217:PAB` | `"PAB"` |
| `currency.pen`       | `PEN`   | `currency`    | `currency-pen` | `currency.pen` | `x × 1`               | exact     | `iso-4217:PEN` | `"PEN"` |
| `currency.pgk`       | `PGK`   | `currency`    | `currency-pgk` | `currency.pgk` | `x × 1`               | exact     | `iso-4217:PGK` | `"PGK"` |
| `currency.php`       | `₱`     | `currency`    | `currency-php` | `currency.php` | `x × 1`               | exact     | `iso-4217:PHP` | `"PHP"` |
| `currency.pkr`       | `PKR`   | `currency`    | `currency-pkr` | `currency.pkr` | `x × 1`               | exact     | `iso-4217:PKR` | `"PKR"` |
| `currency.pln`       | `PLN`   | `currency`    | `currency-pln` | `currency.pln` | `x × 1`               | exact     | `iso-4217:PLN` | `"PLN"` |
| `currency.pyg`       | `PYG`   | `currency`    | `currency-pyg` | `currency.pyg` | `x × 1`               | exact     | `iso-4217:PYG` | `"PYG"` |
| `currency.qar`       | `QAR`   | `currency`    | `currency-qar` | `currency.qar` | `x × 1`               | exact     | `iso-4217:QAR` | `"QAR"` |
| `currency.ron`       | `RON`   | `currency`    | `currency-ron` | `currency.ron` | `x × 1`               | exact     | `iso-4217:RON` | `"RON"` |
| `currency.rsd`       | `RSD`   | `currency`    | `currency-rsd` | `currency.rsd` | `x × 1`               | exact     | `iso-4217:RSD` | `"RSD"` |
| `currency.rub`       | `₽`     | `currency`    | `currency-rub` | `currency.rub` | `x × 1`               | exact     | `iso-4217:RUB` | `"RUB"` |
| `currency.rwf`       | `RWF`   | `currency`    | `currency-rwf` | `currency.rwf` | `x × 1`               | exact     | `iso-4217:RWF` | `"RWF"` |
| `currency.sar`       | `SAR`   | `currency`    | `currency-sar` | `currency.sar` | `x × 1`               | exact     | `iso-4217:SAR` | `"SAR"` |
| `currency.sbd`       | `SBD`   | `currency`    | `currency-sbd` | `currency.sbd` | `x × 1`               | exact     | `iso-4217:SBD` | `"SBD"` |
| `currency.scr`       | `SCR`   | `currency`    | `currency-scr` | `currency.scr` | `x × 1`               | exact     | `iso-4217:SCR` | `"SCR"` |
| `currency.sdg`       | `SDG`   | `currency`    | `currency-sdg` | `currency.sdg` | `x × 1`               | exact     | `iso-4217:SDG` | `"SDG"` |
| `currency.sek`       | `SEK`   | `currency`    | `currency-sek` | `currency.sek` | `x × 1`               | exact     | `iso-4217:SEK` | `"SEK"` |
| `currency.sgd`       | `SGD`   | `currency`    | `currency-sgd` | `currency.sgd` | `x × 1`               | exact     | `iso-4217:SGD` | `"SGD"` |
| `currency.shp`       | `SHP`   | `currency`    | `currency-shp` | `currency.shp` | `x × 1`               | exact     | `iso-4217:SHP` | `"SHP"` |
| `currency.sle`       | `SLE`   | `currency`    | `currency-sle` | `currency.sle` | `x × 1`               | exact     | `iso-4217:SLE` | `"SLE"` |
| `currency.sos`       | `SOS`   | `currency`    | `currency-sos` | `currency.sos` | `x × 1`               | exact     | `iso-4217:SOS` | `"SOS"` |
| `currency.srd`       | `SRD`   | `currency`    | `currency-srd` | `currency.srd` | `x × 1`               | exact     | `iso-4217:SRD` | `"SRD"` |
| `currency.ssp`       | `SSP`   | `currency`    | `currency-ssp` | `currency.ssp` | `x × 1`               | exact     | `iso-4217:SSP` | `"SSP"` |
| `currency.stn`       | `STN`   | `currency`    | `currency-stn` | `currency.stn` | `x × 1`               | exact     | `iso-4217:STN` | `"STN"` |
| `currency.svc`       | `SVC`   | `currency`    | `currency-svc` | `currency.svc` | `x × 1`               | exact     | `iso-4217:SVC` | `"SVC"` |
| `currency.syp`       | `SYP`   | `currency`    | `currency-syp` | `currency.syp` | `x × 1`               | exact     | `iso-4217:SYP` | `"SYP"` |
| `currency.szl`       | `SZL`   | `currency`    | `currency-szl` | `currency.szl` | `x × 1`               | exact     | `iso-4217:SZL` | `"SZL"` |
| `currency.thb`       | `THB`   | `currency`    | `currency-thb` | `currency.thb` | `x × 1`               | exact     | `iso-4217:THB` | `"THB"` |
| `currency.tjs`       | `TJS`   | `currency`    | `currency-tjs` | `currency.tjs` | `x × 1`               | exact     | `iso-4217:TJS` | `"TJS"` |
| `currency.tmt`       | `TMT`   | `currency`    | `currency-tmt` | `currency.tmt` | `x × 1`               | exact     | `iso-4217:TMT` | `"TMT"` |
| `currency.tnd`       | `TND`   | `currency`    | `currency-tnd` | `currency.tnd` | `x × 1`               | exact     | `iso-4217:TND` | `"TND"` |
| `currency.top`       | `TOP`   | `currency`    | `currency-top` | `currency.top` | `x × 1`               | exact     | `iso-4217:TOP` | `"TOP"` |
| `currency.try`       | `₺`     | `currency`    | `currency-try` | `currency.try` | `x × 1`               | exact     | `iso-4217:TRY` | `"TRY"` |
| `currency.ttd`       | `TTD`   | `currency`    | `currency-ttd` | `currency.ttd` | `x × 1`               | exact     | `iso-4217:TTD` | `"TTD"` |
| `currency.twd`       | `TWD`   | `currency`    | `currency-twd` | `currency.twd` | `x × 1`               | exact     | `iso-4217:TWD` | `"TWD"` |
| `currency.tzs`       | `TZS`   | `currency`    | `currency-tzs` | `currency.tzs` | `x × 1`               | exact     | `iso-4217:TZS` | `"TZS"` |
| `currency.uah`       | `UAH`   | `currency`    | `currency-uah` | `currency.uah` | `x × 1`               | exact     | `iso-4217:UAH` | `"UAH"` |
| `currency.ugx`       | `UGX`   | `currency`    | `currency-ugx` | `currency.ugx` | `x × 1`               | exact     | `iso-4217:UGX` | `"UGX"` |
| `currency.usd`       | `US$`   | `currency`    | `currency-usd` | `currency.usd` | `x × 1`               | exact     | `iso-4217:USD` | `"USD"` |
| `currency.usd-cent`  | `¢`     | `currency`    | `currency-usd` | `currency.usd` | `x × 1/100`           | exact     | —              | —       |
| `currency.uyu`       | `UYU`   | `currency`    | `currency-uyu` | `currency.uyu` | `x × 1`               | exact     | `iso-4217:UYU` | `"UYU"` |
| `currency.uzs`       | `UZS`   | `currency`    | `currency-uzs` | `currency.uzs` | `x × 1`               | exact     | `iso-4217:UZS` | `"UZS"` |
| `currency.ves`       | `VES`   | `currency`    | `currency-ves` | `currency.ves` | `x × 1`               | exact     | `iso-4217:VES` | `"VES"` |
| `currency.vnd`       | `₫`     | `currency`    | `currency-vnd` | `currency.vnd` | `x × 1`               | exact     | `iso-4217:VND` | `"VND"` |
| `currency.vuv`       | `VUV`   | `currency`    | `currency-vuv` | `currency.vuv` | `x × 1`               | exact     | `iso-4217:VUV` | `"VUV"` |
| `currency.wst`       | `WST`   | `currency`    | `currency-wst` | `currency.wst` | `x × 1`               | exact     | `iso-4217:WST` | `"WST"` |
| `currency.xaf`       | `FCFA`  | `currency`    | `currency-xaf` | `currency.xaf` | `x × 1`               | exact     | `iso-4217:XAF` | `"XAF"` |
| `currency.xcd`       | `EC$`   | `currency`    | `currency-xcd` | `currency.xcd` | `x × 1`               | exact     | `iso-4217:XCD` | `"XCD"` |
| `currency.xcg`       | `XCG`   | `currency`    | `currency-xcg` | `currency.xcg` | `x × 1`               | exact     | `iso-4217:XCG` | `"XCG"` |
| `currency.xof`       | `F CFA` | `currency`    | `currency-xof` | `currency.xof` | `x × 1`               | exact     | `iso-4217:XOF` | `"XOF"` |
| `currency.xpf`       | `CFPF`  | `currency`    | `currency-xpf` | `currency.xpf` | `x × 1`               | exact     | `iso-4217:XPF` | `"XPF"` |
| `currency.yer`       | `YER`   | `currency`    | `currency-yer` | `currency.yer` | `x × 1`               | exact     | `iso-4217:YER` | `"YER"` |
| `currency.zar`       | `ZAR`   | `currency`    | `currency-zar` | `currency.zar` | `x × 1`               | exact     | `iso-4217:ZAR` | `"ZAR"` |
| `currency.zmw`       | `ZMW`   | `currency`    | `currency-zmw` | `currency.zmw` | `x × 1`               | exact     | `iso-4217:ZMW` | `"ZMW"` |
| `currency.zwg`       | `ZWG`   | `currency`    | `currency-zwg` | `currency.zwg` | `x × 1`               | exact     | `iso-4217:ZWG` | `"ZWG"` |

| Canonical unit       | en-US                                                                      | en-GB                                                                      | fa-IR                           |
| -------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------- |
| `currency.aed`       | UAE dirham / UAE dirhams                                                   | UAE dirham / UAE dirhams                                                   | درهم امارات                     |
| `currency.aed-fils`  | UAE fils                                                                   | UAE fils                                                                   | فلس امارات                      |
| `currency.afn`       | Afghan afghani / Afghan afghanis                                           | Afghan afghani / Afghan afghanis                                           | افغانی                          |
| `currency.all`       | Albanian lek / Albanian lekë                                               | Albanian lek / Albanian lekë                                               | لک آلبانی                       |
| `currency.amd`       | Armenian dram / Armenian drams                                             | Armenian dram / Armenian drams                                             | درام ارمنستان                   |
| `currency.aoa`       | Angolan kwanza / Angolan kwanzas                                           | Angolan kwanza / Angolan kwanzas                                           | کوانزای آنگولا                  |
| `currency.ars`       | Argentine peso / Argentine pesos                                           | Argentine peso / Argentine pesos                                           | پزوی آرژانتین                   |
| `currency.aud`       | Australian dollar / Australian dollars                                     | Australian dollar / Australian dollars                                     | دلار استرالیا                   |
| `currency.awg`       | Aruban florin                                                              | Aruban florin                                                              | فلورین آروبا                    |
| `currency.azn`       | Azerbaijani manat / Azerbaijani manats                                     | Azerbaijani manat / Azerbaijani manats                                     | منات جمهوری آذربایجان           |
| `currency.bam`       | Bosnia-Herzegovina convertible mark / Bosnia-Herzegovina convertible marks | Bosnia-Herzegovina convertible mark / Bosnia-Herzegovina convertible marks | مارک تبدیل‌پذیر بوسنی و هرزگوین |
| `currency.bbd`       | Barbadian dollar / Barbadian dollars                                       | Barbadian dollar / Barbadian dollars                                       | دلار باربادوس                   |
| `currency.bdt`       | Bangladeshi taka / Bangladeshi takas                                       | Bangladeshi taka                                                           | تاکای بنگلادش                   |
| `currency.bhd`       | Bahraini dinar / Bahraini dinars                                           | Bahraini dinar / Bahraini dinars                                           | دینار بحرین                     |
| `currency.bhd-fils`  | Bahraini fils                                                              | Bahraini fils                                                              | فلس بحرین                       |
| `currency.bif`       | Burundian franc / Burundian francs                                         | Burundian franc / Burundian francs                                         | فرانک بوروندی                   |
| `currency.bmd`       | Bermudan dollar / Bermudan dollars                                         | Bermudan dollar / Bermudan dollars                                         | دلار برمودا                     |
| `currency.bnd`       | Brunei dollar / Brunei dollars                                             | Brunei dollar / Brunei dollars                                             | دلار برونئی                     |
| `currency.bob`       | Bolivian boliviano / Bolivian bolivianos                                   | Bolivian boliviano / Bolivian bolivianos                                   | بولیویانوی بولیوی               |
| `currency.brl`       | Brazilian real / Brazilian reais                                           | Brazilian real / Brazilian reais                                           | رئال برزیل                      |
| `currency.bsd`       | Bahamian dollar / Bahamian dollars                                         | Bahamian dollar / Bahamian dollars                                         | دلار باهاما                     |
| `currency.btn`       | Bhutanese ngultrum / Bhutanese ngultrums                                   | Bhutanese ngultrum / Bhutanese ngultrums                                   | انگولتروم بوتان                 |
| `currency.bwp`       | Botswanan pula / Botswanan pulas                                           | Botswanan pula / Botswanan pulas                                           | پولای بوتسوانا                  |
| `currency.byn`       | Belarusian ruble / Belarusian rubles                                       | Belarusian ruble / Belarusian rubles                                       | روبل بلاروس                     |
| `currency.bzd`       | Belize dollar / Belize dollars                                             | Belize dollar / Belize dollars                                             | دلار بلیز                       |
| `currency.cad`       | Canadian dollar / Canadian dollars                                         | Canadian dollar / Canadian dollars                                         | دلار کانادا                     |
| `currency.cdf`       | Congolese franc / Congolese francs                                         | Congolese franc / Congolese francs                                         | فرانک کنگو                      |
| `currency.chf`       | Swiss franc / Swiss francs                                                 | Swiss franc / Swiss francs                                                 | فرانک سوئیس                     |
| `currency.clp`       | Chilean peso / Chilean pesos                                               | Chilean peso / Chilean pesos                                               | پزوی شیلی                       |
| `currency.cny`       | Chinese yuan                                                               | Chinese yuan                                                               | یوان چین                        |
| `currency.cop`       | Colombian peso / Colombian pesos                                           | Colombian peso / Colombian pesos                                           | پزوی کلمبیا                     |
| `currency.crc`       | Costa Rican colón / Costa Rican colóns                                     | Costa Rican colón / Costa Rican colóns                                     | کولون کاستاریکا                 |
| `currency.cup`       | Cuban peso / Cuban pesos                                                   | Cuban peso / Cuban pesos                                                   | پزوی کوبا                       |
| `currency.cve`       | Cape Verdean escudo / Cape Verdean escudos                                 | Cape Verdean escudo / Cape Verdean escudos                                 | اسکودوی کیپ‌ورد                 |
| `currency.czk`       | Czech koruna / Czech korunas                                               | Czech koruna / Czech korunas                                               | کرون چک                         |
| `currency.djf`       | Djiboutian franc / Djiboutian francs                                       | Djiboutian franc / Djiboutian francs                                       | فرانک جیبوتی                    |
| `currency.dkk`       | Danish krone / Danish kroner                                               | Danish krone / Danish kroner                                               | کرون دانمارک                    |
| `currency.dop`       | Dominican peso / Dominican pesos                                           | Dominican peso / Dominican pesos                                           | پزوی جمهوری دومینیکن            |
| `currency.dzd`       | Algerian dinar / Algerian dinars                                           | Algerian dinar / Algerian dinars                                           | دینار الجزایر                   |
| `currency.egp`       | Egyptian pound / Egyptian pounds                                           | Egyptian pound / Egyptian pounds                                           | پوند مصر                        |
| `currency.ern`       | Eritrean nakfa / Eritrean nakfas                                           | Eritrean nakfa / Eritrean nakfas                                           | ناکفای اریتره                   |
| `currency.etb`       | Ethiopian birr / Ethiopian birrs                                           | Ethiopian birr / Ethiopian birrs                                           | بیر اتیوپی                      |
| `currency.eur`       | euro / euros                                                               | euro / euros                                                               | یورو                            |
| `currency.eur-cent`  | euro cent / euro cents                                                     | euro cent / euro cents                                                     | سنت یورو                        |
| `currency.fjd`       | Fijian dollar / Fijian dollars                                             | Fijian dollar / Fijian dollars                                             | دلار فیجی                       |
| `currency.fkp`       | Falkland Islands pound / Falkland Islands pounds                           | Falkland Islands pound / Falkland Islands pounds                           | پوند جزایر فالکلند              |
| `currency.gbp`       | pound sterling / pounds sterling                                           | pound sterling / pounds sterling                                           | پوند استرلینگ                   |
| `currency.gbp-penny` | penny / pence                                                              | penny / pence                                                              | پنی                             |
| `currency.gel`       | Georgian lari / Georgian laris                                             | Georgian lari / Georgian laris                                             | لاری گرجستان                    |
| `currency.ghs`       | Ghanaian cedi / Ghanaian cedis                                             | Ghanaian cedi / Ghanaian cedis                                             | سدی غنا                         |
| `currency.gip`       | Gibraltar pound / Gibraltar pounds                                         | Gibraltar pound / Gibraltar pounds                                         | پوند جبل‌الطارق                 |
| `currency.gmd`       | Gambian dalasi / Gambian dalasis                                           | Gambian dalasi / Gambian dalasis                                           | دالاسی گامبیا                   |
| `currency.gnf`       | Guinean franc / Guinean francs                                             | Guinean franc / Guinean francs                                             | فرانک گینه                      |
| `currency.gtq`       | Guatemalan quetzal / Guatemalan quetzals                                   | Guatemalan quetzal / Guatemalan quetzals                                   | کتزال گواتمالا                  |
| `currency.gyd`       | Guyanaese dollar / Guyanaese dollars                                       | Guyanaese dollar / Guyanaese dollars                                       | دلار گویانا                     |
| `currency.hkd`       | Hong Kong dollar / Hong Kong dollars                                       | Hong Kong dollar / Hong Kong dollars                                       | دلار هنگ‌کنگ                    |
| `currency.hnl`       | Honduran lempira / Honduran lempiras                                       | Honduran lempira / Honduran lempiras                                       | لمپیرای هندوراس                 |
| `currency.htg`       | Haitian gourde / Haitian gourdes                                           | Haitian gourde / Haitian gourdes                                           | گورد هائیتی                     |
| `currency.huf`       | Hungarian forint / Hungarian forints                                       | Hungarian forint / Hungarian forints                                       | فورینت مجارستان                 |
| `currency.idr`       | Indonesian rupiah / Indonesian rupiahs                                     | Indonesian rupiah / Indonesian rupiahs                                     | روپیه اندونزی                   |
| `currency.ils`       | Israeli new shekel / Israeli new shekels                                   | Israeli new shekel / Israeli new shekels                                   | شِکِل جدید اسرائیل                |
| `currency.inr`       | Indian rupee / Indian rupees                                               | Indian rupee / Indian rupees                                               | روپیه هند                       |
| `currency.iqd`       | Iraqi dinar / Iraqi dinars                                                 | Iraqi dinar / Iraqi dinars                                                 | دینار عراق                      |
| `currency.irr`       | Iranian rial / Iranian rials                                               | Iranian rial / Iranian rials                                               | ریال ایران                      |
| `currency.isk`       | Icelandic króna / Icelandic krónur                                         | Icelandic króna / Icelandic krónur                                         | کرونای ایسلند                   |
| `currency.jmd`       | Jamaican dollar / Jamaican dollars                                         | Jamaican dollar / Jamaican dollars                                         | دلار جامائیکا                   |
| `currency.jod`       | Jordanian dinar / Jordanian dinars                                         | Jordanian dinar / Jordanian dinars                                         | دینار اردن                      |
| `currency.jpy`       | Japanese yen                                                               | Japanese yen                                                               | ین ژاپن                         |
| `currency.kes`       | Kenyan shilling / Kenyan shillings                                         | Kenyan shilling / Kenyan shillings                                         | شیلینگ کنیا                     |
| `currency.kgs`       | Kyrgyz som / Kyrgyz soms                                                   | Kyrgyz som / Kyrgyz soms                                                   | سوم قرقیزستان                   |
| `currency.khr`       | Cambodian riel / Cambodian riels                                           | Cambodian riel / Cambodian riels                                           | ری‌یل کامبوج                    |
| `currency.kmf`       | Comorian franc / Comorian francs                                           | Comorian franc / Comorian francs                                           | فرانک کومورو                    |
| `currency.kpw`       | North Korean won                                                           | North Korean won                                                           | وون کرهٔ شمالی                   |
| `currency.krw`       | South Korean won                                                           | South Korean won                                                           | وون کره جنوبی                   |
| `currency.kwd`       | Kuwaiti dinar / Kuwaiti dinars                                             | Kuwaiti dinar / Kuwaiti dinars                                             | دینار کویت                      |
| `currency.kwd-fils`  | Kuwaiti fils                                                               | Kuwaiti fils                                                               | فلس کویت                        |
| `currency.kyd`       | Cayman Islands dollar / Cayman Islands dollars                             | Cayman Islands dollar / Cayman Islands dollars                             | دلار جزایر کِیمن                 |
| `currency.kzt`       | Kazakhstani tenge / Kazakhstani tenges                                     | Kazakhstani tenge / Kazakhstani tenges                                     | تنگهٔ قزاقستان                   |
| `currency.lak`       | Laotian kip / Laotian kips                                                 | Laotian kip / Laotian kips                                                 | کیپ لائوس                       |
| `currency.lbp`       | Lebanese pound / Lebanese pounds                                           | Lebanese pound / Lebanese pounds                                           | لیرهٔ لبنان                      |
| `currency.lkr`       | Sri Lankan rupee / Sri Lankan rupees                                       | Sri Lankan rupee / Sri Lankan rupees                                       | روپیهٔ سری‌لانکا                 |
| `currency.lrd`       | Liberian dollar / Liberian dollars                                         | Liberian dollar / Liberian dollars                                         | دلار لیبریا                     |
| `currency.lsl`       | Lesotho loti / Lesotho lotis                                               | Lesotho loti / Lesotho lotis                                               | لوتی لسوتو                      |
| `currency.lyd`       | Libyan dinar / Libyan dinars                                               | Libyan dinar / Libyan dinars                                               | دینار لیبی                      |
| `currency.mad`       | Moroccan dirham / Moroccan dirhams                                         | Moroccan dirham / Moroccan dirhams                                         | درهم مراکش                      |
| `currency.mdl`       | Moldovan leu / Moldovan lei                                                | Moldovan leu / Moldovan lei                                                | لئوی مولداوی                    |
| `currency.mga`       | Malagasy ariary / Malagasy ariaries                                        | Malagasy ariary / Malagasy ariaries                                        | آریاری مالاگاسی                 |
| `currency.mkd`       | Macedonian denar / Macedonian denari                                       | Macedonian denar / Macedonian denari                                       | دینار مقدونیه                   |
| `currency.mmk`       | Myanmar kyat / Myanmar kyats                                               | Myanmar kyat / Myanmar kyats                                               | کیات میانمار                    |
| `currency.mnt`       | Mongolian tugrik / Mongolian tugriks                                       | Mongolian tugrik / Mongolian tugriks                                       | توگریک مغولستان                 |
| `currency.mop`       | Macanese pataca / Macanese patacas                                         | Macanese pataca / Macanese patacas                                         | پاتاکای ماکائو                  |
| `currency.mru`       | Mauritanian ouguiya / Mauritanian ouguiyas                                 | Mauritanian ouguiya / Mauritanian ouguiyas                                 | اوگوئیای موریتانی               |
| `currency.mur`       | Mauritian rupee / Mauritian rupees                                         | Mauritian rupee / Mauritian rupees                                         | روپیهٔ موریس                     |
| `currency.mvr`       | Maldivian rufiyaa / Maldivian rufiyaas                                     | Maldivian rufiyaa / Maldivian rufiyaas                                     | روپیهٔ مالدیو                    |
| `currency.mwk`       | Malawian kwacha / Malawian kwachas                                         | Malawian kwacha / Malawian kwachas                                         | کواچای مالاوی                   |
| `currency.mxn`       | Mexican peso / Mexican pesos                                               | Mexican peso / Mexican pesos                                               | پزوی مکزیک                      |
| `currency.myr`       | Malaysian ringgit / Malaysian ringgits                                     | Malaysian ringgit / Malaysian ringgits                                     | رینگیت مالزی                    |
| `currency.mzn`       | Mozambican metical / Mozambican meticals                                   | Mozambican metical / Mozambican meticals                                   | متیکال موزامبیک                 |
| `currency.nad`       | Namibian dollar / Namibian dollars                                         | Namibian dollar / Namibian dollars                                         | دلار نامیبیا                    |
| `currency.ngn`       | Nigerian naira / Nigerian nairas                                           | Nigerian naira / Nigerian nairas                                           | نایرای نیجریه                   |
| `currency.nio`       | Nicaraguan córdoba / Nicaraguan córdobas                                   | Nicaraguan córdoba / Nicaraguan córdobas                                   | کوردوبای نیکاراگوئه             |
| `currency.nok`       | Norwegian krone / Norwegian kroner                                         | Norwegian krone / Norwegian kroner                                         | کرون نروژ                       |
| `currency.npr`       | Nepalese rupee / Nepalese rupees                                           | Nepalese rupee / Nepalese rupees                                           | روپیهٔ نپال                      |
| `currency.nzd`       | New Zealand dollar / New Zealand dollars                                   | New Zealand dollar / New Zealand dollars                                   | دلار نیوزیلند                   |
| `currency.omr`       | Omani rial / Omani rials                                                   | Omani rial / Omani rials                                                   | ریال عمان                       |
| `currency.pab`       | Panamanian balboa / Panamanian balboas                                     | Panamanian balboa / Panamanian balboas                                     | بالبوای پاناما                  |
| `currency.pen`       | Peruvian sol / Peruvian soles                                              | Peruvian sol / Peruvian soles                                              | سول پرو                         |
| `currency.pgk`       | Papua New Guinean kina                                                     | Papua New Guinean kina                                                     | کینای پاپوا گینهٔ نو             |
| `currency.php`       | Philippine peso / Philippine pesos                                         | Philippine peso / Philippine pesos                                         | پزوی فیلیپین                    |
| `currency.pkr`       | Pakistani rupee / Pakistani rupees                                         | Pakistani rupee / Pakistani rupees                                         | روپیهٔ پاکستان                   |
| `currency.pln`       | Polish zloty / Polish zlotys                                               | Polish zloty / Polish zlotys                                               | زلوتی لهستان                    |
| `currency.pyg`       | Paraguayan guarani / Paraguayan guaranis                                   | Paraguayan guarani / Paraguayan guaranis                                   | گوارانی پاراگوئه                |
| `currency.qar`       | Qatari riyal / Qatari riyals                                               | Qatari riyal / Qatari riyals                                               | ریال قطر                        |
| `currency.ron`       | Romanian leu / Romanian lei                                                | Romanian leu / Romanian lei                                                | لئوی رومانی                     |
| `currency.rsd`       | Serbian dinar / Serbian dinars                                             | Serbian dinar / Serbian dinars                                             | دینار صربستان                   |
| `currency.rub`       | Russian ruble / Russian rubles                                             | Russian rouble / Russian roubles                                           | روبل روسیه                      |
| `currency.rwf`       | Rwandan franc / Rwandan francs                                             | Rwandan franc / Rwandan francs                                             | فرانک رواندا                    |
| `currency.sar`       | Saudi riyal / Saudi riyals                                                 | Saudi riyal / Saudi riyals                                                 | ریال عربستان سعودی              |
| `currency.sbd`       | Solomon Islands dollar / Solomon Islands dollars                           | Solomon Islands dollar / Solomon Islands dollars                           | دلار جزایر سلیمان               |
| `currency.scr`       | Seychellois rupee / Seychellois rupees                                     | Seychellois rupee / Seychellois rupees                                     | روپیهٔ سیشل                      |
| `currency.sdg`       | Sudanese pound / Sudanese pounds                                           | Sudanese pound / Sudanese pounds                                           | پوند سودان                      |
| `currency.sek`       | Swedish krona / Swedish kronor                                             | Swedish krona / Swedish kronor                                             | کرون سوئد                       |
| `currency.sgd`       | Singapore dollar / Singapore dollars                                       | Singapore dollar / Singapore dollars                                       | دلار سنگاپور                    |
| `currency.shp`       | St. Helena pound / St. Helena pounds                                       | St. Helena pound / St. Helena pounds                                       | پوند سنت هلن                    |
| `currency.sle`       | Sierra Leonean leone / Sierra Leonean leones                               | Sierra Leonean leone / Sierra Leonean leones                               | لئون سیرالئون                   |
| `currency.sos`       | Somali shilling / Somali shillings                                         | Somali shilling / Somali shillings                                         | شیلینگ سومالی                   |
| `currency.srd`       | Surinamese dollar / Surinamese dollars                                     | Surinamese dollar / Surinamese dollars                                     | دلار سورینام                    |
| `currency.ssp`       | South Sudanese pound / South Sudanese pounds                               | South Sudanese pound / South Sudanese pounds                               | پوند سودان جنوبی                |
| `currency.stn`       | São Tomé & Príncipe dobra / São Tomé & Príncipe dobras                     | São Tomé & Príncipe dobra / São Tomé & Príncipe dobras                     | دوبرای سائوتومه و پرنسیپ        |
| `currency.svc`       | Salvadoran colón / Salvadoran colones                                      | Salvadoran colón / Salvadoran colones                                      | کولون السالوادور                |
| `currency.syp`       | Syrian pound / Syrian pounds                                               | Syrian pound / Syrian pounds                                               | لیرهٔ سوریه                      |
| `currency.szl`       | Swazi lilangeni / Swazi emalangeni                                         | Swazi lilangeni / Swazi emalangeni                                         | لیلانگنی سوازیلند               |
| `currency.thb`       | Thai baht                                                                  | Thai baht                                                                  | بات تایلند                      |
| `currency.tjs`       | Tajikistani somoni / Tajikistani somonis                                   | Tajikistani somoni / Tajikistani somonis                                   | سامانی تاجیکستان                |
| `currency.tmt`       | Turkmenistani manat                                                        | Turkmenistani manat                                                        | منات ترکمنستان                  |
| `currency.tnd`       | Tunisian dinar / Tunisian dinars                                           | Tunisian dinar / Tunisian dinars                                           | دینار تونس                      |
| `currency.top`       | Tongan paʻanga                                                             | Tongan paʻanga                                                             | پاآنگای تونگا                   |
| `currency.try`       | Turkish lira / Turkish liras                                               | Turkish lira / Turkish liras                                               | لیر ترکیه                       |
| `currency.ttd`       | Trinidad & Tobago dollar / Trinidad & Tobago dollars                       | Trinidad & Tobago dollar / Trinidad & Tobago dollars                       | دلار ترینیداد و توباگو          |
| `currency.twd`       | New Taiwan dollar / New Taiwan dollars                                     | New Taiwan dollar / New Taiwan dollars                                     | دلار جدید تایوان                |
| `currency.tzs`       | Tanzanian shilling / Tanzanian shillings                                   | Tanzanian shilling / Tanzanian shillings                                   | شیلینگ تانزانیا                 |
| `currency.uah`       | Ukrainian hryvnia / Ukrainian hryvnias                                     | Ukrainian hryvnia / Ukrainian hryvnias                                     | گریونا اوکراین                  |
| `currency.ugx`       | Ugandan shilling / Ugandan shillings                                       | Ugandan shilling / Ugandan shillings                                       | شیلینگ اوگاندا                  |
| `currency.usd`       | US dollar / US dollars                                                     | US dollar / US dollars                                                     | دلار آمریکا                     |
| `currency.usd-cent`  | US cent / US cents                                                         | US cent / US cents                                                         | سنت آمریکا                      |
| `currency.uyu`       | Uruguayan peso / Uruguayan pesos                                           | Uruguayan peso / Uruguayan pesos                                           | پزوی اوروگوئه                   |
| `currency.uzs`       | Uzbekistani som                                                            | Uzbekistani som                                                            | سوم ازبکستان                    |
| `currency.ves`       | Venezuelan bolívar / Venezuelan bolívars                                   | Venezuelan bolívar / Venezuelan bolívars                                   | بولیوار ونزوئلا                 |
| `currency.vnd`       | Vietnamese dong                                                            | Vietnamese dong                                                            | دانگ ویتنام                     |
| `currency.vuv`       | Vanuatu vatu / Vanuatu vatus                                               | Vanuatu vatu / Vanuatu vatus                                               | واتوی وانوواتو                  |
| `currency.wst`       | Samoan tala                                                                | Samoan tala                                                                | تالای ساموا                     |
| `currency.xaf`       | Central African CFA franc / Central African CFA francs                     | Central African CFA franc / Central African CFA francs                     | فرانک CFA مرکز افریقا           |
| `currency.xcd`       | East Caribbean dollar / East Caribbean dollars                             | East Caribbean dollar / East Caribbean dollars                             | دلار شرق کارائیب                |
| `currency.xcg`       | Caribbean guilder / Caribbean guilders                                     | Caribbean guilder / Caribbean guilders                                     | گیلدر کارائیب                   |
| `currency.xof`       | West African CFA franc / West African CFA francs                           | West African CFA franc / West African CFA francs                           | فرانک CFA غرب افریقا            |
| `currency.xpf`       | CFP franc / CFP francs                                                     | CFP franc / CFP francs                                                     | فرانک اقیانوسیه                 |
| `currency.yer`       | Yemeni rial / Yemeni rials                                                 | Yemeni rial / Yemeni rials                                                 | ریال یمن                        |
| `currency.zar`       | South African rand                                                         | South African rand                                                         | رند آفریقای جنوبی               |
| `currency.zmw`       | Zambian kwacha / Zambian kwachas                                           | Zambian kwacha / Zambian kwachas                                           | کواچای زامبیا                   |
| `currency.zwg`       | Zimbabwean gold                                                            | Zimbabwean gold                                                            | طلای زیمبابوه                   |

## `data-transfer-rate`

| Canonical unit                             | Symbol    | Quantity kind        | Group                | Reference unit                      | Reference calculation                   | Exactness | Standard codes | Aliases                           |
| ------------------------------------------ | --------- | -------------------- | -------------------- | ----------------------------------- | --------------------------------------- | --------- | -------------- | --------------------------------- |
| `data-transfer-rate.attobit-per-second`    | `abit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000000000`             | exact     | `ucum:abit/s`  | `"ab/s"`, `"abit/s"`, `"abps"`    |
| `data-transfer-rate.attobyte-per-second`   | `aB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000000000`              | exact     | `ucum:aBy/s`   | `"aB/s"`, `"aBps"`                |
| `data-transfer-rate.bit-per-second`        | `bit/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1`                                 | exact     | `ucum:bit/s`   | `"b/s"`, `"bit/s"`, `"bps"`       |
| `data-transfer-rate.byte-per-second`       | `B/s`     | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8`                                 | exact     | `ucum:By/s`    | `"B/s"`, `"Bps"`                  |
| `data-transfer-rate.centibit-per-second`   | `cbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/100`                             | exact     | `ucum:cbit/s`  | `"cb/s"`, `"cbit/s"`, `"cbps"`    |
| `data-transfer-rate.centibyte-per-second`  | `cB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 2/25`                              | exact     | `ucum:cBy/s`   | `"cB/s"`, `"cBps"`                |
| `data-transfer-rate.decabit-per-second`    | `dabit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 10`                                | exact     | `ucum:dabit/s` | `"dab/s"`, `"dabit/s"`, `"dabps"` |
| `data-transfer-rate.decabyte-per-second`   | `daB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 80`                                | exact     | `ucum:daBy/s`  | `"daB/s"`, `"daBps"`              |
| `data-transfer-rate.decibit-per-second`    | `dbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/10`                              | exact     | `ucum:dbit/s`  | `"db/s"`, `"dbit/s"`, `"dbps"`    |
| `data-transfer-rate.decibyte-per-second`   | `dB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 4/5`                               | exact     | `ucum:dBy/s`   | —                                 |
| `data-transfer-rate.exabit-per-second`     | `Ebit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000000000`               | exact     | `ucum:Ebit/s`  | `"Eb/s"`, `"Ebit/s"`, `"Ebps"`    |
| `data-transfer-rate.exabyte-per-second`    | `EB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000000000`               | exact     | `ucum:EBy/s`   | `"EB/s"`, `"EBps"`                |
| `data-transfer-rate.exbibit-per-second`    | `Eibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1152921504606846976`               | exact     | —              | `"Eib/s"`, `"Eibit/s"`, `"Eibps"` |
| `data-transfer-rate.exbibyte-per-second`   | `EiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 9223372036854775808`               | exact     | —              | `"EiB/s"`, `"EiBps"`              |
| `data-transfer-rate.femtobit-per-second`   | `fbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000000`                | exact     | `ucum:fbit/s`  | `"fb/s"`, `"fbit/s"`, `"fbps"`    |
| `data-transfer-rate.femtobyte-per-second`  | `fB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000000`                 | exact     | `ucum:fBy/s`   | `"fB/s"`, `"fBps"`                |
| `data-transfer-rate.gibibit-per-second`    | `Gibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1073741824`                        | exact     | `ucum:Gibit/s` | `"Gib/s"`, `"Gibit/s"`, `"Gibps"` |
| `data-transfer-rate.gibibyte-per-second`   | `GiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8589934592`                        | exact     | `ucum:GiBy/s`  | `"GiB/s"`, `"GiBps"`              |
| `data-transfer-rate.gigabit-per-second`    | `Gbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000`                        | exact     | `ucum:Gbit/s`  | `"Gb/s"`, `"Gbit/s"`, `"Gbps"`    |
| `data-transfer-rate.gigabyte-per-second`   | `GB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000`                        | exact     | `ucum:GBy/s`   | `"GB/s"`, `"GBps"`                |
| `data-transfer-rate.hectobit-per-second`   | `hbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 100`                               | exact     | `ucum:hbit/s`  | `"hb/s"`, `"hbit/s"`, `"hbps"`    |
| `data-transfer-rate.hectobyte-per-second`  | `hB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 800`                               | exact     | `ucum:hBy/s`   | `"hB/s"`, `"hBps"`                |
| `data-transfer-rate.kibibit-per-second`    | `Kibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1024`                              | exact     | `ucum:Kibit/s` | `"Kib/s"`, `"Kibit/s"`, `"Kibps"` |
| `data-transfer-rate.kibibyte-per-second`   | `KiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8192`                              | exact     | `ucum:KiBy/s`  | `"KiB/s"`, `"KiBps"`              |
| `data-transfer-rate.kilobit-per-second`    | `kbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000`                              | exact     | `ucum:kbit/s`  | `"kb/s"`, `"kbit/s"`, `"kbps"`    |
| `data-transfer-rate.kilobyte-per-second`   | `kB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000`                              | exact     | `ucum:kBy/s`   | `"kB/s"`, `"kBps"`                |
| `data-transfer-rate.mebibit-per-second`    | `Mibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1048576`                           | exact     | `ucum:Mibit/s` | `"Mib/s"`, `"Mibit/s"`, `"Mibps"` |
| `data-transfer-rate.mebibyte-per-second`   | `MiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8388608`                           | exact     | `ucum:MiBy/s`  | `"MiB/s"`, `"MiBps"`              |
| `data-transfer-rate.megabit-per-second`    | `Mbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000`                           | exact     | `ucum:Mbit/s`  | `"Mb/s"`, `"Mbit/s"`, `"Mbps"`    |
| `data-transfer-rate.megabyte-per-second`   | `MB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000`                           | exact     | `ucum:MBy/s`   | `"MB/s"`, `"MBps"`                |
| `data-transfer-rate.microbit-per-second`   | `μbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000`                         | exact     | `ucum:ubit/s`  | `"μb/s"`, `"μbit/s"`, `"μbps"`    |
| `data-transfer-rate.microbyte-per-second`  | `μB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000`                          | exact     | `ucum:uBy/s`   | `"μB/s"`, `"μBps"`                |
| `data-transfer-rate.millibit-per-second`   | `mbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000`                            | exact     | `ucum:mbit/s`  | `"mb/s"`, `"mbit/s"`, `"mbps"`    |
| `data-transfer-rate.millibyte-per-second`  | `mB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125`                             | exact     | `ucum:mBy/s`   | `"mB/s"`, `"mBps"`                |
| `data-transfer-rate.nanobit-per-second`    | `nbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000`                      | exact     | `ucum:nbit/s`  | `"nb/s"`, `"nbit/s"`, `"nbps"`    |
| `data-transfer-rate.nanobyte-per-second`   | `nB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000`                       | exact     | `ucum:nBy/s`   | `"nB/s"`, `"nBps"`                |
| `data-transfer-rate.pebibit-per-second`    | `Pibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1125899906842624`                  | exact     | —              | `"Pib/s"`, `"Pibit/s"`, `"Pibps"` |
| `data-transfer-rate.pebibyte-per-second`   | `PiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 9007199254740992`                  | exact     | —              | `"PiB/s"`, `"PiBps"`              |
| `data-transfer-rate.petabit-per-second`    | `Pbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000000`                  | exact     | `ucum:Pbit/s`  | `"Pb/s"`, `"Pbit/s"`, `"Pbps"`    |
| `data-transfer-rate.petabyte-per-second`   | `PB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000000`                  | exact     | `ucum:PBy/s`   | `"PB/s"`, `"PBps"`                |
| `data-transfer-rate.picobit-per-second`    | `pbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000`                   | exact     | `ucum:pbit/s`  | `"pb/s"`, `"pbit/s"`, `"pbps"`    |
| `data-transfer-rate.picobyte-per-second`   | `pB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000`                    | exact     | `ucum:pBy/s`   | `"pB/s"`, `"pBps"`                |
| `data-transfer-rate.quebibit-per-second`   | `Qibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1267650600228229401496703205376`   | exact     | —              | `"Qib/s"`, `"Qibit/s"`, `"Qibps"` |
| `data-transfer-rate.quebibyte-per-second`  | `QiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 10141204801825835211973625643008`  | exact     | —              | `"QiB/s"`, `"QiBps"`              |
| `data-transfer-rate.quectobit-per-second`  | `qbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000000000000000000000` | exact     | —              | `"qb/s"`, `"qbit/s"`, `"qbps"`    |
| `data-transfer-rate.quectobyte-per-second` | `qB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000000000000000000000`  | exact     | —              | `"qB/s"`, `"qBps"`                |
| `data-transfer-rate.quettabit-per-second`  | `Qbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000000000000000000000`   | exact     | —              | `"Qb/s"`, `"Qbit/s"`, `"Qbps"`    |
| `data-transfer-rate.quettabyte-per-second` | `QB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000000000000000000000`   | exact     | —              | `"QB/s"`, `"QBps"`                |
| `data-transfer-rate.robibit-per-second`    | `Ribit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1237940039285380274899124224`      | exact     | —              | `"Rib/s"`, `"Ribit/s"`, `"Ribps"` |
| `data-transfer-rate.robibyte-per-second`   | `RiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 9903520314283042199192993792`      | exact     | —              | `"RiB/s"`, `"RiBps"`              |
| `data-transfer-rate.ronnabit-per-second`   | `Rbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000000000000000000`      | exact     | —              | `"Rb/s"`, `"Rbit/s"`, `"Rbps"`    |
| `data-transfer-rate.ronnabyte-per-second`  | `RB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000000000000000000`      | exact     | —              | `"RB/s"`, `"RBps"`                |
| `data-transfer-rate.rontobit-per-second`   | `rbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000000000000000000`    | exact     | —              | `"rb/s"`, `"rbit/s"`, `"rbps"`    |
| `data-transfer-rate.rontobyte-per-second`  | `rB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000000000000000000`     | exact     | —              | `"rB/s"`, `"rBps"`                |
| `data-transfer-rate.tebibit-per-second`    | `Tibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1099511627776`                     | exact     | `ucum:Tibit/s` | `"Tib/s"`, `"Tibit/s"`, `"Tibps"` |
| `data-transfer-rate.tebibyte-per-second`   | `TiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8796093022208`                     | exact     | `ucum:TiBy/s`  | `"TiB/s"`, `"TiBps"`              |
| `data-transfer-rate.terabit-per-second`    | `Tbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000`                     | exact     | `ucum:Tbit/s`  | `"Tb/s"`, `"Tbit/s"`, `"Tbps"`    |
| `data-transfer-rate.terabyte-per-second`   | `TB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000`                     | exact     | `ucum:TBy/s`   | `"TB/s"`, `"TBps"`                |
| `data-transfer-rate.yobibit-per-second`    | `Yibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1208925819614629174706176`         | exact     | —              | `"Yib/s"`, `"Yibit/s"`, `"Yibps"` |
| `data-transfer-rate.yobibyte-per-second`   | `YiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 9671406556917033397649408`         | exact     | —              | `"YiB/s"`, `"YiBps"`              |
| `data-transfer-rate.yoctobit-per-second`   | `ybit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000000000000000`       | exact     | `ucum:ybit/s`  | `"yb/s"`, `"ybit/s"`, `"ybps"`    |
| `data-transfer-rate.yoctobyte-per-second`  | `yB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000000000000000`        | exact     | `ucum:yBy/s`   | `"yB/s"`, `"yBps"`                |
| `data-transfer-rate.yottabit-per-second`   | `Ybit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000000000000000`         | exact     | `ucum:Ybit/s`  | `"Yb/s"`, `"Ybit/s"`, `"Ybps"`    |
| `data-transfer-rate.yottabyte-per-second`  | `YB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000000000000000`         | exact     | `ucum:YBy/s`   | `"YB/s"`, `"YBps"`                |
| `data-transfer-rate.zebibit-per-second`    | `Zibit/s` | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1180591620717411303424`            | exact     | —              | `"Zib/s"`, `"Zibit/s"`, `"Zibps"` |
| `data-transfer-rate.zebibyte-per-second`   | `ZiB/s`   | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 9444732965739290427392`            | exact     | —              | `"ZiB/s"`, `"ZiBps"`              |
| `data-transfer-rate.zeptobit-per-second`   | `zbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/1000000000000000000000`          | exact     | `ucum:zbit/s`  | `"zb/s"`, `"zbit/s"`, `"zbps"`    |
| `data-transfer-rate.zeptobyte-per-second`  | `zB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1/125000000000000000000`           | exact     | `ucum:zBy/s`   | `"zB/s"`, `"zBps"`                |
| `data-transfer-rate.zettabit-per-second`   | `Zbit/s`  | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 1000000000000000000000`            | exact     | `ucum:Zbit/s`  | `"Zb/s"`, `"Zbit/s"`, `"Zbps"`    |
| `data-transfer-rate.zettabyte-per-second`  | `ZB/s`    | `data-transfer-rate` | `data-transfer-rate` | `data-transfer-rate.bit-per-second` | `x × 8000000000000000000000`            | exact     | `ucum:ZBy/s`   | `"ZB/s"`, `"ZBps"`                |

| Canonical unit                             | en-US                                          | en-GB                                          | fa-IR               |
| ------------------------------------------ | ---------------------------------------------- | ---------------------------------------------- | ------------------- |
| `data-transfer-rate.attobit-per-second`    | attobit per second / attobits per second       | attobit per second / attobits per second       | آتوبیت بر ثانیه     |
| `data-transfer-rate.attobyte-per-second`   | attobyte per second / attobytes per second     | attobyte per second / attobytes per second     | آتوبایت بر ثانیه    |
| `data-transfer-rate.bit-per-second`        | bit per second / bits per second               | bit per second / bits per second               | بیت بر ثانیه        |
| `data-transfer-rate.byte-per-second`       | byte per second / bytes per second             | byte per second / bytes per second             | بایت بر ثانیه       |
| `data-transfer-rate.centibit-per-second`   | centibit per second / centibits per second     | centibit per second / centibits per second     | سانتی‌بیت بر ثانیه  |
| `data-transfer-rate.centibyte-per-second`  | centibyte per second / centibytes per second   | centibyte per second / centibytes per second   | سانتی‌بایت بر ثانیه |
| `data-transfer-rate.decabit-per-second`    | decabit per second / decabits per second       | decabit per second / decabits per second       | دکابیت بر ثانیه     |
| `data-transfer-rate.decabyte-per-second`   | decabyte per second / decabytes per second     | decabyte per second / decabytes per second     | دکابایت بر ثانیه    |
| `data-transfer-rate.decibit-per-second`    | decibit per second / decibits per second       | decibit per second / decibits per second       | دسی‌بیت بر ثانیه    |
| `data-transfer-rate.decibyte-per-second`   | decibyte per second / decibytes per second     | decibyte per second / decibytes per second     | دسی‌بایت بر ثانیه   |
| `data-transfer-rate.exabit-per-second`     | exabit per second / exabits per second         | exabit per second / exabits per second         | اگزابیت بر ثانیه    |
| `data-transfer-rate.exabyte-per-second`    | exabyte per second / exabytes per second       | exabyte per second / exabytes per second       | اگزابایت بر ثانیه   |
| `data-transfer-rate.exbibit-per-second`    | exbibit per second / exbibits per second       | exbibit per second / exbibits per second       | اگزبی‌بیت بر ثانیه  |
| `data-transfer-rate.exbibyte-per-second`   | exbibyte per second / exbibytes per second     | exbibyte per second / exbibytes per second     | اگزبی‌بایت بر ثانیه |
| `data-transfer-rate.femtobit-per-second`   | femtobit per second / femtobits per second     | femtobit per second / femtobits per second     | فمتوبیت بر ثانیه    |
| `data-transfer-rate.femtobyte-per-second`  | femtobyte per second / femtobytes per second   | femtobyte per second / femtobytes per second   | فمتوبایت بر ثانیه   |
| `data-transfer-rate.gibibit-per-second`    | gibibit per second / gibibits per second       | gibibit per second / gibibits per second       | گیبی‌بیت بر ثانیه   |
| `data-transfer-rate.gibibyte-per-second`   | gibibyte per second / gibibytes per second     | gibibyte per second / gibibytes per second     | گیبی‌بایت بر ثانیه  |
| `data-transfer-rate.gigabit-per-second`    | gigabit per second / gigabits per second       | gigabit per second / gigabits per second       | گیگابیت بر ثانیه    |
| `data-transfer-rate.gigabyte-per-second`   | gigabyte per second / gigabytes per second     | gigabyte per second / gigabytes per second     | گیگابایت بر ثانیه   |
| `data-transfer-rate.hectobit-per-second`   | hectobit per second / hectobits per second     | hectobit per second / hectobits per second     | هکتوبیت بر ثانیه    |
| `data-transfer-rate.hectobyte-per-second`  | hectobyte per second / hectobytes per second   | hectobyte per second / hectobytes per second   | هکتوبایت بر ثانیه   |
| `data-transfer-rate.kibibit-per-second`    | kibibit per second / kibibits per second       | kibibit per second / kibibits per second       | کیبی‌بیت بر ثانیه   |
| `data-transfer-rate.kibibyte-per-second`   | kibibyte per second / kibibytes per second     | kibibyte per second / kibibytes per second     | کیبی‌بایت بر ثانیه  |
| `data-transfer-rate.kilobit-per-second`    | kilobit per second / kilobits per second       | kilobit per second / kilobits per second       | کیلوبیت بر ثانیه    |
| `data-transfer-rate.kilobyte-per-second`   | kilobyte per second / kilobytes per second     | kilobyte per second / kilobytes per second     | کیلوبایت بر ثانیه   |
| `data-transfer-rate.mebibit-per-second`    | mebibit per second / mebibits per second       | mebibit per second / mebibits per second       | مبی‌بیت بر ثانیه    |
| `data-transfer-rate.mebibyte-per-second`   | mebibyte per second / mebibytes per second     | mebibyte per second / mebibytes per second     | مبی‌بایت بر ثانیه   |
| `data-transfer-rate.megabit-per-second`    | megabit per second / megabits per second       | megabit per second / megabits per second       | مگابیت بر ثانیه     |
| `data-transfer-rate.megabyte-per-second`   | megabyte per second / megabytes per second     | megabyte per second / megabytes per second     | مگابایت بر ثانیه    |
| `data-transfer-rate.microbit-per-second`   | microbit per second / microbits per second     | microbit per second / microbits per second     | میکروبیت بر ثانیه   |
| `data-transfer-rate.microbyte-per-second`  | microbyte per second / microbytes per second   | microbyte per second / microbytes per second   | میکروبایت بر ثانیه  |
| `data-transfer-rate.millibit-per-second`   | millibit per second / millibits per second     | millibit per second / millibits per second     | میلی‌بیت بر ثانیه   |
| `data-transfer-rate.millibyte-per-second`  | millibyte per second / millibytes per second   | millibyte per second / millibytes per second   | میلی‌بایت بر ثانیه  |
| `data-transfer-rate.nanobit-per-second`    | nanobit per second / nanobits per second       | nanobit per second / nanobits per second       | نانوبیت بر ثانیه    |
| `data-transfer-rate.nanobyte-per-second`   | nanobyte per second / nanobytes per second     | nanobyte per second / nanobytes per second     | نانوبایت بر ثانیه   |
| `data-transfer-rate.pebibit-per-second`    | pebibit per second / pebibits per second       | pebibit per second / pebibits per second       | پبی‌بیت بر ثانیه    |
| `data-transfer-rate.pebibyte-per-second`   | pebibyte per second / pebibytes per second     | pebibyte per second / pebibytes per second     | پبی‌بایت بر ثانیه   |
| `data-transfer-rate.petabit-per-second`    | petabit per second / petabits per second       | petabit per second / petabits per second       | پتابیت بر ثانیه     |
| `data-transfer-rate.petabyte-per-second`   | petabyte per second / petabytes per second     | petabyte per second / petabytes per second     | پتابایت بر ثانیه    |
| `data-transfer-rate.picobit-per-second`    | picobit per second / picobits per second       | picobit per second / picobits per second       | پیکوبیت بر ثانیه    |
| `data-transfer-rate.picobyte-per-second`   | picobyte per second / picobytes per second     | picobyte per second / picobytes per second     | پیکوبایت بر ثانیه   |
| `data-transfer-rate.quebibit-per-second`   | quebibit per second / quebibits per second     | quebibit per second / quebibits per second     | کوبی‌بیت بر ثانیه   |
| `data-transfer-rate.quebibyte-per-second`  | quebibyte per second / quebibytes per second   | quebibyte per second / quebibytes per second   | کوبی‌بایت بر ثانیه  |
| `data-transfer-rate.quectobit-per-second`  | quectobit per second / quectobits per second   | quectobit per second / quectobits per second   | کوئکتوبیت بر ثانیه  |
| `data-transfer-rate.quectobyte-per-second` | quectobyte per second / quectobytes per second | quectobyte per second / quectobytes per second | کوئکتوبایت بر ثانیه |
| `data-transfer-rate.quettabit-per-second`  | quettabit per second / quettabits per second   | quettabit per second / quettabits per second   | کوئتابیت بر ثانیه   |
| `data-transfer-rate.quettabyte-per-second` | quettabyte per second / quettabytes per second | quettabyte per second / quettabytes per second | کوئتابایت بر ثانیه  |
| `data-transfer-rate.robibit-per-second`    | robibit per second / robibits per second       | robibit per second / robibits per second       | روبی‌بیت بر ثانیه   |
| `data-transfer-rate.robibyte-per-second`   | robibyte per second / robibytes per second     | robibyte per second / robibytes per second     | روبی‌بایت بر ثانیه  |
| `data-transfer-rate.ronnabit-per-second`   | ronnabit per second / ronnabits per second     | ronnabit per second / ronnabits per second     | رونابیت بر ثانیه    |
| `data-transfer-rate.ronnabyte-per-second`  | ronnabyte per second / ronnabytes per second   | ronnabyte per second / ronnabytes per second   | رونابایت بر ثانیه   |
| `data-transfer-rate.rontobit-per-second`   | rontobit per second / rontobits per second     | rontobit per second / rontobits per second     | رونتوبیت بر ثانیه   |
| `data-transfer-rate.rontobyte-per-second`  | rontobyte per second / rontobytes per second   | rontobyte per second / rontobytes per second   | رونتوبایت بر ثانیه  |
| `data-transfer-rate.tebibit-per-second`    | tebibit per second / tebibits per second       | tebibit per second / tebibits per second       | تبی‌بیت بر ثانیه    |
| `data-transfer-rate.tebibyte-per-second`   | tebibyte per second / tebibytes per second     | tebibyte per second / tebibytes per second     | تبی‌بایت بر ثانیه   |
| `data-transfer-rate.terabit-per-second`    | terabit per second / terabits per second       | terabit per second / terabits per second       | ترابیت بر ثانیه     |
| `data-transfer-rate.terabyte-per-second`   | terabyte per second / terabytes per second     | terabyte per second / terabytes per second     | ترابایت بر ثانیه    |
| `data-transfer-rate.yobibit-per-second`    | yobibit per second / yobibits per second       | yobibit per second / yobibits per second       | یوبی‌بیت بر ثانیه   |
| `data-transfer-rate.yobibyte-per-second`   | yobibyte per second / yobibytes per second     | yobibyte per second / yobibytes per second     | یوبی‌بایت بر ثانیه  |
| `data-transfer-rate.yoctobit-per-second`   | yoctobit per second / yoctobits per second     | yoctobit per second / yoctobits per second     | یوکتوبیت بر ثانیه   |
| `data-transfer-rate.yoctobyte-per-second`  | yoctobyte per second / yoctobytes per second   | yoctobyte per second / yoctobytes per second   | یوکتوبایت بر ثانیه  |
| `data-transfer-rate.yottabit-per-second`   | yottabit per second / yottabits per second     | yottabit per second / yottabits per second     | یوتابیت بر ثانیه    |
| `data-transfer-rate.yottabyte-per-second`  | yottabyte per second / yottabytes per second   | yottabyte per second / yottabytes per second   | یوتابایت بر ثانیه   |
| `data-transfer-rate.zebibit-per-second`    | zebibit per second / zebibits per second       | zebibit per second / zebibits per second       | زبی‌بیت بر ثانیه    |
| `data-transfer-rate.zebibyte-per-second`   | zebibyte per second / zebibytes per second     | zebibyte per second / zebibytes per second     | زبی‌بایت بر ثانیه   |
| `data-transfer-rate.zeptobit-per-second`   | zeptobit per second / zeptobits per second     | zeptobit per second / zeptobits per second     | زپتوبیت بر ثانیه    |
| `data-transfer-rate.zeptobyte-per-second`  | zeptobyte per second / zeptobytes per second   | zeptobyte per second / zeptobytes per second   | زپتوبایت بر ثانیه   |
| `data-transfer-rate.zettabit-per-second`   | zettabit per second / zettabits per second     | zettabit per second / zettabits per second     | زتابیت بر ثانیه     |
| `data-transfer-rate.zettabyte-per-second`  | zettabyte per second / zettabytes per second   | zettabyte per second / zettabytes per second   | زتابایت بر ثانیه    |

## `density`

| Canonical unit                       | Symbol       | Quantity kind | Group     | Reference unit                     | Reference calculation        | Exactness | Standard codes          | Aliases              |
| ------------------------------------ | ------------ | ------------- | --------- | ---------------------------------- | ---------------------------- | --------- | ----------------------- | -------------------- |
| `density.gram-per-cubic-centimeter`  | `g/cm³`      | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 1000`                   | exact     | `ucum:g/cm3`            | `"g/cm³"`            |
| `density.gram-per-liter`             | `g/L`        | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 1`                      | exact     | `ucum:g/L`              | `"g/L"`              |
| `density.gram-per-milliliter`        | `g/mL`       | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 1000`                   | exact     | `ucum:g/mL`             | `"g/mL"`             |
| `density.kilogram-per-cubic-meter`   | `kg/m³`      | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 1`                      | exact     | `ucum:kg/m3`            | `"kg/m3"`, `"kg/m³"` |
| `density.kilogram-per-liter`         | `kg/L`       | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 1000`                   | exact     | `ucum:kg/L`             | `"kg/L"`             |
| `density.pound-per-cubic-foot`       | `lb/ft³`     | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 28349523125/1769802912` | exact     | `ucum:[lb_av]/[ft_i]3`  | `"lb/ft³"`           |
| `density.pound-per-imperial-gallon`  | `lb/Imp gal` | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 45359237/454609`        | exact     | `ucum:[lb_av]/[gal_br]` | `"lb/Imp gal"`       |
| `density.pound-per-us-liquid-gallon` | `lb/US gal`  | `density`     | `density` | `density.kilogram-per-cubic-meter` | `x × 736351250/6145149`      | exact     | `ucum:[lb_av]/[gal_us]` | `"lb/US gal"`        |

| Canonical unit                       | en-US                                                    | en-GB                                                    | fa-IR                    |
| ------------------------------------ | -------------------------------------------------------- | -------------------------------------------------------- | ------------------------ |
| `density.gram-per-cubic-centimeter`  | gram per cubic centimeter / grams per cubic centimeter   | gram per cubic centimetre / grams per cubic centimetre   | گرم بر سانتی‌متر مکعب    |
| `density.gram-per-liter`             | gram per liter / grams per liter                         | gram per litre / grams per litre                         | گرم بر لیتر              |
| `density.gram-per-milliliter`        | gram per milliliter / grams per milliliter               | gram per millilitre / grams per millilitre               | گرم بر میلی‌لیتر         |
| `density.kilogram-per-cubic-meter`   | kilogram per cubic meter / kilograms per cubic meter     | kilogram per cubic metre / kilograms per cubic metre     | کیلوگرم بر متر مکعب      |
| `density.kilogram-per-liter`         | kilogram per liter / kilograms per liter                 | kilogram per litre / kilograms per litre                 | کیلوگرم بر لیتر          |
| `density.pound-per-cubic-foot`       | pound per cubic foot / pounds per cubic foot             | pound per cubic foot / pounds per cubic foot             | پوند بر فوت مکعب         |
| `density.pound-per-imperial-gallon`  | pound per imperial gallon / pounds per imperial gallon   | pound per imperial gallon / pounds per imperial gallon   | پوند بر گالن امپریال     |
| `density.pound-per-us-liquid-gallon` | pound per US liquid gallon / pounds per US liquid gallon | pound per US liquid gallon / pounds per US liquid gallon | پوند بر گالن مایع آمریکا |

## `digital-storage`

| Canonical unit               | Symbol  | Quantity kind     | Group             | Reference unit        | Reference calculation                   | Exactness | Standard codes | Aliases            |
| ---------------------------- | ------- | ----------------- | ----------------- | --------------------- | --------------------------------------- | --------- | -------------- | ------------------ |
| `digital-storage.attobit`    | `abit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000000000`             | exact     | `ucum:abit`    | `"ab"`, `"abit"`   |
| `digital-storage.attobyte`   | `aB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000000000`              | exact     | `ucum:aBy`     | `"aB"`             |
| `digital-storage.bit`        | `bit`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1`                                 | exact     | `ucum:bit`     | `"b"`, `"bit"`     |
| `digital-storage.byte`       | `B`     | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8`                                 | exact     | `ucum:By`      | `"B"`              |
| `digital-storage.centibit`   | `cbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/100`                             | exact     | `ucum:cbit`    | `"cb"`, `"cbit"`   |
| `digital-storage.centibyte`  | `cB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 2/25`                              | exact     | `ucum:cBy`     | `"cB"`             |
| `digital-storage.decabit`    | `dabit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 10`                                | exact     | `ucum:dabit`   | `"dab"`, `"dabit"` |
| `digital-storage.decabyte`   | `daB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 80`                                | exact     | `ucum:daBy`    | `"daB"`            |
| `digital-storage.decibit`    | `dbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/10`                              | exact     | `ucum:dbit`    | `"db"`, `"dbit"`   |
| `digital-storage.decibyte`   | `dB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 4/5`                               | exact     | `ucum:dBy`     | —                  |
| `digital-storage.exabit`     | `Ebit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000000000`               | exact     | `ucum:Ebit`    | `"Eb"`, `"Ebit"`   |
| `digital-storage.exabyte`    | `EB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000000000`               | exact     | `ucum:EBy`     | `"EB"`             |
| `digital-storage.exbibit`    | `Eibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1152921504606846976`               | exact     | —              | `"Eib"`, `"Eibit"` |
| `digital-storage.exbibyte`   | `EiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 9223372036854775808`               | exact     | —              | `"EiB"`            |
| `digital-storage.femtobit`   | `fbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000000`                | exact     | `ucum:fbit`    | `"fb"`, `"fbit"`   |
| `digital-storage.femtobyte`  | `fB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000000`                 | exact     | `ucum:fBy`     | `"fB"`             |
| `digital-storage.gibibit`    | `Gibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1073741824`                        | exact     | `ucum:Gibit`   | `"Gib"`, `"Gibit"` |
| `digital-storage.gibibyte`   | `GiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8589934592`                        | exact     | `ucum:GiBy`    | `"GiB"`            |
| `digital-storage.gigabit`    | `Gbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000`                        | exact     | `ucum:Gbit`    | `"Gb"`, `"Gbit"`   |
| `digital-storage.gigabyte`   | `GB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000`                        | exact     | `ucum:GBy`     | `"GB"`             |
| `digital-storage.hectobit`   | `hbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 100`                               | exact     | `ucum:hbit`    | `"hb"`, `"hbit"`   |
| `digital-storage.hectobyte`  | `hB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 800`                               | exact     | `ucum:hBy`     | `"hB"`             |
| `digital-storage.kibibit`    | `Kibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1024`                              | exact     | `ucum:Kibit`   | `"Kib"`, `"Kibit"` |
| `digital-storage.kibibyte`   | `KiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8192`                              | exact     | `ucum:KiBy`    | `"KiB"`            |
| `digital-storage.kilobit`    | `kbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000`                              | exact     | `ucum:kbit`    | `"kb"`, `"kbit"`   |
| `digital-storage.kilobyte`   | `kB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000`                              | exact     | `ucum:kBy`     | `"kB"`             |
| `digital-storage.mebibit`    | `Mibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1048576`                           | exact     | `ucum:Mibit`   | `"Mib"`, `"Mibit"` |
| `digital-storage.mebibyte`   | `MiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8388608`                           | exact     | `ucum:MiBy`    | `"MiB"`            |
| `digital-storage.megabit`    | `Mbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000`                           | exact     | `ucum:Mbit`    | `"Mb"`, `"Mbit"`   |
| `digital-storage.megabyte`   | `MB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000`                           | exact     | `ucum:MBy`     | `"MB"`             |
| `digital-storage.microbit`   | `μbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000`                         | exact     | `ucum:ubit`    | `"μb"`, `"μbit"`   |
| `digital-storage.microbyte`  | `μB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000`                          | exact     | `ucum:uBy`     | `"μB"`             |
| `digital-storage.millibit`   | `mbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000`                            | exact     | `ucum:mbit`    | `"mb"`, `"mbit"`   |
| `digital-storage.millibyte`  | `mB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125`                             | exact     | `ucum:mBy`     | `"mB"`             |
| `digital-storage.nanobit`    | `nbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000`                      | exact     | `ucum:nbit`    | `"nb"`, `"nbit"`   |
| `digital-storage.nanobyte`   | `nB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000`                       | exact     | `ucum:nBy`     | `"nB"`             |
| `digital-storage.pebibit`    | `Pibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1125899906842624`                  | exact     | —              | `"Pib"`, `"Pibit"` |
| `digital-storage.pebibyte`   | `PiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 9007199254740992`                  | exact     | —              | `"PiB"`            |
| `digital-storage.petabit`    | `Pbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000000`                  | exact     | `ucum:Pbit`    | `"Pb"`, `"Pbit"`   |
| `digital-storage.petabyte`   | `PB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000000`                  | exact     | `ucum:PBy`     | `"PB"`             |
| `digital-storage.picobit`    | `pbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000`                   | exact     | `ucum:pbit`    | `"pb"`, `"pbit"`   |
| `digital-storage.picobyte`   | `pB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000`                    | exact     | `ucum:pBy`     | `"pB"`             |
| `digital-storage.quebibit`   | `Qibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1267650600228229401496703205376`   | exact     | —              | `"Qib"`, `"Qibit"` |
| `digital-storage.quebibyte`  | `QiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 10141204801825835211973625643008`  | exact     | —              | `"QiB"`            |
| `digital-storage.quectobit`  | `qbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000000000000000000000` | exact     | —              | `"qb"`, `"qbit"`   |
| `digital-storage.quectobyte` | `qB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000000000000000000000`  | exact     | —              | `"qB"`             |
| `digital-storage.quettabit`  | `Qbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000000000000000000000`   | exact     | —              | `"Qb"`, `"Qbit"`   |
| `digital-storage.quettabyte` | `QB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000000000000000000000`   | exact     | —              | `"QB"`             |
| `digital-storage.robibit`    | `Ribit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1237940039285380274899124224`      | exact     | —              | `"Rib"`, `"Ribit"` |
| `digital-storage.robibyte`   | `RiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 9903520314283042199192993792`      | exact     | —              | `"RiB"`            |
| `digital-storage.ronnabit`   | `Rbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000000000000000000`      | exact     | —              | `"Rb"`, `"Rbit"`   |
| `digital-storage.ronnabyte`  | `RB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000000000000000000`      | exact     | —              | `"RB"`             |
| `digital-storage.rontobit`   | `rbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000000000000000000`    | exact     | —              | `"rb"`, `"rbit"`   |
| `digital-storage.rontobyte`  | `rB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000000000000000000`     | exact     | —              | `"rB"`             |
| `digital-storage.tebibit`    | `Tibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1099511627776`                     | exact     | `ucum:Tibit`   | `"Tib"`, `"Tibit"` |
| `digital-storage.tebibyte`   | `TiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8796093022208`                     | exact     | `ucum:TiBy`    | `"TiB"`            |
| `digital-storage.terabit`    | `Tbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000`                     | exact     | `ucum:Tbit`    | `"Tb"`, `"Tbit"`   |
| `digital-storage.terabyte`   | `TB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000`                     | exact     | `ucum:TBy`     | `"TB"`             |
| `digital-storage.yobibit`    | `Yibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1208925819614629174706176`         | exact     | —              | `"Yib"`, `"Yibit"` |
| `digital-storage.yobibyte`   | `YiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 9671406556917033397649408`         | exact     | —              | `"YiB"`            |
| `digital-storage.yoctobit`   | `ybit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000000000000000`       | exact     | `ucum:ybit`    | `"yb"`, `"ybit"`   |
| `digital-storage.yoctobyte`  | `yB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000000000000000`        | exact     | `ucum:yBy`     | `"yB"`             |
| `digital-storage.yottabit`   | `Ybit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000000000000000`         | exact     | `ucum:Ybit`    | `"Yb"`, `"Ybit"`   |
| `digital-storage.yottabyte`  | `YB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000000000000000`         | exact     | `ucum:YBy`     | `"YB"`             |
| `digital-storage.zebibit`    | `Zibit` | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1180591620717411303424`            | exact     | —              | `"Zib"`, `"Zibit"` |
| `digital-storage.zebibyte`   | `ZiB`   | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 9444732965739290427392`            | exact     | —              | `"ZiB"`            |
| `digital-storage.zeptobit`   | `zbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/1000000000000000000000`          | exact     | `ucum:zbit`    | `"zb"`, `"zbit"`   |
| `digital-storage.zeptobyte`  | `zB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1/125000000000000000000`           | exact     | `ucum:zBy`     | `"zB"`             |
| `digital-storage.zettabit`   | `Zbit`  | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 1000000000000000000000`            | exact     | `ucum:Zbit`    | `"Zb"`, `"Zbit"`   |
| `digital-storage.zettabyte`  | `ZB`    | `digital-storage` | `digital-storage` | `digital-storage.bit` | `x × 8000000000000000000000`            | exact     | `ucum:ZBy`     | `"ZB"`             |

| Canonical unit               | en-US                    | en-GB                    | fa-IR      |
| ---------------------------- | ------------------------ | ------------------------ | ---------- |
| `digital-storage.attobit`    | attobit / attobits       | attobit / attobits       | آتوبیت     |
| `digital-storage.attobyte`   | attobyte / attobytes     | attobyte / attobytes     | آتوبایت    |
| `digital-storage.bit`        | bit / bits               | bit / bits               | بیت        |
| `digital-storage.byte`       | byte / bytes             | byte / bytes             | بایت       |
| `digital-storage.centibit`   | centibit / centibits     | centibit / centibits     | سانتی‌بیت  |
| `digital-storage.centibyte`  | centibyte / centibytes   | centibyte / centibytes   | سانتی‌بایت |
| `digital-storage.decabit`    | decabit / decabits       | decabit / decabits       | دکابیت     |
| `digital-storage.decabyte`   | decabyte / decabytes     | decabyte / decabytes     | دکابایت    |
| `digital-storage.decibit`    | decibit / decibits       | decibit / decibits       | دسی‌بیت    |
| `digital-storage.decibyte`   | decibyte / decibytes     | decibyte / decibytes     | دسی‌بایت   |
| `digital-storage.exabit`     | exabit / exabits         | exabit / exabits         | اگزابیت    |
| `digital-storage.exabyte`    | exabyte / exabytes       | exabyte / exabytes       | اگزابایت   |
| `digital-storage.exbibit`    | exbibit / exbibits       | exbibit / exbibits       | اگزبی‌بیت  |
| `digital-storage.exbibyte`   | exbibyte / exbibytes     | exbibyte / exbibytes     | اگزبی‌بایت |
| `digital-storage.femtobit`   | femtobit / femtobits     | femtobit / femtobits     | فمتوبیت    |
| `digital-storage.femtobyte`  | femtobyte / femtobytes   | femtobyte / femtobytes   | فمتوبایت   |
| `digital-storage.gibibit`    | gibibit / gibibits       | gibibit / gibibits       | گیبی‌بیت   |
| `digital-storage.gibibyte`   | gibibyte / gibibytes     | gibibyte / gibibytes     | گیبی‌بایت  |
| `digital-storage.gigabit`    | gigabit / gigabits       | gigabit / gigabits       | گیگابیت    |
| `digital-storage.gigabyte`   | gigabyte / gigabytes     | gigabyte / gigabytes     | گیگابایت   |
| `digital-storage.hectobit`   | hectobit / hectobits     | hectobit / hectobits     | هکتوبیت    |
| `digital-storage.hectobyte`  | hectobyte / hectobytes   | hectobyte / hectobytes   | هکتوبایت   |
| `digital-storage.kibibit`    | kibibit / kibibits       | kibibit / kibibits       | کیبی‌بیت   |
| `digital-storage.kibibyte`   | kibibyte / kibibytes     | kibibyte / kibibytes     | کیبی‌بایت  |
| `digital-storage.kilobit`    | kilobit / kilobits       | kilobit / kilobits       | کیلوبیت    |
| `digital-storage.kilobyte`   | kilobyte / kilobytes     | kilobyte / kilobytes     | کیلوبایت   |
| `digital-storage.mebibit`    | mebibit / mebibits       | mebibit / mebibits       | مبی‌بیت    |
| `digital-storage.mebibyte`   | mebibyte / mebibytes     | mebibyte / mebibytes     | مبی‌بایت   |
| `digital-storage.megabit`    | megabit / megabits       | megabit / megabits       | مگابیت     |
| `digital-storage.megabyte`   | megabyte / megabytes     | megabyte / megabytes     | مگابایت    |
| `digital-storage.microbit`   | microbit / microbits     | microbit / microbits     | میکروبیت   |
| `digital-storage.microbyte`  | microbyte / microbytes   | microbyte / microbytes   | میکروبایت  |
| `digital-storage.millibit`   | millibit / millibits     | millibit / millibits     | میلی‌بیت   |
| `digital-storage.millibyte`  | millibyte / millibytes   | millibyte / millibytes   | میلی‌بایت  |
| `digital-storage.nanobit`    | nanobit / nanobits       | nanobit / nanobits       | نانوبیت    |
| `digital-storage.nanobyte`   | nanobyte / nanobytes     | nanobyte / nanobytes     | نانوبایت   |
| `digital-storage.pebibit`    | pebibit / pebibits       | pebibit / pebibits       | پبی‌بیت    |
| `digital-storage.pebibyte`   | pebibyte / pebibytes     | pebibyte / pebibytes     | پبی‌بایت   |
| `digital-storage.petabit`    | petabit / petabits       | petabit / petabits       | پتابیت     |
| `digital-storage.petabyte`   | petabyte / petabytes     | petabyte / petabytes     | پتابایت    |
| `digital-storage.picobit`    | picobit / picobits       | picobit / picobits       | پیکوبیت    |
| `digital-storage.picobyte`   | picobyte / picobytes     | picobyte / picobytes     | پیکوبایت   |
| `digital-storage.quebibit`   | quebibit / quebibits     | quebibit / quebibits     | کوبی‌بیت   |
| `digital-storage.quebibyte`  | quebibyte / quebibytes   | quebibyte / quebibytes   | کوبی‌بایت  |
| `digital-storage.quectobit`  | quectobit / quectobits   | quectobit / quectobits   | کوئکتوبیت  |
| `digital-storage.quectobyte` | quectobyte / quectobytes | quectobyte / quectobytes | کوئکتوبایت |
| `digital-storage.quettabit`  | quettabit / quettabits   | quettabit / quettabits   | کوئتابیت   |
| `digital-storage.quettabyte` | quettabyte / quettabytes | quettabyte / quettabytes | کوئتابایت  |
| `digital-storage.robibit`    | robibit / robibits       | robibit / robibits       | روبی‌بیت   |
| `digital-storage.robibyte`   | robibyte / robibytes     | robibyte / robibytes     | روبی‌بایت  |
| `digital-storage.ronnabit`   | ronnabit / ronnabits     | ronnabit / ronnabits     | رونابیت    |
| `digital-storage.ronnabyte`  | ronnabyte / ronnabytes   | ronnabyte / ronnabytes   | رونابایت   |
| `digital-storage.rontobit`   | rontobit / rontobits     | rontobit / rontobits     | رونتوبیت   |
| `digital-storage.rontobyte`  | rontobyte / rontobytes   | rontobyte / rontobytes   | رونتوبایت  |
| `digital-storage.tebibit`    | tebibit / tebibits       | tebibit / tebibits       | تبی‌بیت    |
| `digital-storage.tebibyte`   | tebibyte / tebibytes     | tebibyte / tebibytes     | تبی‌بایت   |
| `digital-storage.terabit`    | terabit / terabits       | terabit / terabits       | ترابیت     |
| `digital-storage.terabyte`   | terabyte / terabytes     | terabyte / terabytes     | ترابایت    |
| `digital-storage.yobibit`    | yobibit / yobibits       | yobibit / yobibits       | یوبی‌بیت   |
| `digital-storage.yobibyte`   | yobibyte / yobibytes     | yobibyte / yobibytes     | یوبی‌بایت  |
| `digital-storage.yoctobit`   | yoctobit / yoctobits     | yoctobit / yoctobits     | یوکتوبیت   |
| `digital-storage.yoctobyte`  | yoctobyte / yoctobytes   | yoctobyte / yoctobytes   | یوکتوبایت  |
| `digital-storage.yottabit`   | yottabit / yottabits     | yottabit / yottabits     | یوتابیت    |
| `digital-storage.yottabyte`  | yottabyte / yottabytes   | yottabyte / yottabytes   | یوتابایت   |
| `digital-storage.zebibit`    | zebibit / zebibits       | zebibit / zebibits       | زبی‌بیت    |
| `digital-storage.zebibyte`   | zebibyte / zebibytes     | zebibyte / zebibytes     | زبی‌بایت   |
| `digital-storage.zeptobit`   | zeptobit / zeptobits     | zeptobit / zeptobits     | زپتوبیت    |
| `digital-storage.zeptobyte`  | zeptobyte / zeptobytes   | zeptobyte / zeptobytes   | زپتوبایت   |
| `digital-storage.zettabit`   | zettabit / zettabits     | zettabit / zettabits     | زتابیت     |
| `digital-storage.zettabyte`  | zettabyte / zettabytes   | zettabyte / zettabytes   | زتابایت    |

## `duration`

| Canonical unit         | Symbol | Quantity kind | Group      | Reference unit    | Reference calculation | Exactness | Standard codes | Aliases                |
| ---------------------- | ------ | ------------- | ---------- | ----------------- | --------------------- | --------- | -------------- | ---------------------- |
| `duration.day`         | `d`    | `duration`    | `duration` | `duration.second` | `x × 86400`           | exact     | `ucum:d`       | `"d"`                  |
| `duration.hour`        | `h`    | `duration`    | `duration` | `duration.second` | `x × 3600`            | exact     | `ucum:h`       | `"h"`                  |
| `duration.microsecond` | `μs`   | `duration`    | `duration` | `duration.second` | `x × 1/1000000`       | exact     | `ucum:us`      | `"us"`, `"µs"`, `"μs"` |
| `duration.millisecond` | `ms`   | `duration`    | `duration` | `duration.second` | `x × 1/1000`          | exact     | `ucum:ms`      | `"ms"`                 |
| `duration.minute`      | `min`  | `duration`    | `duration` | `duration.second` | `x × 60`              | exact     | `ucum:min`     | `"min"`                |
| `duration.nanosecond`  | `ns`   | `duration`    | `duration` | `duration.second` | `x × 1/1000000000`    | exact     | `ucum:ns`      | `"ns"`                 |
| `duration.second`      | `s`    | `duration`    | `duration` | `duration.second` | `x × 1`               | exact     | `ucum:s`       | `"s"`                  |
| `duration.week`        | `wk`   | `duration`    | `duration` | `duration.second` | `x × 604800`          | exact     | `ucum:wk`      | `"wk"`                 |

| Canonical unit         | en-US                      | en-GB                      | fa-IR      |
| ---------------------- | -------------------------- | -------------------------- | ---------- |
| `duration.day`         | day / days                 | day / days                 | روز        |
| `duration.hour`        | hour / hours               | hour / hours               | ساعت       |
| `duration.microsecond` | microsecond / microseconds | microsecond / microseconds | میکروثانیه |
| `duration.millisecond` | millisecond / milliseconds | millisecond / milliseconds | میلی‌ثانیه |
| `duration.minute`      | minute / minutes           | minute / minutes           | دقیقه      |
| `duration.nanosecond`  | nanosecond / nanoseconds   | nanosecond / nanoseconds   | نانوثانیه  |
| `duration.second`      | second / seconds           | second / seconds           | ثانیه      |
| `duration.week`        | week / weeks               | week / weeks               | هفته       |

## `energy`

| Canonical unit                       | Symbol   | Quantity kind | Group    | Reference unit | Reference calculation                        | Exactness | Standard codes         | Aliases                 |
| ------------------------------------ | -------- | ------------- | -------- | -------------- | -------------------------------------------- | --------- | ---------------------- | ----------------------- |
| `energy.attojoule`                   | `aJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000000000`                  | exact     | `ucum:aJ`              | `"aJ"`                  |
| `energy.centijoule`                  | `cJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/100`                                  | exact     | `ucum:cJ`              | `"cJ"`                  |
| `energy.decajoule`                   | `daJ`    | `energy`      | `energy` | `energy.joule` | `x × 10`                                     | exact     | `ucum:daJ`             | `"daJ"`                 |
| `energy.decijoule`                   | `dJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/10`                                   | exact     | `ucum:dJ`              | `"dJ"`                  |
| `energy.electronvolt`                | `eV`     | `energy`      | `energy` | `energy.joule` | `x × 801088317/5000000000000000000000000000` | exact     | `ucum:eV`              | `"eV"`                  |
| `energy.erg`                         | `erg`    | `energy`      | `energy` | `energy.joule` | `x × 1/10000000`                             | exact     | `ucum:erg`             | `"erg"`                 |
| `energy.exajoule`                    | `EJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000000000`                    | exact     | `ucum:EJ`              | `"EJ"`                  |
| `energy.femtojoule`                  | `fJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000000`                     | exact     | `ucum:fJ`              | `"fJ"`                  |
| `energy.foot-pound-force`            | `ft·lbf` | `energy`      | `energy` | `energy.joule` | `x × 3389544870828501/2500000000000000`      | exact     | `ucum:[ft_i].[lbf_av]` | `"ft·lbf"`              |
| `energy.gigaelectronvolt`            | `GeV`    | `energy`      | `energy` | `energy.joule` | `x × 801088317/5000000000000000000`          | exact     | `ucum:GeV`             | `"GeV"`                 |
| `energy.gigajoule`                   | `GJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000`                             | exact     | `ucum:GJ`              | `"GJ"`                  |
| `energy.hectojoule`                  | `hJ`     | `energy`      | `energy` | `energy.joule` | `x × 100`                                    | exact     | `ucum:hJ`              | `"hJ"`                  |
| `energy.international-table-btu`     | `Btu_IT` | `energy`      | `energy` | `energy.joule` | `x × 52752792631/50000000`                   | exact     | `ucum:[Btu_IT]`        | `"Btu_IT"`              |
| `energy.international-table-calorie` | `calᵢₜ`  | `energy`      | `energy` | `energy.joule` | `x × 10467/2500`                             | exact     | `ucum:cal_IT`          | `"cal_IT"`, `"calᵢₜ"`   |
| `energy.joule`                       | `J`      | `energy`      | `energy` | `energy.joule` | `x × 1`                                      | exact     | `ucum:J`               | `"J"`                   |
| `energy.kiloelectronvolt`            | `keV`    | `energy`      | `energy` | `energy.joule` | `x × 801088317/5000000000000000000000000`    | exact     | `ucum:keV`             | `"keV"`                 |
| `energy.kilojoule`                   | `kJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000`                                   | exact     | `ucum:kJ`              | `"kJ"`                  |
| `energy.kilowatt-hour`               | `kWh`    | `energy`      | `energy` | `energy.joule` | `x × 3600000`                                | exact     | `ucum:kW.h`            | `"kWh"`                 |
| `energy.megaelectronvolt`            | `MeV`    | `energy`      | `energy` | `energy.joule` | `x × 801088317/5000000000000000000000`       | exact     | `ucum:MeV`             | `"MeV"`                 |
| `energy.megajoule`                   | `MJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000`                                | exact     | `ucum:MJ`              | `"MJ"`                  |
| `energy.megawatt-hour`               | `MWh`    | `energy`      | `energy` | `energy.joule` | `x × 3600000000`                             | exact     | `ucum:MW.h`            | `"MWh"`                 |
| `energy.microjoule`                  | `μJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000`                              | exact     | `ucum:uJ`              | `"μJ"`                  |
| `energy.millijoule`                  | `mJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000`                                 | exact     | `ucum:mJ`              | `"mJ"`                  |
| `energy.nanojoule`                   | `nJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000`                           | exact     | `ucum:nJ`              | `"nJ"`                  |
| `energy.petajoule`                   | `PJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000000`                       | exact     | `ucum:PJ`              | `"PJ"`                  |
| `energy.picojoule`                   | `pJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000`                        | exact     | `ucum:pJ`              | `"pJ"`                  |
| `energy.quectojoule`                 | `qJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000000000000000000000`      | exact     | —                      | `"qJ"`                  |
| `energy.quettajoule`                 | `QJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000000000000000000000`        | exact     | —                      | `"QJ"`                  |
| `energy.ronnajoule`                  | `RJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000000000000000000`           | exact     | —                      | `"RJ"`                  |
| `energy.rontojoule`                  | `rJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000000000000000000`         | exact     | —                      | `"rJ"`                  |
| `energy.teraelectronvolt`            | `TeV`    | `energy`      | `energy` | `energy.joule` | `x × 801088317/5000000000000000`             | exact     | `ucum:TeV`             | `"TeV"`                 |
| `energy.terajoule`                   | `TJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000`                          | exact     | `ucum:TJ`              | `"TJ"`                  |
| `energy.thermochemical-btu`          | `Btu_th` | `energy`      | `energy` | `energy.joule` | `x × 23722880951/22500000`                   | exact     | —                      | `"Btu_th"`              |
| `energy.thermochemical-calorie`      | `calₜₕ`  | `energy`      | `energy` | `energy.joule` | `x × 523/125`                                | exact     | `ucum:cal_th`          | `"cal_th"`, `"calₜₕ"`   |
| `energy.thermochemical-kilocalorie`  | `kcalₜₕ` | `energy`      | `energy` | `energy.joule` | `x × 4184`                                   | exact     | `ucum:kcal_th`         | `"kcal_th"`, `"kcalₜₕ"` |
| `energy.watt-hour`                   | `Wh`     | `energy`      | `energy` | `energy.joule` | `x × 3600`                                   | exact     | `ucum:W.h`             | `"Wh"`                  |
| `energy.yoctojoule`                  | `yJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000000000000000`            | exact     | `ucum:yJ`              | `"yJ"`                  |
| `energy.yottajoule`                  | `YJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000000000000000`              | exact     | `ucum:YJ`              | `"YJ"`                  |
| `energy.zeptojoule`                  | `zJ`     | `energy`      | `energy` | `energy.joule` | `x × 1/1000000000000000000000`               | exact     | `ucum:zJ`              | `"zJ"`                  |
| `energy.zettajoule`                  | `ZJ`     | `energy`      | `energy` | `energy.joule` | `x × 1000000000000000000000`                 | exact     | `ucum:ZJ`              | `"ZJ"`                  |

| Canonical unit                       | en-US                                                                                | en-GB                                                                                | fa-IR                    |
| ------------------------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ------------------------ |
| `energy.attojoule`                   | attojoule / attojoules                                                               | attojoule / attojoules                                                               | آتوژول                   |
| `energy.centijoule`                  | centijoule / centijoules                                                             | centijoule / centijoules                                                             | سانتی‌ژول                |
| `energy.decajoule`                   | decajoule / decajoules                                                               | decajoule / decajoules                                                               | دکاژول                   |
| `energy.decijoule`                   | decijoule / decijoules                                                               | decijoule / decijoules                                                               | دسی‌ژول                  |
| `energy.electronvolt`                | electronvolt / electronvolts                                                         | electronvolt / electronvolts                                                         | الکترون‌ولت              |
| `energy.erg`                         | erg / ergs                                                                           | erg / ergs                                                                           | ارگ                      |
| `energy.exajoule`                    | exajoule / exajoules                                                                 | exajoule / exajoules                                                                 | اگزاژول                  |
| `energy.femtojoule`                  | femtojoule / femtojoules                                                             | femtojoule / femtojoules                                                             | فمتوژول                  |
| `energy.foot-pound-force`            | foot-pound-force / foot-pounds-force                                                 | foot-pound-force / foot-pounds-force                                                 | فوت پوند نیرو            |
| `energy.gigaelectronvolt`            | gigaelectronvolt / gigaelectronvolts                                                 | gigaelectronvolt / gigaelectronvolts                                                 | گیگاالکترون‌ولت          |
| `energy.gigajoule`                   | gigajoule / gigajoules                                                               | gigajoule / gigajoules                                                               | گیگاژول                  |
| `energy.hectojoule`                  | hectojoule / hectojoules                                                             | hectojoule / hectojoules                                                             | هکتوژول                  |
| `energy.international-table-btu`     | International Table British thermal unit / International Table British thermal units | International Table British thermal unit / International Table British thermal units | بی‌تی‌یو جدول بین‌المللی |
| `energy.international-table-calorie` | International Table calorie / International Table calories                           | International Table calorie / International Table calories                           | کالری جدول بین‌المللی    |
| `energy.joule`                       | joule / joules                                                                       | joule / joules                                                                       | ژول                      |
| `energy.kiloelectronvolt`            | kiloelectronvolt / kiloelectronvolts                                                 | kiloelectronvolt / kiloelectronvolts                                                 | کیلوالکترون‌ولت          |
| `energy.kilojoule`                   | kilojoule / kilojoules                                                               | kilojoule / kilojoules                                                               | کیلوژول                  |
| `energy.kilowatt-hour`               | kilowatt-hour / kilowatt-hours                                                       | kilowatt-hour / kilowatt-hours                                                       | کیلووات‌ساعت             |
| `energy.megaelectronvolt`            | megaelectronvolt / megaelectronvolts                                                 | megaelectronvolt / megaelectronvolts                                                 | مگاالکترون‌ولت           |
| `energy.megajoule`                   | megajoule / megajoules                                                               | megajoule / megajoules                                                               | مگاژول                   |
| `energy.megawatt-hour`               | megawatt-hour / megawatt-hours                                                       | megawatt-hour / megawatt-hours                                                       | مگاوات‌ساعت              |
| `energy.microjoule`                  | microjoule / microjoules                                                             | microjoule / microjoules                                                             | میکروژول                 |
| `energy.millijoule`                  | millijoule / millijoules                                                             | millijoule / millijoules                                                             | میلی‌ژول                 |
| `energy.nanojoule`                   | nanojoule / nanojoules                                                               | nanojoule / nanojoules                                                               | نانوژول                  |
| `energy.petajoule`                   | petajoule / petajoules                                                               | petajoule / petajoules                                                               | پتاژول                   |
| `energy.picojoule`                   | picojoule / picojoules                                                               | picojoule / picojoules                                                               | پیکوژول                  |
| `energy.quectojoule`                 | quectojoule / quectojoules                                                           | quectojoule / quectojoules                                                           | کوئکتوژول                |
| `energy.quettajoule`                 | quettajoule / quettajoules                                                           | quettajoule / quettajoules                                                           | کوئتاژول                 |
| `energy.ronnajoule`                  | ronnajoule / ronnajoules                                                             | ronnajoule / ronnajoules                                                             | روناژول                  |
| `energy.rontojoule`                  | rontojoule / rontojoules                                                             | rontojoule / rontojoules                                                             | رونتوژول                 |
| `energy.teraelectronvolt`            | teraelectronvolt / teraelectronvolts                                                 | teraelectronvolt / teraelectronvolts                                                 | تراالکترون‌ولت           |
| `energy.terajoule`                   | terajoule / terajoules                                                               | terajoule / terajoules                                                               | تراژول                   |
| `energy.thermochemical-btu`          | thermochemical British thermal unit / thermochemical British thermal units           | thermochemical British thermal unit / thermochemical British thermal units           | بی‌تی‌یو ترموشیمیایی     |
| `energy.thermochemical-calorie`      | thermochemical calorie / thermochemical calories                                     | thermochemical calorie / thermochemical calories                                     | کالری ترموشیمیایی        |
| `energy.thermochemical-kilocalorie`  | thermochemical kilocalorie / thermochemical kilocalories                             | thermochemical kilocalorie / thermochemical kilocalories                             | کیلوکالری ترموشیمیایی    |
| `energy.watt-hour`                   | watt-hour / watt-hours                                                               | watt-hour / watt-hours                                                               | وات‌ساعت                 |
| `energy.yoctojoule`                  | yoctojoule / yoctojoules                                                             | yoctojoule / yoctojoules                                                             | یوکتوژول                 |
| `energy.yottajoule`                  | yottajoule / yottajoules                                                             | yottajoule / yottajoules                                                             | یوتاژول                  |
| `energy.zeptojoule`                  | zeptojoule / zeptojoules                                                             | zeptojoule / zeptojoules                                                             | زپتوژول                  |
| `energy.zettajoule`                  | zettajoule / zettajoules                                                             | zettajoule / zettajoules                                                             | زتاژول                   |

## `force`

| Canonical unit         | Symbol | Quantity kind | Group   | Reference unit | Reference calculation                   | Exactness | Standard codes  | Aliases |
| ---------------------- | ------ | ------------- | ------- | -------------- | --------------------------------------- | --------- | --------------- | ------- |
| `force.attonewton`     | `aN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000000000`             | exact     | `ucum:aN`       | `"aN"`  |
| `force.centinewton`    | `cN`   | `force`       | `force` | `force.newton` | `x × 1/100`                             | exact     | `ucum:cN`       | `"cN"`  |
| `force.decanewton`     | `daN`  | `force`       | `force` | `force.newton` | `x × 10`                                | exact     | `ucum:daN`      | `"daN"` |
| `force.decinewton`     | `dN`   | `force`       | `force` | `force.newton` | `x × 1/10`                              | exact     | `ucum:dN`       | `"dN"`  |
| `force.dyne`           | `dyn`  | `force`       | `force` | `force.newton` | `x × 1/100000`                          | exact     | `ucum:dyn`      | `"dyn"` |
| `force.exanewton`      | `EN`   | `force`       | `force` | `force.newton` | `x × 1000000000000000000`               | exact     | `ucum:EN`       | `"EN"`  |
| `force.femtonewton`    | `fN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000000`                | exact     | `ucum:fN`       | `"fN"`  |
| `force.giganewton`     | `GN`   | `force`       | `force` | `force.newton` | `x × 1000000000`                        | exact     | `ucum:GN`       | `"GN"`  |
| `force.hectonewton`    | `hN`   | `force`       | `force` | `force.newton` | `x × 100`                               | exact     | `ucum:hN`       | `"hN"`  |
| `force.kilogram-force` | `kgf`  | `force`       | `force` | `force.newton` | `x × 196133/20000`                      | exact     | `ucum:kgf`      | `"kgf"` |
| `force.kilonewton`     | `kN`   | `force`       | `force` | `force.newton` | `x × 1000`                              | exact     | `ucum:kN`       | `"kN"`  |
| `force.kip`            | `kip`  | `force`       | `force` | `force.newton` | `x × 8896443230521/2000000000`          | exact     | —               | `"kip"` |
| `force.meganewton`     | `MN`   | `force`       | `force` | `force.newton` | `x × 1000000`                           | exact     | `ucum:MN`       | `"MN"`  |
| `force.micronewton`    | `μN`   | `force`       | `force` | `force.newton` | `x × 1/1000000`                         | exact     | `ucum:uN`       | `"μN"`  |
| `force.millinewton`    | `mN`   | `force`       | `force` | `force.newton` | `x × 1/1000`                            | exact     | `ucum:mN`       | `"mN"`  |
| `force.nanonewton`     | `nN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000`                      | exact     | `ucum:nN`       | `"nN"`  |
| `force.newton`         | `N`    | `force`       | `force` | `force.newton` | `x × 1`                                 | exact     | `ucum:N`        | `"N"`   |
| `force.ounce-force`    | `ozf`  | `force`       | `force` | `force.newton` | `x × 8896443230521/32000000000000`      | exact     | —               | `"ozf"` |
| `force.petanewton`     | `PN`   | `force`       | `force` | `force.newton` | `x × 1000000000000000`                  | exact     | `ucum:PN`       | `"PN"`  |
| `force.piconewton`     | `pN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000`                   | exact     | `ucum:pN`       | `"pN"`  |
| `force.pound-force`    | `lbf`  | `force`       | `force` | `force.newton` | `x × 8896443230521/2000000000000`       | exact     | `ucum:[lbf_av]` | `"lbf"` |
| `force.quectonewton`   | `qN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000000000000000000000` | exact     | —               | `"qN"`  |
| `force.quettanewton`   | `QN`   | `force`       | `force` | `force.newton` | `x × 1000000000000000000000000000000`   | exact     | —               | `"QN"`  |
| `force.ronnanewton`    | `RN`   | `force`       | `force` | `force.newton` | `x × 1000000000000000000000000000`      | exact     | —               | `"RN"`  |
| `force.rontonewton`    | `rN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000000000000000000`    | exact     | —               | `"rN"`  |
| `force.teranewton`     | `TN`   | `force`       | `force` | `force.newton` | `x × 1000000000000`                     | exact     | `ucum:TN`       | `"TN"`  |
| `force.yoctonewton`    | `yN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000000000000000`       | exact     | `ucum:yN`       | `"yN"`  |
| `force.yottanewton`    | `YN`   | `force`       | `force` | `force.newton` | `x × 1000000000000000000000000`         | exact     | `ucum:YN`       | `"YN"`  |
| `force.zeptonewton`    | `zN`   | `force`       | `force` | `force.newton` | `x × 1/1000000000000000000000`          | exact     | `ucum:zN`       | `"zN"`  |
| `force.zettanewton`    | `ZN`   | `force`       | `force` | `force.newton` | `x × 1000000000000000000000`            | exact     | `ucum:ZN`       | `"ZN"`  |

| Canonical unit         | en-US                            | en-GB                            | fa-IR        |
| ---------------------- | -------------------------------- | -------------------------------- | ------------ |
| `force.attonewton`     | attonewton / attonewtons         | attonewton / attonewtons         | آتونیوتن     |
| `force.centinewton`    | centinewton / centinewtons       | centinewton / centinewtons       | سانتی‌نیوتن  |
| `force.decanewton`     | decanewton / decanewtons         | decanewton / decanewtons         | دکانیوتن     |
| `force.decinewton`     | decinewton / decinewtons         | decinewton / decinewtons         | دسی‌نیوتن    |
| `force.dyne`           | dyne / dynes                     | dyne / dynes                     | دین          |
| `force.exanewton`      | exanewton / exanewtons           | exanewton / exanewtons           | اگزانیوتن    |
| `force.femtonewton`    | femtonewton / femtonewtons       | femtonewton / femtonewtons       | فمتونیوتن    |
| `force.giganewton`     | giganewton / giganewtons         | giganewton / giganewtons         | گیگانیوتن    |
| `force.hectonewton`    | hectonewton / hectonewtons       | hectonewton / hectonewtons       | هکتونیوتن    |
| `force.kilogram-force` | kilogram-force / kilograms-force | kilogram-force / kilograms-force | کیلوگرم نیرو |
| `force.kilonewton`     | kilonewton / kilonewtons         | kilonewton / kilonewtons         | کیلونیوتن    |
| `force.kip`            | kip / kips                       | kip / kips                       | کیپ          |
| `force.meganewton`     | meganewton / meganewtons         | meganewton / meganewtons         | مگانیوتن     |
| `force.micronewton`    | micronewton / micronewtons       | micronewton / micronewtons       | میکرونیوتن   |
| `force.millinewton`    | millinewton / millinewtons       | millinewton / millinewtons       | میلی‌نیوتن   |
| `force.nanonewton`     | nanonewton / nanonewtons         | nanonewton / nanonewtons         | نانونیوتن    |
| `force.newton`         | newton / newtons                 | newton / newtons                 | نیوتن        |
| `force.ounce-force`    | ounce-force / ounces-force       | ounce-force / ounces-force       | اونس نیرو    |
| `force.petanewton`     | petanewton / petanewtons         | petanewton / petanewtons         | پتانیوتن     |
| `force.piconewton`     | piconewton / piconewtons         | piconewton / piconewtons         | پیکونیوتن    |
| `force.pound-force`    | pound-force / pounds-force       | pound-force / pounds-force       | پوند نیرو    |
| `force.quectonewton`   | quectonewton / quectonewtons     | quectonewton / quectonewtons     | کوئکتونیوتن  |
| `force.quettanewton`   | quettanewton / quettanewtons     | quettanewton / quettanewtons     | کوئتانیوتن   |
| `force.ronnanewton`    | ronnanewton / ronnanewtons       | ronnanewton / ronnanewtons       | رونانیوتن    |
| `force.rontonewton`    | rontonewton / rontonewtons       | rontonewton / rontonewtons       | رونتونیوتن   |
| `force.teranewton`     | teranewton / teranewtons         | teranewton / teranewtons         | ترانیوتن     |
| `force.yoctonewton`    | yoctonewton / yoctonewtons       | yoctonewton / yoctonewtons       | یوکتونیوتن   |
| `force.yottanewton`    | yottanewton / yottanewtons       | yottanewton / yottanewtons       | یوتانیوتن    |
| `force.zeptonewton`    | zeptonewton / zeptonewtons       | zeptonewton / zeptonewtons       | زپتونیوتن    |
| `force.zettanewton`    | zettanewton / zettanewtons       | zettanewton / zettanewtons       | زتانیوتن     |

## `frequency`

| Canonical unit               | Symbol       | Quantity kind | Group       | Reference unit    | Reference calculation                   | Exactness | Standard codes | Aliases        |
| ---------------------------- | ------------ | ------------- | ----------- | ----------------- | --------------------------------------- | --------- | -------------- | -------------- |
| `frequency.attohertz`        | `aHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000000000`             | exact     | `ucum:aHz`     | `"aHz"`        |
| `frequency.centihertz`       | `cHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/100`                             | exact     | `ucum:cHz`     | `"cHz"`        |
| `frequency.cycle-per-minute` | `cycles/min` | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/60`                              | exact     | —              | `"cycles/min"` |
| `frequency.decahertz`        | `daHz`       | `frequency`   | `frequency` | `frequency.hertz` | `x × 10`                                | exact     | `ucum:daHz`    | `"daHz"`       |
| `frequency.decihertz`        | `dHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/10`                              | exact     | `ucum:dHz`     | `"dHz"`        |
| `frequency.exahertz`         | `EHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000000000`               | exact     | `ucum:EHz`     | `"EHz"`        |
| `frequency.femtohertz`       | `fHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000000`                | exact     | `ucum:fHz`     | `"fHz"`        |
| `frequency.gigahertz`        | `GHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000`                        | exact     | `ucum:GHz`     | `"GHz"`        |
| `frequency.hectohertz`       | `hHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 100`                               | exact     | `ucum:hHz`     | `"hHz"`        |
| `frequency.hertz`            | `Hz`         | `frequency`   | `frequency` | `frequency.hertz` | `x × 1`                                 | exact     | `ucum:Hz`      | `"Hz"`         |
| `frequency.kilohertz`        | `kHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000`                              | exact     | `ucum:kHz`     | `"kHz"`        |
| `frequency.megahertz`        | `MHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000`                           | exact     | `ucum:MHz`     | `"MHz"`        |
| `frequency.microhertz`       | `μHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000`                         | exact     | `ucum:uHz`     | `"μHz"`        |
| `frequency.millihertz`       | `mHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000`                            | exact     | `ucum:mHz`     | `"mHz"`        |
| `frequency.nanohertz`        | `nHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000`                      | exact     | `ucum:nHz`     | `"nHz"`        |
| `frequency.petahertz`        | `PHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000000`                  | exact     | `ucum:PHz`     | `"PHz"`        |
| `frequency.picohertz`        | `pHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000`                   | exact     | `ucum:pHz`     | `"pHz"`        |
| `frequency.quectohertz`      | `qHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000000000000000000000` | exact     | —              | `"qHz"`        |
| `frequency.quettahertz`      | `QHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000000000000000000000`   | exact     | —              | `"QHz"`        |
| `frequency.ronnahertz`       | `RHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000000000000000000`      | exact     | —              | `"RHz"`        |
| `frequency.rontohertz`       | `rHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000000000000000000`    | exact     | —              | `"rHz"`        |
| `frequency.terahertz`        | `THz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000`                     | exact     | `ucum:THz`     | `"THz"`        |
| `frequency.yoctohertz`       | `yHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000000000000000`       | exact     | `ucum:yHz`     | `"yHz"`        |
| `frequency.yottahertz`       | `YHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000000000000000`         | exact     | `ucum:YHz`     | `"YHz"`        |
| `frequency.zeptohertz`       | `zHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1/1000000000000000000000`          | exact     | `ucum:zHz`     | `"zHz"`        |
| `frequency.zettahertz`       | `ZHz`        | `frequency`   | `frequency` | `frequency.hertz` | `x × 1000000000000000000000`            | exact     | `ucum:ZHz`     | `"ZHz"`        |

| Canonical unit               | en-US                                | en-GB                                | fa-IR         |
| ---------------------------- | ------------------------------------ | ------------------------------------ | ------------- |
| `frequency.attohertz`        | attohertz                            | attohertz                            | آتوهرتز       |
| `frequency.centihertz`       | centihertz                           | centihertz                           | سانتی‌هرتز    |
| `frequency.cycle-per-minute` | cycle per minute / cycles per minute | cycle per minute / cycles per minute | چرخه بر دقیقه |
| `frequency.decahertz`        | decahertz                            | decahertz                            | دکاهرتز       |
| `frequency.decihertz`        | decihertz                            | decihertz                            | دسی‌هرتز      |
| `frequency.exahertz`         | exahertz                             | exahertz                             | اگزاهرتز      |
| `frequency.femtohertz`       | femtohertz                           | femtohertz                           | فمتوهرتز      |
| `frequency.gigahertz`        | gigahertz                            | gigahertz                            | گیگاهرتز      |
| `frequency.hectohertz`       | hectohertz                           | hectohertz                           | هکتوهرتز      |
| `frequency.hertz`            | hertz                                | hertz                                | هرتز          |
| `frequency.kilohertz`        | kilohertz                            | kilohertz                            | کیلوهرتز      |
| `frequency.megahertz`        | megahertz                            | megahertz                            | مگاهرتز       |
| `frequency.microhertz`       | microhertz                           | microhertz                           | میکروهرتز     |
| `frequency.millihertz`       | millihertz                           | millihertz                           | میلی‌هرتز     |
| `frequency.nanohertz`        | nanohertz                            | nanohertz                            | نانوهرتز      |
| `frequency.petahertz`        | petahertz                            | petahertz                            | پتاهرتز       |
| `frequency.picohertz`        | picohertz                            | picohertz                            | پیکوهرتز      |
| `frequency.quectohertz`      | quectohertz                          | quectohertz                          | کوئکتوهرتز    |
| `frequency.quettahertz`      | quettahertz                          | quettahertz                          | کوئتاهرتز     |
| `frequency.ronnahertz`       | ronnahertz                           | ronnahertz                           | روناهرتز      |
| `frequency.rontohertz`       | rontohertz                           | rontohertz                           | رونتوهرتز     |
| `frequency.terahertz`        | terahertz                            | terahertz                            | تراهرتز       |
| `frequency.yoctohertz`       | yoctohertz                           | yoctohertz                           | یوکتوهرتز     |
| `frequency.yottahertz`       | yottahertz                           | yottahertz                           | یوتاهرتز      |
| `frequency.zeptohertz`       | zeptohertz                           | zeptohertz                           | زپتوهرتز      |
| `frequency.zettahertz`       | zettahertz                           | zettahertz                           | زتاهرتز       |

## `fuel`

| Canonical unit                              | Symbol      | Quantity kind      | Group              | Reference unit                              | Reference calculation | Exactness | Standard codes         | Aliases                   |
| ------------------------------------------- | ----------- | ------------------ | ------------------ | ------------------------------------------- | --------------------- | --------- | ---------------------- | ------------------------- |
| `fuel-consumption.liter-per-100-kilometers` | `L/100 km`  | `fuel-consumption` | `fuel-consumption` | `fuel-consumption.liter-per-100-kilometers` | `x × 1`               | exact     | —                      | `"L/100 km"`, `"L/100km"` |
| `fuel-consumption.liter-per-kilometer`      | `L/km`      | `fuel-consumption` | `fuel-consumption` | `fuel-consumption.liter-per-100-kilometers` | `x × 100`             | exact     | `ucum:L/km`            | `"L/km"`                  |
| `fuel-efficiency.kilometer-per-liter`       | `km/L`      | `fuel-efficiency`  | `fuel-efficiency`  | `fuel-efficiency.kilometer-per-liter`       | `x × 1`               | exact     | `ucum:km/L`            | `"km/L"`                  |
| `fuel-efficiency.meter-per-liter`           | `m/L`       | `fuel-efficiency`  | `fuel-efficiency`  | `fuel-efficiency.kilometer-per-liter`       | `x × 1/1000`          | exact     | `ucum:m/L`             | `"m/L"`                   |
| `fuel-efficiency.mile-per-imperial-gallon`  | `mpg (Imp)` | `fuel-efficiency`  | `fuel-efficiency`  | `fuel-efficiency.kilometer-per-liter`       | `x × 804672/2273045`  | exact     | `ucum:[mi_i]/[gal_br]` | `"mpg (Imp)"`             |
| `fuel-efficiency.mile-per-us-liquid-gallon` | `mpg (US)`  | `fuel-efficiency`  | `fuel-efficiency`  | `fuel-efficiency.kilometer-per-liter`       | `x × 48000/112903`    | exact     | `ucum:[mi_i]/[gal_us]` | `"mpg (US)"`              |

| Canonical unit                              | en-US                                                  | en-GB                                                  | fa-IR                    |
| ------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------ | ------------------------ |
| `fuel-consumption.liter-per-100-kilometers` | liter per 100 kilometers / liters per 100 kilometers   | litre per 100 kilometres / litres per 100 kilometres   | لیتر در صد کیلومتر       |
| `fuel-consumption.liter-per-kilometer`      | liter per kilometer / liters per kilometer             | litre per kilometre / litres per kilometre             | لیتر بر کیلومتر          |
| `fuel-efficiency.kilometer-per-liter`       | kilometer per liter / kilometers per liter             | kilometre per litre / kilometres per litre             | کیلومتر بر لیتر          |
| `fuel-efficiency.meter-per-liter`           | meter per liter / meters per liter                     | metre per litre / metres per litre                     | متر بر لیتر              |
| `fuel-efficiency.mile-per-imperial-gallon`  | mile per imperial gallon / miles per imperial gallon   | mile per imperial gallon / miles per imperial gallon   | مایل بر گالن امپریال     |
| `fuel-efficiency.mile-per-us-liquid-gallon` | mile per US liquid gallon / miles per US liquid gallon | mile per US liquid gallon / miles per US liquid gallon | مایل بر گالن مایع آمریکا |

## `iranian-rial-toman`

Opt-in legacy profile with version `legacy-10-rial-v1`.

| Canonical unit   | Symbol  | Quantity kind | Group                | Reference unit  | Reference calculation | Exactness | Standard codes | Aliases |
| ---------------- | ------- | ------------- | -------------------- | --------------- | --------------------- | --------- | -------------- | ------- |
| `currency.rial`  | `ریال`  | `currency`    | `iranian-rial-toman` | `currency.rial` | `x × 1`               | exact     | —              | —       |
| `currency.toman` | `تومان` | `currency`    | `iranian-rial-toman` | `currency.rial` | `x × 10`              | exact     | —              | —       |

| Canonical unit   | en-US                          | en-GB                          | fa-IR |
| ---------------- | ------------------------------ | ------------------------------ | ----- |
| `currency.rial`  | Iranian rial / Iranian rials   | Iranian rial / Iranian rials   | ریال  |
| `currency.toman` | Iranian toman / Iranian tomans | Iranian toman / Iranian tomans | تومان |

## `length`

| Canonical unit             | Symbol | Quantity kind | Group    | Reference unit | Reference calculation | Exactness | Standard codes | Aliases                |
| -------------------------- | ------ | ------------- | -------- | -------------- | --------------------- | --------- | -------------- | ---------------------- |
| `length.astronomical-unit` | `au`   | `length`      | `length` | `length.meter` | `x × 149597870700`    | exact     | —              | `"au"`                 |
| `length.centimeter`        | `cm`   | `length`      | `length` | `length.meter` | `x × 1/100`           | exact     | `ucum:cm`      | `"cm"`                 |
| `length.decameter`         | `dam`  | `length`      | `length` | `length.meter` | `x × 10`              | exact     | `ucum:dam`     | `"dam"`                |
| `length.decimeter`         | `dm`   | `length`      | `length` | `length.meter` | `x × 1/10`            | exact     | `ucum:dm`      | `"dm"`                 |
| `length.fathom`            | `fth`  | `length`      | `length` | `length.meter` | `x × 1143/625`        | exact     | `ucum:[fth_i]` | `"fth"`                |
| `length.foot`              | `ft`   | `length`      | `length` | `length.meter` | `x × 381/1250`        | exact     | `ucum:[ft_i]`  | `"ft"`                 |
| `length.hectometer`        | `hm`   | `length`      | `length` | `length.meter` | `x × 100`             | exact     | `ucum:hm`      | `"hm"`                 |
| `length.inch`              | `in`   | `length`      | `length` | `length.meter` | `x × 127/5000`        | exact     | `ucum:[in_i]`  | `"in"`                 |
| `length.kilometer`         | `km`   | `length`      | `length` | `length.meter` | `x × 1000`            | exact     | `ucum:km`      | `"km"`                 |
| `length.meter`             | `m`    | `length`      | `length` | `length.meter` | `x × 1`               | exact     | `ucum:m`       | `"m"`                  |
| `length.micrometer`        | `μm`   | `length`      | `length` | `length.meter` | `x × 1/1000000`       | exact     | `ucum:um`      | `"um"`, `"µm"`, `"μm"` |
| `length.mile`              | `mi`   | `length`      | `length` | `length.meter` | `x × 201168/125`      | exact     | `ucum:[mi_i]`  | `"mi"`                 |
| `length.millimeter`        | `mm`   | `length`      | `length` | `length.meter` | `x × 1/1000`          | exact     | `ucum:mm`      | `"mm"`                 |
| `length.nanometer`         | `nm`   | `length`      | `length` | `length.meter` | `x × 1/1000000000`    | exact     | `ucum:nm`      | `"nm"`                 |
| `length.nautical-mile`     | `nmi`  | `length`      | `length` | `length.meter` | `x × 1852`            | exact     | `ucum:[nmi_i]` | `"nmi"`                |
| `length.yard`              | `yd`   | `length`      | `length` | `length.meter` | `x × 1143/1250`       | exact     | `ucum:[yd_i]`  | `"yd"`                 |

| Canonical unit             | en-US                                  | en-GB                                  | fa-IR       |
| -------------------------- | -------------------------------------- | -------------------------------------- | ----------- |
| `length.astronomical-unit` | astronomical unit / astronomical units | astronomical unit / astronomical units | واحد نجومی  |
| `length.centimeter`        | centimeter / centimeters               | centimetre / centimetres               | سانتی‌متر   |
| `length.decameter`         | decameter / decameters                 | decametre / decametres                 | دکامتر      |
| `length.decimeter`         | decimeter / decimeters                 | decimetre / decimetres                 | دسی‌متر     |
| `length.fathom`            | fathom / fathoms                       | fathom / fathoms                       | فاتوم       |
| `length.foot`              | foot / feet                            | foot / feet                            | فوت         |
| `length.hectometer`        | hectometer / hectometers               | hectometre / hectometres               | هکتومتر     |
| `length.inch`              | inch / inches                          | inch / inches                          | اینچ        |
| `length.kilometer`         | kilometer / kilometers                 | kilometre / kilometres                 | کیلومتر     |
| `length.meter`             | meter / meters                         | metre / metres                         | متر         |
| `length.micrometer`        | micrometer / micrometers               | micrometre / micrometres               | میکرومتر    |
| `length.mile`              | mile / miles                           | mile / miles                           | مایل        |
| `length.millimeter`        | millimeter / millimeters               | millimetre / millimetres               | میلی‌متر    |
| `length.nanometer`         | nanometer / nanometers                 | nanometre / nanometres                 | نانومتر     |
| `length.nautical-mile`     | nautical mile / nautical miles         | nautical mile / nautical miles         | مایل دریایی |
| `length.yard`              | yard / yards                           | yard / yards                           | یارد        |

## `mass`

| Canonical unit                     | Symbol      | Quantity kind | Group  | Reference unit  | Reference calculation      | Exactness | Standard codes    | Aliases                |
| ---------------------------------- | ----------- | ------------- | ------ | --------------- | -------------------------- | --------- | ----------------- | ---------------------- |
| `mass.avoirdupois-ounce`           | `oz`        | `mass`        | `mass` | `mass.kilogram` | `x × 45359237/1600000000`  | exact     | `ucum:[oz_av]`    | —                      |
| `mass.centigram`                   | `cg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/100000`             | exact     | `ucum:cg`         | `"cg"`                 |
| `mass.decagram`                    | `dag`       | `mass`        | `mass` | `mass.kilogram` | `x × 1/100`                | exact     | `ucum:dag`        | `"dag"`                |
| `mass.decigram`                    | `dg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/10000`              | exact     | `ucum:dg`         | `"dg"`                 |
| `mass.grain`                       | `gr`        | `mass`        | `mass` | `mass.kilogram` | `x × 6479891/100000000000` | exact     | `ucum:[gr]`       | `"gr"`                 |
| `mass.gram`                        | `g`         | `mass`        | `mass` | `mass.kilogram` | `x × 1/1000`               | exact     | `ucum:g`          | `"g"`                  |
| `mass.hectogram`                   | `hg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/10`                 | exact     | `ucum:hg`         | `"hg"`                 |
| `mass.imperial-long-hundredweight` | `cwt (Imp)` | `mass`        | `mass` | `mass.kilogram` | `x × 317514659/6250000`    | exact     | `ucum:[lcwt_av]`  | —                      |
| `mass.imperial-long-ton`           | `ton (Imp)` | `mass`        | `mass` | `mass.kilogram` | `x × 317514659/312500`     | exact     | `ucum:[lton_av]`  | —                      |
| `mass.kilogram`                    | `kg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1`                    | exact     | `ucum:kg`         | `"kg"`                 |
| `mass.megagram`                    | `Mg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1000`                 | exact     | `ucum:Mg`         | `"Mg"`                 |
| `mass.metric-carat`                | `ct`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/5000`               | exact     | `ucum:[car_m]`    | —                      |
| `mass.microgram`                   | `μg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/1000000000`         | exact     | `ucum:ug`         | `"ug"`, `"µg"`, `"μg"` |
| `mass.milligram`                   | `mg`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/1000000`            | exact     | `ucum:mg`         | `"mg"`                 |
| `mass.nanogram`                    | `ng`        | `mass`        | `mass` | `mass.kilogram` | `x × 1/1000000000000`      | exact     | `ucum:ng`         | `"ng"`                 |
| `mass.pound`                       | `lb`        | `mass`        | `mass` | `mass.kilogram` | `x × 45359237/100000000`   | exact     | `ucum:[lb_av]`    | `"lb"`                 |
| `mass.stone`                       | `st`        | `mass`        | `mass` | `mass.kilogram` | `x × 317514659/50000000`   | exact     | `ucum:[stone_av]` | `"st"`                 |
| `mass.tonne`                       | `t`         | `mass`        | `mass` | `mass.kilogram` | `x × 1000`                 | exact     | `ucum:t`          | `"t"`                  |
| `mass.troy-ounce`                  | `oz t`      | `mass`        | `mass` | `mass.kilogram` | `x × 19439673/625000000`   | exact     | `ucum:[oz_tr]`    | `"oz t"`               |
| `mass.troy-pound`                  | `lb t`      | `mass`        | `mass` | `mass.kilogram` | `x × 58319019/156250000`   | exact     | `ucum:[lb_tr]`    | `"lb t"`               |
| `mass.us-short-hundredweight`      | `cwt (US)`  | `mass`        | `mass` | `mass.kilogram` | `x × 45359237/1000000`     | exact     | `ucum:[scwt_av]`  | —                      |
| `mass.us-short-ton`                | `ton (US)`  | `mass`        | `mass` | `mass.kilogram` | `x × 45359237/50000`       | exact     | `ucum:[ston_av]`  | —                      |

| Canonical unit                     | en-US                                  | en-GB                                  | fa-IR              |
| ---------------------------------- | -------------------------------------- | -------------------------------------- | ------------------ |
| `mass.avoirdupois-ounce`           | avoirdupois ounce / avoirdupois ounces | avoirdupois ounce / avoirdupois ounces | اونس آوواردوپوآ    |
| `mass.centigram`                   | centigram / centigrams                 | centigram / centigrams                 | سانتی‌گرم          |
| `mass.decagram`                    | decagram / decagrams                   | decagram / decagrams                   | دکاگرم             |
| `mass.decigram`                    | decigram / decigrams                   | decigram / decigrams                   | دسی‌گرم            |
| `mass.grain`                       | grain / grains                         | grain / grains                         | گرین               |
| `mass.gram`                        | gram / grams                           | gram / grams                           | گرم                |
| `mass.hectogram`                   | hectogram / hectograms                 | hectogram / hectograms                 | هکتوگرم            |
| `mass.imperial-long-hundredweight` | imperial long hundredweight            | imperial long hundredweight            | صدوزن بلند امپریال |
| `mass.imperial-long-ton`           | imperial long ton / imperial long tons | imperial long ton / imperial long tons | تن بلند امپریال    |
| `mass.kilogram`                    | kilogram / kilograms                   | kilogram / kilograms                   | کیلوگرم            |
| `mass.megagram`                    | megagram / megagrams                   | megagram / megagrams                   | مگاگرم             |
| `mass.metric-carat`                | metric carat / metric carats           | metric carat / metric carats           | قیراط              |
| `mass.microgram`                   | microgram / micrograms                 | microgram / micrograms                 | میکروگرم           |
| `mass.milligram`                   | milligram / milligrams                 | milligram / milligrams                 | میلی‌گرم           |
| `mass.nanogram`                    | nanogram / nanograms                   | nanogram / nanograms                   | نانوگرم            |
| `mass.pound`                       | pound / pounds                         | pound / pounds                         | پوند               |
| `mass.stone`                       | stone / stones                         | stone                                  | استون              |
| `mass.tonne`                       | metric ton / metric tons               | tonne / tonnes                         | تن                 |
| `mass.troy-ounce`                  | troy ounce / troy ounces               | troy ounce / troy ounces               | اونس تروا          |
| `mass.troy-pound`                  | troy pound / troy pounds               | troy pound / troy pounds               | پوند تروا          |
| `mass.us-short-hundredweight`      | US short hundredweight                 | US short hundredweight                 | صدوزن کوتاه آمریکا |
| `mass.us-short-ton`                | US short ton / US short tons           | US short ton / US short tons           | تن کوتاه آمریکا    |

## `power`

| Canonical unit                | Symbol            | Quantity kind | Group   | Reference unit | Reference calculation                   | Exactness   | Standard codes | Aliases             |
| ----------------------------- | ----------------- | ------------- | ------- | -------------- | --------------------------------------- | ----------- | -------------- | ------------------- |
| `power.attowatt`              | `aW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000000000`             | exact       | `ucum:aW`      | `"aW"`              |
| `power.boiler-horsepower`     | `hp (boiler)`     | `power`       | `power` | `power.watt`   | `x × 19619/2`                           | approximate | —              | `"hp (boiler)"`     |
| `power.centiwatt`             | `cW`              | `power`       | `power` | `power.watt`   | `x × 1/100`                             | exact       | `ucum:cW`      | `"cW"`              |
| `power.decawatt`              | `daW`             | `power`       | `power` | `power.watt`   | `x × 10`                                | exact       | `ucum:daW`     | `"daW"`             |
| `power.deciwatt`              | `dW`              | `power`       | `power` | `power.watt`   | `x × 1/10`                              | exact       | `ucum:dW`      | `"dW"`              |
| `power.electrical-horsepower` | `hp (electric)`   | `power`       | `power` | `power.watt`   | `x × 746`                               | exact       | —              | `"hp (electric)"`   |
| `power.exawatt`               | `EW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000000000`               | exact       | `ucum:EW`      | `"EW"`              |
| `power.femtowatt`             | `fW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000000`                | exact       | `ucum:fW`      | `"fW"`              |
| `power.gigawatt`              | `GW`              | `power`       | `power` | `power.watt`   | `x × 1000000000`                        | exact       | `ucum:GW`      | `"GW"`              |
| `power.hectowatt`             | `hW`              | `power`       | `power` | `power.watt`   | `x × 100`                               | exact       | `ucum:hW`      | `"hW"`              |
| `power.kilowatt`              | `kW`              | `power`       | `power` | `power.watt`   | `x × 1000`                              | exact       | `ucum:kW`      | `"kW"`              |
| `power.mechanical-horsepower` | `hp (mechanical)` | `power`       | `power` | `power.watt`   | `x × 37284993579113511/50000000000000`  | exact       | `ucum:[HP]`    | `"hp (mechanical)"` |
| `power.megawatt`              | `MW`              | `power`       | `power` | `power.watt`   | `x × 1000000`                           | exact       | `ucum:MW`      | `"MW"`              |
| `power.metric-horsepower`     | `PS`              | `power`       | `power` | `power.watt`   | `x × 588399/800`                        | exact       | —              | `"PS"`              |
| `power.microwatt`             | `μW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000`                         | exact       | `ucum:uW`      | `"μW"`              |
| `power.milliwatt`             | `mW`              | `power`       | `power` | `power.watt`   | `x × 1/1000`                            | exact       | `ucum:mW`      | `"mW"`              |
| `power.nanowatt`              | `nW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000`                      | exact       | `ucum:nW`      | `"nW"`              |
| `power.petawatt`              | `PW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000000`                  | exact       | `ucum:PW`      | `"PW"`              |
| `power.picowatt`              | `pW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000`                   | exact       | `ucum:pW`      | `"pW"`              |
| `power.quectowatt`            | `qW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000000000000000000000` | exact       | —              | `"qW"`              |
| `power.quettawatt`            | `QW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000000000000000000000`   | exact       | —              | `"QW"`              |
| `power.ronnawatt`             | `RW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000000000000000000`      | exact       | —              | `"RW"`              |
| `power.rontowatt`             | `rW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000000000000000000`    | exact       | —              | `"rW"`              |
| `power.terawatt`              | `TW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000`                     | exact       | `ucum:TW`      | `"TW"`              |
| `power.watt`                  | `W`               | `power`       | `power` | `power.watt`   | `x × 1`                                 | exact       | `ucum:W`       | `"W"`               |
| `power.yoctowatt`             | `yW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000000000000000`       | exact       | `ucum:yW`      | `"yW"`              |
| `power.yottawatt`             | `YW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000000000000000`         | exact       | `ucum:YW`      | `"YW"`              |
| `power.zeptowatt`             | `zW`              | `power`       | `power` | `power.watt`   | `x × 1/1000000000000000000000`          | exact       | `ucum:zW`      | `"zW"`              |
| `power.zettawatt`             | `ZW`              | `power`       | `power` | `power.watt`   | `x × 1000000000000000000000`            | exact       | `ucum:ZW`      | `"ZW"`              |

| Canonical unit                | en-US                    | en-GB                    | fa-IR             |
| ----------------------------- | ------------------------ | ------------------------ | ----------------- |
| `power.attowatt`              | attowatt / attowatts     | attowatt / attowatts     | آتووات            |
| `power.boiler-horsepower`     | boiler horsepower        | boiler horsepower        | اسب بخار دیگ بخار |
| `power.centiwatt`             | centiwatt / centiwatts   | centiwatt / centiwatts   | سانتی‌وات         |
| `power.decawatt`              | decawatt / decawatts     | decawatt / decawatts     | دکاوات            |
| `power.deciwatt`              | deciwatt / deciwatts     | deciwatt / deciwatts     | دسی‌وات           |
| `power.electrical-horsepower` | electrical horsepower    | electrical horsepower    | اسب بخار الکتریکی |
| `power.exawatt`               | exawatt / exawatts       | exawatt / exawatts       | اگزاوات           |
| `power.femtowatt`             | femtowatt / femtowatts   | femtowatt / femtowatts   | فمتووات           |
| `power.gigawatt`              | gigawatt / gigawatts     | gigawatt / gigawatts     | گیگاوات           |
| `power.hectowatt`             | hectowatt / hectowatts   | hectowatt / hectowatts   | هکتووات           |
| `power.kilowatt`              | kilowatt / kilowatts     | kilowatt / kilowatts     | کیلووات           |
| `power.mechanical-horsepower` | mechanical horsepower    | mechanical horsepower    | اسب بخار مکانیکی  |
| `power.megawatt`              | megawatt / megawatts     | megawatt / megawatts     | مگاوات            |
| `power.metric-horsepower`     | metric horsepower        | metric horsepower        | اسب بخار متریک    |
| `power.microwatt`             | microwatt / microwatts   | microwatt / microwatts   | میکرووات          |
| `power.milliwatt`             | milliwatt / milliwatts   | milliwatt / milliwatts   | میلی‌وات          |
| `power.nanowatt`              | nanowatt / nanowatts     | nanowatt / nanowatts     | نانووات           |
| `power.petawatt`              | petawatt / petawatts     | petawatt / petawatts     | پتاوات            |
| `power.picowatt`              | picowatt / picowatts     | picowatt / picowatts     | پیکووات           |
| `power.quectowatt`            | quectowatt / quectowatts | quectowatt / quectowatts | کوئکتووات         |
| `power.quettawatt`            | quettawatt / quettawatts | quettawatt / quettawatts | کوئتاوات          |
| `power.ronnawatt`             | ronnawatt / ronnawatts   | ronnawatt / ronnawatts   | روناوات           |
| `power.rontowatt`             | rontowatt / rontowatts   | rontowatt / rontowatts   | رونتووات          |
| `power.terawatt`              | terawatt / terawatts     | terawatt / terawatts     | تراوات            |
| `power.watt`                  | watt / watts             | watt / watts             | وات               |
| `power.yoctowatt`             | yoctowatt / yoctowatts   | yoctowatt / yoctowatts   | یوکتووات          |
| `power.yottawatt`             | yottawatt / yottawatts   | yottawatt / yottawatts   | یوتاوات           |
| `power.zeptowatt`             | zeptowatt / zeptowatts   | zeptowatt / zeptowatts   | زپتووات           |
| `power.zettawatt`             | zettawatt / zettawatts   | zettawatt / zettawatts   | زتاوات            |

## `pressure`

| Canonical unit                         | Symbol  | Quantity kind | Group      | Reference unit    | Reference calculation                   | Exactness   | Standard codes    | Aliases              |
| -------------------------------------- | ------- | ------------- | ---------- | ----------------- | --------------------------------------- | ----------- | ----------------- | -------------------- |
| `pressure.attopascal`                  | `aPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000000000`             | exact       | `ucum:aPa`        | `"aPa"`              |
| `pressure.bar`                         | `bar`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 100000`                            | exact       | `ucum:bar`        | `"bar"`              |
| `pressure.centimeter-of-water`         | `cmH₂O` | `pressure`    | `pressure` | `pressure.pascal` | `x × 196133/2000`                       | exact       | `ucum:cm[H2O]`    | `"cmH2O"`, `"cmH₂O"` |
| `pressure.centipascal`                 | `cPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/100`                             | exact       | `ucum:cPa`        | `"cPa"`              |
| `pressure.decapascal`                  | `daPa`  | `pressure`    | `pressure` | `pressure.pascal` | `x × 10`                                | exact       | `ucum:daPa`       | `"daPa"`             |
| `pressure.decipascal`                  | `dPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/10`                              | exact       | `ucum:dPa`        | `"dPa"`              |
| `pressure.exapascal`                   | `EPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000000000`               | exact       | `ucum:EPa`        | `"EPa"`              |
| `pressure.femtopascal`                 | `fPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000000`                | exact       | `ucum:fPa`        | `"fPa"`              |
| `pressure.gigapascal`                  | `GPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000`                        | exact       | `ucum:GPa`        | `"GPa"`              |
| `pressure.hectopascal`                 | `hPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 100`                               | exact       | `ucum:hPa`        | `"hPa"`              |
| `pressure.inch-of-mercury`             | `inHg`  | `pressure`    | `pressure` | `pressure.pascal` | `x × 3386389/1000`                      | approximate | —                 | `"inHg"`             |
| `pressure.inch-of-water`               | `inH₂O` | `pressure`    | `pressure` | `pressure.pascal` | `x × 24908891/100000`                   | exact       | `ucum:[in_i'H2O]` | `"inH2O"`, `"inH₂O"` |
| `pressure.kilopascal`                  | `kPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000`                              | exact       | `ucum:kPa`        | `"kPa"`              |
| `pressure.megapascal`                  | `MPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000`                           | exact       | `ucum:MPa`        | `"MPa"`              |
| `pressure.micropascal`                 | `μPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000`                         | exact       | `ucum:uPa`        | `"μPa"`              |
| `pressure.millibar`                    | `mbar`  | `pressure`    | `pressure` | `pressure.pascal` | `x × 100`                               | exact       | `ucum:mbar`       | `"mbar"`             |
| `pressure.millimeter-of-mercury`       | `mmHg`  | `pressure`    | `pressure` | `pressure.pascal` | `x × 166653/1250`                       | approximate | —                 | `"mmHg"`             |
| `pressure.millimeter-of-water`         | `mmH₂O` | `pressure`    | `pressure` | `pressure.pascal` | `x × 196133/20000`                      | exact       | `ucum:mm[H2O]`    | `"mmH2O"`, `"mmH₂O"` |
| `pressure.millipascal`                 | `mPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000`                            | exact       | `ucum:mPa`        | `"mPa"`              |
| `pressure.nanopascal`                  | `nPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000`                      | exact       | `ucum:nPa`        | `"nPa"`              |
| `pressure.pascal`                      | `Pa`    | `pressure`    | `pressure` | `pressure.pascal` | `x × 1`                                 | exact       | `ucum:Pa`         | `"Pa"`               |
| `pressure.petapascal`                  | `PPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000000`                  | exact       | `ucum:PPa`        | `"PPa"`              |
| `pressure.picopascal`                  | `pPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000`                   | exact       | `ucum:pPa`        | `"pPa"`              |
| `pressure.pound-force-per-square-inch` | `psi`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 8896443230521/1290320000`          | exact       | `ucum:[psi]`      | `"psi"`              |
| `pressure.quectopascal`                | `qPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000000000000000000000` | exact       | —                 | `"qPa"`              |
| `pressure.quettapascal`                | `QPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000000000000000000000`   | exact       | —                 | `"QPa"`              |
| `pressure.ronnapascal`                 | `RPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000000000000000000`      | exact       | —                 | `"RPa"`              |
| `pressure.rontopascal`                 | `rPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000000000000000000`    | exact       | —                 | `"rPa"`              |
| `pressure.standard-atmosphere`         | `atm`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 101325`                            | exact       | `ucum:atm`        | `"atm"`              |
| `pressure.technical-atmosphere`        | `at`    | `pressure`    | `pressure` | `pressure.pascal` | `x × 196133/2`                          | exact       | `ucum:att`        | `"at"`               |
| `pressure.terapascal`                  | `TPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000`                     | exact       | `ucum:TPa`        | `"TPa"`              |
| `pressure.torr`                        | `Torr`  | `pressure`    | `pressure` | `pressure.pascal` | `x × 20265/152`                         | exact       | —                 | `"Torr"`             |
| `pressure.yoctopascal`                 | `yPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000000000000000`       | exact       | `ucum:yPa`        | `"yPa"`              |
| `pressure.yottapascal`                 | `YPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000000000000000`         | exact       | `ucum:YPa`        | `"YPa"`              |
| `pressure.zeptopascal`                 | `zPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1/1000000000000000000000`          | exact       | `ucum:zPa`        | `"zPa"`              |
| `pressure.zettapascal`                 | `ZPa`   | `pressure`    | `pressure` | `pressure.pascal` | `x × 1000000000000000000000`            | exact       | `ucum:ZPa`        | `"ZPa"`              |

| Canonical unit                         | en-US                                                      | en-GB                                                      | fa-IR                  |
| -------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- | ---------------------- |
| `pressure.attopascal`                  | attopascal / attopascals                                   | attopascal / attopascals                                   | آتوپاسکال              |
| `pressure.bar`                         | bar / bars                                                 | bar / bars                                                 | بار                    |
| `pressure.centimeter-of-water`         | centimeter of water / centimeters of water                 | centimetre of water / centimetres of water                 | سانتی‌متر ستون آب      |
| `pressure.centipascal`                 | centipascal / centipascals                                 | centipascal / centipascals                                 | سانتی‌پاسکال           |
| `pressure.decapascal`                  | decapascal / decapascals                                   | decapascal / decapascals                                   | دکاپاسکال              |
| `pressure.decipascal`                  | decipascal / decipascals                                   | decipascal / decipascals                                   | دسی‌پاسکال             |
| `pressure.exapascal`                   | exapascal / exapascals                                     | exapascal / exapascals                                     | اگزاپاسکال             |
| `pressure.femtopascal`                 | femtopascal / femtopascals                                 | femtopascal / femtopascals                                 | فمتوپاسکال             |
| `pressure.gigapascal`                  | gigapascal / gigapascals                                   | gigapascal / gigapascals                                   | گیگاپاسکال             |
| `pressure.hectopascal`                 | hectopascal / hectopascals                                 | hectopascal / hectopascals                                 | هکتوپاسکال             |
| `pressure.inch-of-mercury`             | inch of mercury / inches of mercury                        | inch of mercury / inches of mercury                        | اینچ جیوه              |
| `pressure.inch-of-water`               | inch of water / inches of water                            | inch of water / inches of water                            | اینچ ستون آب           |
| `pressure.kilopascal`                  | kilopascal / kilopascals                                   | kilopascal / kilopascals                                   | کیلوپاسکال             |
| `pressure.megapascal`                  | megapascal / megapascals                                   | megapascal / megapascals                                   | مگاپاسکال              |
| `pressure.micropascal`                 | micropascal / micropascals                                 | micropascal / micropascals                                 | میکروپاسکال            |
| `pressure.millibar`                    | millibar / millibars                                       | millibar / millibars                                       | میلی‌بار               |
| `pressure.millimeter-of-mercury`       | millimeter of mercury / millimeters of mercury             | millimetre of mercury / millimetres of mercury             | میلی‌متر جیوه          |
| `pressure.millimeter-of-water`         | millimeter of water / millimeters of water                 | millimetre of water / millimetres of water                 | میلی‌متر ستون آب       |
| `pressure.millipascal`                 | millipascal / millipascals                                 | millipascal / millipascals                                 | میلی‌پاسکال            |
| `pressure.nanopascal`                  | nanopascal / nanopascals                                   | nanopascal / nanopascals                                   | نانوپاسکال             |
| `pressure.pascal`                      | pascal / pascals                                           | pascal / pascals                                           | پاسکال                 |
| `pressure.petapascal`                  | petapascal / petapascals                                   | petapascal / petapascals                                   | پتاپاسکال              |
| `pressure.picopascal`                  | picopascal / picopascals                                   | picopascal / picopascals                                   | پیکوپاسکال             |
| `pressure.pound-force-per-square-inch` | pound-force per square inch / pounds-force per square inch | pound-force per square inch / pounds-force per square inch | پوند نیرو بر اینچ مربع |
| `pressure.quectopascal`                | quectopascal / quectopascals                               | quectopascal / quectopascals                               | کوئکتوپاسکال           |
| `pressure.quettapascal`                | quettapascal / quettapascals                               | quettapascal / quettapascals                               | کوئتاپاسکال            |
| `pressure.ronnapascal`                 | ronnapascal / ronnapascals                                 | ronnapascal / ronnapascals                                 | روناپاسکال             |
| `pressure.rontopascal`                 | rontopascal / rontopascals                                 | rontopascal / rontopascals                                 | رونتوپاسکال            |
| `pressure.standard-atmosphere`         | standard atmosphere / standard atmospheres                 | standard atmosphere / standard atmospheres                 | اتمسفر استاندارد       |
| `pressure.technical-atmosphere`        | technical atmosphere / technical atmospheres               | technical atmosphere / technical atmospheres               | اتمسفر فنی             |
| `pressure.terapascal`                  | terapascal / terapascals                                   | terapascal / terapascals                                   | تراپاسکال              |
| `pressure.torr`                        | torr                                                       | torr                                                       | تور                    |
| `pressure.yoctopascal`                 | yoctopascal / yoctopascals                                 | yoctopascal / yoctopascals                                 | یوکتوپاسکال            |
| `pressure.yottapascal`                 | yottapascal / yottapascals                                 | yottapascal / yottapascals                                 | یوتاپاسکال             |
| `pressure.zeptopascal`                 | zeptopascal / zeptopascals                                 | zeptopascal / zeptopascals                                 | زپتوپاسکال             |
| `pressure.zettapascal`                 | zettapascal / zettapascals                                 | zettapascal / zettapascals                                 | زتاپاسکال              |

## `speed`

| Canonical unit                | Symbol | Quantity kind | Group   | Reference unit           | Reference calculation | Exactness | Standard codes  | Aliases           |
| ----------------------------- | ------ | ------------- | ------- | ------------------------ | --------------------- | --------- | --------------- | ----------------- |
| `speed.centimeter-per-second` | `cm/s` | `speed`       | `speed` | `speed.meter-per-second` | `x × 1/100`           | exact     | `ucum:cm/s`     | `"cm/s"`          |
| `speed.foot-per-second`       | `ft/s` | `speed`       | `speed` | `speed.meter-per-second` | `x × 381/1250`        | exact     | `ucum:[ft_i]/s` | `"ft/s"`          |
| `speed.kilometer-per-hour`    | `km/h` | `speed`       | `speed` | `speed.meter-per-second` | `x × 5/18`            | exact     | `ucum:km/h`     | `"km/h"`          |
| `speed.kilometer-per-second`  | `km/s` | `speed`       | `speed` | `speed.meter-per-second` | `x × 1000`            | exact     | `ucum:km/s`     | `"km/s"`          |
| `speed.knot`                  | `kn`   | `speed`       | `speed` | `speed.meter-per-second` | `x × 463/900`         | exact     | `ucum:[kn_i]`   | `"kn"`            |
| `speed.meter-per-second`      | `m/s`  | `speed`       | `speed` | `speed.meter-per-second` | `x × 1`               | exact     | `ucum:m/s`      | `"m/s"`           |
| `speed.mile-per-hour`         | `mph`  | `speed`       | `speed` | `speed.meter-per-second` | `x × 1397/3125`       | exact     | `ucum:[mi_i]/h` | `"mi/h"`, `"mph"` |

| Canonical unit                | en-US                                          | en-GB                                          | fa-IR              |
| ----------------------------- | ---------------------------------------------- | ---------------------------------------------- | ------------------ |
| `speed.centimeter-per-second` | centimeter per second / centimeters per second | centimetre per second / centimetres per second | سانتی‌متر بر ثانیه |
| `speed.foot-per-second`       | foot per second / feet per second              | foot per second / feet per second              | فوت بر ثانیه       |
| `speed.kilometer-per-hour`    | kilometer per hour / kilometers per hour       | kilometre per hour / kilometres per hour       | کیلومتر بر ساعت    |
| `speed.kilometer-per-second`  | kilometer per second / kilometers per second   | kilometre per second / kilometres per second   | کیلومتر بر ثانیه   |
| `speed.knot`                  | knot / knots                                   | knot / knots                                   | گره                |
| `speed.meter-per-second`      | meter per second / meters per second           | metre per second / metres per second           | متر بر ثانیه       |
| `speed.mile-per-hour`         | mile per hour / miles per hour                 | mile per hour / miles per hour                 | مایل بر ساعت       |

## `temperature`

| Canonical unit                      | Symbol | Quantity kind            | Group                    | Reference unit                  | Reference calculation | Exactness | Standard codes | Aliases |
| ----------------------------------- | ------ | ------------------------ | ------------------------ | ------------------------------- | --------------------- | --------- | -------------- | ------- |
| `temperature-difference.celsius`    | `Δ°C`  | `temperature-difference` | `temperature-difference` | `temperature-difference.kelvin` | `x × 1`               | exact     | —              | `"Δ°C"` |
| `temperature-difference.fahrenheit` | `Δ°F`  | `temperature-difference` | `temperature-difference` | `temperature-difference.kelvin` | `x × 5/9`             | exact     | —              | `"Δ°F"` |
| `temperature-difference.kelvin`     | `ΔK`   | `temperature-difference` | `temperature-difference` | `temperature-difference.kelvin` | `x × 1`               | exact     | —              | `"ΔK"`  |
| `temperature-difference.rankine`    | `Δ°R`  | `temperature-difference` | `temperature-difference` | `temperature-difference.kelvin` | `x × 5/9`             | exact     | —              | `"Δ°R"` |
| `temperature.celsius`               | `°C`   | `absolute-temperature`   | `temperature`            | `temperature.kelvin`            | `x × 1 + 5463/20`     | exact     | `ucum:Cel`     | `"°C"`  |
| `temperature.fahrenheit`            | `°F`   | `absolute-temperature`   | `temperature`            | `temperature.kelvin`            | `x × 5/9 + 45967/180` | exact     | `ucum:[degF]`  | `"°F"`  |
| `temperature.kelvin`                | `K`    | `absolute-temperature`   | `temperature`            | `temperature.kelvin`            | `x × 1`               | exact     | `ucum:K`       | `"K"`   |
| `temperature.rankine`               | `°R`   | `absolute-temperature`   | `temperature`            | `temperature.kelvin`            | `x × 5/9`             | exact     | `ucum:[degR]`  | `"°R"`  |

| Canonical unit                      | en-US                                                                | en-GB                                                                | fa-IR                    |
| ----------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------ |
| `temperature-difference.celsius`    | Celsius degree of difference / Celsius degrees of difference         | Celsius degree of difference / Celsius degrees of difference         | درجهٔ سلسیوس اختلاف دما   |
| `temperature-difference.fahrenheit` | Fahrenheit degree of difference / Fahrenheit degrees of difference   | Fahrenheit degree of difference / Fahrenheit degrees of difference   | درجهٔ فارنهایت اختلاف دما |
| `temperature-difference.kelvin`     | kelvin of temperature difference / kelvins of temperature difference | kelvin of temperature difference / kelvins of temperature difference | کلوین اختلاف دما         |
| `temperature-difference.rankine`    | Rankine degree of difference / Rankine degrees of difference         | Rankine degree of difference / Rankine degrees of difference         | درجهٔ رانکین اختلاف دما   |
| `temperature.celsius`               | degree Celsius / degrees Celsius                                     | degree Celsius / degrees Celsius                                     | درجهٔ سلسیوس              |
| `temperature.fahrenheit`            | degree Fahrenheit / degrees Fahrenheit                               | degree Fahrenheit / degrees Fahrenheit                               | درجهٔ فارنهایت            |
| `temperature.kelvin`                | kelvin / kelvins                                                     | kelvin / kelvins                                                     | کلوین                    |
| `temperature.rankine`               | degree Rankine / degrees Rankine                                     | degree Rankine / degrees Rankine                                     | درجهٔ رانکین              |

## `volume`

| Canonical unit                | Symbol       | Quantity kind | Group    | Reference unit       | Reference calculation          | Exactness | Standard codes  | Aliases                |
| ----------------------------- | ------------ | ------------- | -------- | -------------------- | ------------------------------ | --------- | --------------- | ---------------------- |
| `volume.centiliter`           | `cL`         | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/100000`                 | exact     | `ucum:cL`       | `"cL"`                 |
| `volume.cubic-centimeter`     | `cm³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/1000000`                | exact     | `ucum:cm3`      | `"cm3"`, `"cm³"`       |
| `volume.cubic-decimeter`      | `dm³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/1000`                   | exact     | `ucum:dm3`      | `"dm3"`, `"dm³"`       |
| `volume.cubic-foot`           | `ft³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 55306341/1953125000`      | exact     | `ucum:[cft_i]`  | `"ft³"`                |
| `volume.cubic-inch`           | `in³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 2048383/125000000000`     | exact     | `ucum:[cin_i]`  | `"in³"`                |
| `volume.cubic-kilometer`      | `km³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 1000000000`               | exact     | `ucum:km3`      | `"km3"`, `"km³"`       |
| `volume.cubic-meter`          | `m³`         | `volume`      | `volume` | `volume.cubic-meter` | `x × 1`                        | exact     | `ucum:m3`       | `"m3"`, `"m³"`         |
| `volume.cubic-millimeter`     | `mm³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/1000000000`             | exact     | `ucum:mm3`      | `"mm3"`, `"mm³"`       |
| `volume.cubic-yard`           | `yd³`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 1493271207/1953125000`    | exact     | `ucum:[cyd_i]`  | `"yd³"`                |
| `volume.deciliter`            | `dL`         | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/10000`                  | exact     | `ucum:dL`       | `"dL"`                 |
| `volume.imperial-fluid-ounce` | `Imp fl oz`  | `volume`      | `volume` | `volume.cubic-meter` | `x × 454609/16000000000`       | exact     | `ucum:[foz_br]` | `"Imp fl oz"`          |
| `volume.imperial-gallon`      | `Imp gal`    | `volume`      | `volume` | `volume.cubic-meter` | `x × 454609/100000000`         | exact     | `ucum:[gal_br]` | `"Imp gal"`            |
| `volume.imperial-pint`        | `Imp pt`     | `volume`      | `volume` | `volume.cubic-meter` | `x × 454609/800000000`         | exact     | `ucum:[pt_br]`  | `"Imp pt"`             |
| `volume.imperial-quart`       | `Imp qt`     | `volume`      | `volume` | `volume.cubic-meter` | `x × 454609/400000000`         | exact     | `ucum:[qt_br]`  | `"Imp qt"`             |
| `volume.kiloliter`            | `kL`         | `volume`      | `volume` | `volume.cubic-meter` | `x × 1`                        | exact     | `ucum:kL`       | `"kL"`                 |
| `volume.liter`                | `L`          | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/1000`                   | exact     | `ucum:L`        | `"L"`, `"l"`           |
| `volume.metric-cup`           | `metric cup` | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/4000`                   | exact     | —               | `"metric cup"`         |
| `volume.microliter`           | `μL`         | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/1000000000`             | exact     | `ucum:uL`       | `"uL"`, `"µL"`, `"μL"` |
| `volume.milliliter`           | `mL`         | `volume`      | `volume` | `volume.cubic-meter` | `x × 1/1000000`                | exact     | `ucum:mL`       | `"mL"`                 |
| `volume.petroleum-barrel`     | `bbl`        | `volume`      | `volume` | `volume.cubic-meter` | `x × 9936705933/62500000000`   | exact     | —               | `"bbl"`                |
| `volume.us-customary-cup`     | `US cup`     | `volume`      | `volume` | `volume.cubic-meter` | `x × 473176473/2000000000000`  | exact     | `ucum:[cup_us]` | `"US cup"`             |
| `volume.us-fluid-ounce`       | `US fl oz`   | `volume`      | `volume` | `volume.cubic-meter` | `x × 473176473/16000000000000` | exact     | `ucum:[foz_us]` | `"US fl oz"`           |
| `volume.us-liquid-gallon`     | `US gal`     | `volume`      | `volume` | `volume.cubic-meter` | `x × 473176473/125000000000`   | exact     | `ucum:[gal_us]` | `"US gal"`             |
| `volume.us-liquid-pint`       | `US pt`      | `volume`      | `volume` | `volume.cubic-meter` | `x × 473176473/1000000000000`  | exact     | `ucum:[pt_us]`  | `"US pt"`              |
| `volume.us-liquid-quart`      | `US qt`      | `volume`      | `volume` | `volume.cubic-meter` | `x × 473176473/500000000000`   | exact     | `ucum:[qt_us]`  | `"US qt"`              |
| `volume.us-tablespoon`        | `US tbsp`    | `volume`      | `volume` | `volume.cubic-meter` | `x × 473176473/32000000000000` | exact     | `ucum:[tbs_us]` | `"US tbsp"`            |
| `volume.us-teaspoon`          | `US tsp`     | `volume`      | `volume` | `volume.cubic-meter` | `x × 157725491/32000000000000` | exact     | `ucum:[tsp_us]` | `"US tsp"`             |

| Canonical unit                | en-US                                        | en-GB                                        | fa-IR                |
| ----------------------------- | -------------------------------------------- | -------------------------------------------- | -------------------- |
| `volume.centiliter`           | centiliter / centiliters                     | centilitre / centilitres                     | سانتی‌لیتر           |
| `volume.cubic-centimeter`     | cubic centimeter / cubic centimeters         | cubic centimetre / cubic centimetres         | سانتی‌متر مکعب       |
| `volume.cubic-decimeter`      | cubic decimeter / cubic decimeters           | cubic decimetre / cubic decimetres           | دسی‌متر مکعب         |
| `volume.cubic-foot`           | cubic foot / cubic feet                      | cubic foot / cubic feet                      | فوت مکعب             |
| `volume.cubic-inch`           | cubic inch / cubic inches                    | cubic inch / cubic inches                    | اینچ مکعب            |
| `volume.cubic-kilometer`      | cubic kilometer / cubic kilometers           | cubic kilometre / cubic kilometres           | کیلومتر مکعب         |
| `volume.cubic-meter`          | cubic meter / cubic meters                   | cubic metre / cubic metres                   | متر مکعب             |
| `volume.cubic-millimeter`     | cubic millimeter / cubic millimeters         | cubic millimetre / cubic millimetres         | میلی‌متر مکعب        |
| `volume.cubic-yard`           | cubic yard / cubic yards                     | cubic yard / cubic yards                     | یارد مکعب            |
| `volume.deciliter`            | deciliter / deciliters                       | decilitre / decilitres                       | دسی‌لیتر             |
| `volume.imperial-fluid-ounce` | imperial fluid ounce / imperial fluid ounces | imperial fluid ounce / imperial fluid ounces | اونس سیال امپریال    |
| `volume.imperial-gallon`      | imperial gallon / imperial gallons           | imperial gallon / imperial gallons           | گالن امپریال         |
| `volume.imperial-pint`        | imperial pint / imperial pints               | imperial pint / imperial pints               | پینت امپریال         |
| `volume.imperial-quart`       | imperial quart / imperial quarts             | imperial quart / imperial quarts             | کوارت امپریال        |
| `volume.kiloliter`            | kiloliter / kiloliters                       | kilolitre / kilolitres                       | کیلولیتر             |
| `volume.liter`                | liter / liters                               | litre / litres                               | لیتر                 |
| `volume.metric-cup`           | metric cup / metric cups                     | metric cup / metric cups                     | پیمانهٔ متریک         |
| `volume.microliter`           | microliter / microliters                     | microlitre / microlitres                     | میکرولیتر            |
| `volume.milliliter`           | milliliter / milliliters                     | millilitre / millilitres                     | میلی‌لیتر            |
| `volume.petroleum-barrel`     | petroleum barrel / petroleum barrels         | petroleum barrel / petroleum barrels         | بشکهٔ نفت             |
| `volume.us-customary-cup`     | US customary cup / US customary cups         | US customary cup / US customary cups         | پیمانهٔ متعارف آمریکا |
| `volume.us-fluid-ounce`       | US fluid ounce / US fluid ounces             | US fluid ounce / US fluid ounces             | اونس سیال آمریکا     |
| `volume.us-liquid-gallon`     | US liquid gallon / US liquid gallons         | US liquid gallon / US liquid gallons         | گالن مایع آمریکا     |
| `volume.us-liquid-pint`       | US liquid pint / US liquid pints             | US liquid pint / US liquid pints             | پینت مایع آمریکا     |
| `volume.us-liquid-quart`      | US liquid quart / US liquid quarts           | US liquid quart / US liquid quarts           | کوارت مایع آمریکا    |
| `volume.us-tablespoon`        | US tablespoon / US tablespoons               | US tablespoon / US tablespoons               | قاشق غذاخوری آمریکا  |
| `volume.us-teaspoon`          | US teaspoon / US teaspoons                   | US teaspoon / US teaspoons                   | قاشق چای‌خوری آمریکا |

## Prefixed unit families

Registered units appear in the main tables. Other identities in these families have localized names and can be derived using the [prefix and compound APIs](standard-catalogs.md#prefixed-units-and-compound-names). The prefix name replaces `{prefix}`. Square and cubic metre factors use the second or third power of the linear prefix factor.

SI prefix names in ascending scale order are `quecto`, `ronto`, `yocto`, `zepto`, `atto`, `femto`, `pico`, `nano`, `micro`, `milli`, `centi`, `deci`, `deca`, `hecto`, `kilo`, `mega`, `giga`, `tera`, `peta`, `exa`, `zetta`, `yotta`, `ronna`, `quetta`. Binary prefix names are `kibi`, `mebi`, `gibi`, `tebi`, `pebi`, `exbi`, `zebi`, `yobi`, `robi`, `quebi`.

| Base unit                            | Prefix system | Canonical pattern                            | Localized | Registered |
| ------------------------------------ | ------------- | -------------------------------------------- | --------- | ---------- |
| `absorbed-dose.gray`                 | si            | `absorbed-dose.{prefix}gray`                 | 24        | 2          |
| `amount-of-substance.mole`           | si            | `amount-of-substance.{prefix}mole`           | 24        | 3          |
| `angle.radian`                       | si            | `angle.{prefix}radian`                       | 24        | 24         |
| `area.square-meter`                  | si            | `area.square-{prefix}meter`                  | 24        | 5          |
| `capacitance.farad`                  | si            | `capacitance.{prefix}farad`                  | 24        | 4          |
| `catalytic-activity.katal`           | si            | `catalytic-activity.{prefix}katal`           | 24        | 3          |
| `data-transfer-rate.bit-per-second`  | binary        | `data-transfer-rate.{prefix}bit-per-second`  | 10        | 10         |
| `data-transfer-rate.bit-per-second`  | si            | `data-transfer-rate.{prefix}bit-per-second`  | 24        | 24         |
| `data-transfer-rate.byte-per-second` | binary        | `data-transfer-rate.{prefix}byte-per-second` | 10        | 10         |
| `data-transfer-rate.byte-per-second` | si            | `data-transfer-rate.{prefix}byte-per-second` | 24        | 24         |
| `digital-storage.bit`                | binary        | `digital-storage.{prefix}bit`                | 10        | 10         |
| `digital-storage.bit`                | si            | `digital-storage.{prefix}bit`                | 24        | 24         |
| `digital-storage.byte`               | binary        | `digital-storage.{prefix}byte`               | 10        | 10         |
| `digital-storage.byte`               | si            | `digital-storage.{prefix}byte`               | 24        | 24         |
| `duration.second`                    | si            | `duration.{prefix}second`                    | 24        | 3          |
| `electric-charge.coulomb`            | si            | `electric-charge.{prefix}coulomb`            | 24        | 3          |
| `electric-current.ampere`            | si            | `electric-current.{prefix}ampere`            | 24        | 3          |
| `electrical-conductance.siemens`     | si            | `electrical-conductance.{prefix}siemens`     | 24        | 2          |
| `electrical-resistance.ohm`          | si            | `electrical-resistance.{prefix}ohm`          | 24        | 3          |
| `energy.electronvolt`                | si            | `energy.{prefix}electronvolt`                | 24        | 4          |
| `energy.joule`                       | si            | `energy.{prefix}joule`                       | 24        | 24         |
| `energy.watt-hour`                   | si            | `energy.{prefix}watt-hour`                   | 24        | 2          |
| `equivalent-dose.sievert`            | si            | `equivalent-dose.{prefix}sievert`            | 24        | 2          |
| `force.newton`                       | si            | `force.{prefix}newton`                       | 24        | 24         |
| `frequency.hertz`                    | si            | `frequency.{prefix}hertz`                    | 24        | 24         |
| `illuminance.lux`                    | si            | `illuminance.{prefix}lux`                    | 24        | 2          |
| `inductance.henry`                   | si            | `inductance.{prefix}henry`                   | 24        | 3          |
| `length.meter`                       | si            | `length.{prefix}meter`                       | 24        | 8          |
| `luminous-flux.lumen`                | si            | `luminous-flux.{prefix}lumen`                | 24        | 2          |
| `luminous-intensity.candela`         | si            | `luminous-intensity.{prefix}candela`         | 24        | 1          |
| `magnetic-flux-density.tesla`        | si            | `magnetic-flux-density.{prefix}tesla`        | 24        | 3          |
| `magnetic-flux.weber`                | si            | `magnetic-flux.{prefix}weber`                | 24        | 2          |
| `mass.gram`                          | si            | `mass.{prefix}gram`                          | 24        | 9          |
| `power.watt`                         | si            | `power.{prefix}watt`                         | 24        | 24         |
| `pressure.bar`                       | si            | `pressure.{prefix}bar`                       | 24        | 1          |
| `pressure.pascal`                    | si            | `pressure.{prefix}pascal`                    | 24        | 24         |
| `radioactive-activity.becquerel`     | si            | `radioactive-activity.{prefix}becquerel`     | 24        | 3          |
| `temperature-difference.kelvin`      | si            | `temperature-difference.{prefix}kelvin`      | 24        | 0          |
| `temperature.kelvin`                 | si            | `temperature.{prefix}kelvin`                 | 24        | 0          |
| `voltage.volt`                       | si            | `voltage.{prefix}volt`                       | 24        | 4          |
| `volume.cubic-meter`                 | si            | `volume.cubic-{prefix}meter`                 | 24        | 4          |
| `volume.liter`                       | si            | `volume.{prefix}liter`                       | 24        | 5          |

## Reference domains

Domain bounds are inclusive and apply before or after the relevant reference calculation.

| Group              | Reference unit                              | Minimum | Maximum |
| ------------------ | ------------------------------------------- | ------- | ------- |
| `fuel-consumption` | `fuel-consumption.liter-per-100-kilometers` | `0`     | —       |
| `fuel-efficiency`  | `fuel-efficiency.kilometer-per-liter`       | `0`     | —       |
| `temperature`      | `temperature.kelvin`                        | `0`     | —       |

## Conversion relationships

| Relationship          | Source group      | Target group       | Operation                                                        | Reverse | Exactness | Availability            |
| --------------------- | ----------------- | ------------------ | ---------------------------------------------------------------- | ------- | --------- | ----------------------- |
| `fuel-reciprocal`     | `fuel-efficiency` | `fuel-consumption` | `100 ÷ x`                                                        | yes     | exact     | Standard                |
| `mass-volume-density` | `mass`            | `volume`           | `x ÷ density` with density in `density.kilogram-per-cubic-meter` | yes     | exact     | Opt-in `density-bridge` |
