import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { openChrome } from './browser/chrome.mjs'
import {
  bundleBrowserFixture,
  observePage,
  serveFixture,
} from './browser/fixture.mjs'

const benchmark = process.argv[2] === '--benchmark'
if (process.argv.length > (benchmark ? 3 : 2))
  throw new Error('Usage: node scripts/check-alpine-browser.mjs [--benchmark]')

const fixture = (name) =>
  fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url))
const [main, csp, html] = await Promise.all([
  bundleBrowserFixture(fixture('alpine-browser.mjs')),
  bundleBrowserFixture(fixture('alpine-csp-browser.mjs')),
  readFile(fixture('alpine-browser.html'), 'utf8'),
])
const server = await serveFixture({
  '/': ['text/html; charset=utf-8', html],
  '/main.js': ['text/javascript; charset=utf-8', main],
})
let page
try {
  page = await openChrome()
  const observed = observePage(page)
  await page.command('Network.enable')
  await page.command('Page.navigate', { url: server.url })
  const output = (expected) => text(page, '#output', expected)
  const status = (expected) => text(page, '#status', expected)
  const change = (operation) =>
    page.evaluate(`((s) => { ${operation} })(window.quantityFixture.state)`)

  await output('ده گرم')
  await text(page, '#aliases', '2 kilograms / 2 grams')
  await text(page, '#spelling', 'یک میلیون و دویست و پنجاه هزار')
  await text(page, '#secondary', '20 litres')
  await text(page, '#exact', '1.5 grams')
  await text(page, '#package', '72 pieces')
  const alpineVersion = await page.evaluate(
    'window.quantityFixture.alpineVersion',
  )
  const userAgent = await page.evaluate('navigator.userAgent')
  observed.requests.length = 0

  await replaceInput(page, '#value', '1500')
  await output('هزار و پانصد گرم')
  await replaceInput(page, '#value', '0')
  await output('صفر گرم')
  await status('valid')
  await replaceInput(page, '#value', '')
  await output('')
  await status('empty')
  await replaceInput(page, '#value', '12.')
  await status('incomplete')
  await output('')
  await replaceInput(page, '#value', 'abc')
  await status('invalid')
  await output('')
  await replaceInput(page, '#value', '٩٠٠٧١٩٩٢٥٤٧٤٠٩٩٣')
  await status('valid')
  await change("s.settings.numberStyle = 'digits'; s.settings.locale = 'en-US'")
  await output('9,007,199,254,740,993 grams')

  await change("s.settings.locale = 'fa-IR'; s.settings.inputLocale = 'fa-IR'")
  await paste(page, server.url, '#value', '۱٬۲۵۰٫۷۵')
  await output('۱٬۲۵۰٫۷۵ گرم')
  assert.equal(
    await page.evaluate("document.querySelector('#value').value"),
    '۱٬۲۵۰٫۷۵',
  )
  await change("s.settings.numberingSystem = 'arab'")
  await output('١٬٢٥٠٫٧٥ گرم')
  await change(
    "delete s.settings.numberingSystem; delete s.settings.inputLocale; s.amount = '1500'; s.settings.locale = 'en-US'; s.settings.mode = 'target'; s.settings.to = 'kg'",
  )
  await output('1.5 kilograms')
  await change("s.settings.to = 'g'")
  await output('1,500 grams')
  await change(
    "s.settings.to = 'kg'; s.settings.numberStyle = 'words'; s.settings.decimalStyle = 'natural'",
  )
  await output('one and a half kilograms')
  await change("s.settings.decimalStyle = 'digits'")
  await output('one point five kilograms')
  await change(
    "s.settings.decimalPlaces = 0; s.settings.roundingMode = 'half-up'",
  )
  await output('two kilograms')
  await change("s.settings.roundingMode = 'floor'")
  await output('one kilogram')
  await change(
    "s.settings = { mode: 'mixed', units: ['kg', 'g'], numberStyle: 'words', locale: 'fa-IR' }",
  )
  await output('یک کیلوگرم و پانصد گرم')
  await change("s.settings.units[0] = 't'")
  await output('هزار و پانصد گرم')
  await change(
    "s.settings.units[0] = 'kg'; s.amount = '1999.6'; s.settings.decimalPlaces = 0; s.settings.roundingMode = 'half-up'",
  )
  await output('دو کیلوگرم')
  await change(
    "s.settings = { numberStyle: 'digits', locale: 'en-GB' }; s.amount = '2'; s.unit = 'L'",
  )
  await output('2 litres')
  await change("s.unit = 'mL'")
  await output('2 millilitres')

  await change("s.exact.numerator = '5'")
  await text(page, '#exact', '2.5 grams')
  await change("s.code.code = 'kg'")
  await text(page, '#exact', '2.5 kilograms')
  await change(
    "s.exact = { numerator: '11', denominator: '4' }; s.code = { scheme: 'ucum', code: 'g' }",
  )
  await text(page, '#exact', '2.75 grams')
  await change("s.packaging.context.parameters[0].value = '12'")
  await text(page, '#package', '36 pieces')
  await change(
    "s.packaging.context.parameters = [{ name: 'pieces-per-package', value: '6', exactness: 'exact' }]",
  )
  await text(page, '#package', '18 pieces')

  await replaceInput(page, '#second', '1')
  await text(page, '#secondary', '1 litre')
  await output('2 millilitres')
  await replaceInput(page, '[data-row="a"] input', '2')
  await text(page, '[data-row="a"] output', 'two kilograms')
  await text(page, '[data-row="b"] output', 'پنج گرم')
  await change(
    "s.rows.push({ id: 'c', amount: '3', unit: 'm', locale: 'en-GB' })",
  )
  await text(page, '[data-row="c"] output', 'three metres')
  await change('s.rows.splice(0, 1); s.show = false')
  await page.waitFor("!document.querySelector('#conditional')")
  await change('s.show = true')
  await text(page, '[data-row="c"] output', 'three metres')
  assert.equal(
    await page.evaluate("Boolean(document.querySelector('[data-row=a]'))"),
    false,
  )

  await page.command('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  })
  await change(
    "s.unit = 'TOMAN'; s.settings = { numberStyle: 'words', locale: 'fa-IR' }",
  )
  await replaceInput(page, '#value', '1250000')
  await output('یک میلیون و دویست و پنجاه هزار تومان')
  await page.evaluate(
    'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))',
  )
  assert.deepEqual(
    observed.requests.filter(({ url }) => /^https?:/u.test(url)),
    [],
  )
  assert.deepEqual(observed.errors, [])
  await page.command('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  })

  if (benchmark) {
    const measurements = await page.evaluate(
      'window.quantityFixture.benchmark()',
    )
    const logicalCpus = await page.evaluate('navigator.hardwareConcurrency')
    process.stdout.write(
      `${JSON.stringify({ alpineVersion, userAgent, logicalCpus, measurements }, null, 2)}\n`,
    )
  }
  await checkCsp(page, csp, observed)
  process.stdout.write(
    `Alpine ${alpineVersion} and CSP ${await page.evaluate('window.quantityCspVersion')} passed in ${userAgent}. No HTTP requests after initialization during standalone formatting.\n`,
  )
} finally {
  try {
    await page?.close()
  } finally {
    await server.close()
  }
}

async function text(page, selector, expected) {
  await page.waitFor(
    `document.querySelector(${JSON.stringify(selector)})?.textContent === ${JSON.stringify(expected)}`,
    { label: `${selector} text ${JSON.stringify(expected)}` },
  )
}

async function replaceInput(page, selector, value) {
  await page.evaluate(
    `(() => { const input = document.querySelector(${JSON.stringify(selector)}); input.focus(); input.select() })()`,
  )
  if (value !== '') await page.command('Input.insertText', { text: value })
  else {
    await page.command('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      key: 'Backspace',
      code: 'Backspace',
      windowsVirtualKeyCode: 8,
    })
    await page.command('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'Backspace',
      code: 'Backspace',
      windowsVirtualKeyCode: 8,
    })
  }
}

async function paste(page, origin, selector, value) {
  await page.command('Browser.grantPermissions', {
    origin,
    permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
  })
  await page.evaluate(`navigator.clipboard.writeText(${JSON.stringify(value)})`)
  await page.evaluate(
    `(() => { const input = document.querySelector(${JSON.stringify(selector)}); input.focus(); input.select() })()`,
  )
  const key = {
    key: 'v',
    code: 'KeyV',
    windowsVirtualKeyCode: 86,
    modifiers: process.platform === 'darwin' ? 4 : 2,
  }
  await page.command('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...key })
  await page.command('Input.dispatchKeyEvent', { type: 'keyUp', ...key })
}

async function checkCsp(page, code, observed) {
  const csp = await serveFixture(
    {
      '/': [
        'text/html; charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><title>QuantityKit CSP</title><script type="module" src="/main.js"></script><body x-data="amountInWords"><label for="csp-value">Amount</label><input id="csp-value" x-model="amount"><output id="csp-output" x-text="words"></output></body></html>`,
      ],
      '/main.js': ['text/javascript; charset=utf-8', code],
    },
    {
      'Content-Security-Policy':
        "default-src 'none'; script-src 'self'; object-src 'none'; connect-src 'none'; base-uri 'none'",
    },
  )
  try {
    await page.command('Page.navigate', { url: csp.url })
    await text(page, '#csp-output', 'ده')
    await replaceInput(page, '#csp-value', '25')
    await text(page, '#csp-output', 'بیست و پنج')
    await page.evaluate(
      'new Promise(resolve => requestAnimationFrame(resolve))',
    )
    assert.deepEqual(observed.errors, [])
  } finally {
    await csp.close()
  }
}
