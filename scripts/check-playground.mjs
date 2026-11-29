import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { URL } from 'node:url'
import { parseArgs } from 'node:util'
import { openChrome } from './browser/chrome.mjs'
import { observePage, serveFixture } from './browser/fixture.mjs'

const { values } = parseArgs({ options: { screenshots: { type: 'string' } } })
const root = new URL('../.playground/', import.meta.url)
const [html, css, javascript] = await Promise.all(
  ['index.html', 'styles.css', 'app.js'].map((file) =>
    readFile(new URL(file, root)),
  ),
)
const server = await serveFixture({
  '/': ['text/html; charset=utf-8', html],
  '/styles.css': ['text/css; charset=utf-8', css],
  '/app.js': ['text/javascript; charset=utf-8', javascript],
})

let page
try {
  page = await openChrome({ width: 1440, height: 1000 })
  const observed = observePage(page)
  await page.command('Network.enable')
  await page.command('Page.navigate', { url: server.url })
  const field = (id, value) =>
    page.evaluate(`(() => {
    const control = document.getElementById(${JSON.stringify(id)})
    if (!control) throw new Error('Missing control ' + ${JSON.stringify(id)})
    control.value = ${JSON.stringify(value)}
    control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
  })()`)
  const waitText = (id, expected) =>
    page.waitFor(
      `document.getElementById(${JSON.stringify(id)})?.textContent.trim() === ${JSON.stringify(expected)}`,
      { label: `${id} text ${JSON.stringify(expected)}` },
    )
  const readValue = (id) =>
    page.evaluate(`document.getElementById(${JSON.stringify(id)}).value`)
  const apiExample = () =>
    page.evaluate("document.getElementById('api-example').textContent")
  const valid = () => waitText('input-status', 'Valid input')
  const preset = async (id, expected) => {
    await field('preset', id)
    if (expected) await waitText('display-text', expected)
    await valid()
    await page.waitFor(
      "document.getElementById('display-text')?.textContent.trim().length > 0",
    )
  }
  await waitText('display-text', '1.5 kilograms')
  await waitText('written-text', 'one point five kilograms')
  observed.requests.length = 0

  const available = await page.evaluate(
    "Array.from(document.querySelector('#preset').options, ({ value }) => value).filter(Boolean)",
  )
  assert.equal(available.length, 18)
  const examples = new Map([
    ['legacy-rial', 'هزار تومان'],
    ['mixed-rial', 'یک تومان و پنج ریال'],
    ['mass-target', '1.5 kilograms'],
    ['distance-auto', '1.25 kilometres'],
    ['temperature', '68 °F'],
    ['fraction', 'half a kilogram'],
    ['packaging', '72 pieces'],
    ['database', '2 kilograms'],
  ])
  for (const id of available) await preset(id, examples.get(id))
  await preset('packaging', '72 pieces')
  await field('package-size', '12')
  await waitText('display-text', '36 pieces')
  assert.match(
    await page.evaluate("document.getElementById('api-example').textContent"),
    /pieces-per-package/u,
  )
  await preset('exchange')
  await field('exchange-rate', '1.25')
  await waitText('display-text', '125 euros')
  await preset('density')
  await field('density', '1')
  await waitText('display-text', '2 liters')

  await preset('mass-target', '1.5 kilograms')
  await field('value', 'abc')
  await waitText('input-status', 'Invalid input or settings')
  await field('value', '12.')
  await waitText('input-status', 'Incomplete input')
  await field('value', '')
  await waitText('input-status', 'Enter a value')
  await field('value', '1500')
  await waitText('display-text', '1.5 kilograms')
  await field('output-locale', 'fa-IR')
  await waitText('display-text', '۱٫۵ کیلوگرم')
  await field('source-unit', 'mass.kilogram')
  await waitText('display-text', '۱٬۵۰۰ کیلوگرم')
  await field('target-unit', 'mass.gram')
  await waitText('display-text', '۱٬۵۰۰٬۰۰۰ گرم')
  assert.equal(
    await page.evaluate("document.getElementById('value').value"),
    '1500',
  )
  await field('unit-search', 'kilogram')
  await page.waitFor(
    'document.querySelector(\'#source-unit option[value="mass.kilogram"]\') !== null',
  )
  assert.equal(
    await page.evaluate(
      'Boolean(document.querySelector(\'#source-unit option[value="length.foot"]\'))',
    ),
    false,
  )
  await field('unit-search', '')

  const openStructuredResult = async () => {
    await page.waitFor(
      `document.querySelector('#result-json pre code')?.textContent.includes('"text":')`,
      { label: 'structured result is populated before changing settings' },
    )
    await page.evaluate("document.getElementById('result-json').open = true")
  }
  const invalidResult = async ({ status, code, message, input, setting }) => {
    const label =
      status === 'invalid-settings'
        ? 'Invalid settings'
        : 'Invalid input or settings'
    await waitText('input-status', label)
    await waitText('input-message', message)
    await waitText('inline-result-text', label)
    await page.waitFor(
      `document.getElementById('input-status').dataset.status === ${JSON.stringify(status)} &&
       document.querySelector('.blank-result code')?.textContent.trim() === ${JSON.stringify(code)} &&
       !document.querySelector('#display-text, #written-text, #inspection, [data-exact], #result-json')`,
      { label: `${code} replaces all previous result content` },
    )
    assert.equal(await readValue('value'), input)
    if (setting) {
      await page.waitFor(
        `(() => {
          const field = document.getElementById(${JSON.stringify(setting)})
          return field.getAttribute('aria-invalid') === 'true' &&
            field.getAttribute('aria-describedby')?.split(' ').includes('input-message')
        })()`,
        { label: `${setting} is linked to the validation message` },
      )
    }
  }

  const precisionModes = [
    {
      id: 'mass-target',
      input: '1500',
      exact: '1.5 kilograms',
      rounded: '2 kilograms',
      operation: 'formatter.formatQuantityDetailed',
    },
    {
      id: 'spell',
      input: '1234567.89',
      exact:
        'one million two hundred thirty-four thousand five hundred sixty-seven point eight nine',
      rounded:
        'one million two hundred thirty-four thousand five hundred sixty-eight',
      operation: 'kit.spellNumberDetailed',
    },
  ]
  for (const { id, input, exact, rounded, operation } of precisionModes) {
    await preset(id, exact)
    await page.evaluate(
      "document.getElementById('advanced-options').open = true",
    )
    for (const value of ['abc', '-1', '1.2', '1025']) {
      await openStructuredResult()
      await enterText(page, 'decimal-places', value)
      const exceedsLimit = value === '1025'
      await invalidResult({
        status: 'invalid-settings',
        code: exceedsLimit ? 'NUMERIC_LIMIT_EXCEEDED' : 'INVALID_PRECISION',
        message: exceedsLimit
          ? 'Decimal places must be at most 1024.'
          : 'Decimal places must be a non-negative safe integer.',
        input,
        setting: 'decimal-places',
      })
      assert.equal(await readValue('decimal-places'), value)
      const example = await apiExample()
      assert.ok(example.startsWith(`${operation}(`))
      assert.ok(
        example.includes(
          `"decimalPlaces": ${exceedsLimit ? value : JSON.stringify(value)}`,
        ),
      )

      await enterText(page, 'decimal-places', '')
      await waitText('display-text', exact)
      await valid()
      assert.equal(await readValue('decimal-places'), '')
      assert.equal(
        await page.evaluate(
          "document.getElementById('decimal-places').hasAttribute('aria-invalid')",
        ),
        false,
      )
      assert.doesNotMatch(await apiExample(), /"decimalPlaces"|"roundingMode"/u)
    }

    await enterText(page, 'decimal-places', '0')
    await invalidResult({
      status: 'invalid',
      code: 'ROUNDING_REQUIRED',
      message:
        'This value requires an explicit rounding mode at the requested precision.',
      input,
    })
    await field('rounding-mode', 'half-up')
    await waitText('display-text', rounded)
    await valid()
    assert.equal(await readValue('value'), input)
    const example = await apiExample()
    assert.match(example, /"decimalPlaces": 0/u)
    assert.match(example, /"roundingMode": "half-up"/u)
    await enterText(page, 'decimal-places', '')
    await waitText('display-text', exact)
    await valid()
    assert.doesNotMatch(await apiExample(), /"decimalPlaces"|"roundingMode"/u)
  }

  const chainInput = '1500.125'
  const mixedText = '1 kilogram, 500 grams, and 125 milligrams'
  const validChain = 'mass.kilogram, mass.gram, mass.milligram'
  await preset('mass-mixed', mixedText)
  await openStructuredResult()
  await enterText(page, 'unit-chain', Array(33).fill('mass.gram').join(', '))
  await invalidResult({
    status: 'invalid-settings',
    code: 'FORMATTING_LIMIT_EXCEEDED',
    message: 'Use at most 32 display units.',
    input: chainInput,
    setting: 'unit-chain',
  })
  assert.equal((await apiExample()).match(/"mass\.gram"/gu).length, 34)
  await enterText(page, 'unit-chain', validChain)
  await waitText('display-text', mixedText)
  await valid()
  await enterText(page, 'unit-chain', 'mass.gram, mass.kilogram')
  await invalidResult({
    status: 'invalid',
    code: 'INVALID_DISPLAY_CHAIN',
    message: 'Display units must have distinct scales in descending order.',
    input: chainInput,
  })
  await enterText(page, 'unit-chain', validChain)
  await waitText('display-text', mixedText)
  await valid()

  await preset('mass-mixed')
  await field('unit-chain', 'mass.kilogram, mass.gram')
  await field('value', '1999.6')
  await page.evaluate("document.getElementById('advanced-options').open = true")
  await field('decimal-places', '0')
  await field('rounding-mode', 'half-up')
  await waitText('display-text', '2 kilograms')
  await page.evaluate("document.getElementById('result-json').open = true")
  await page.waitFor(
    "document.getElementById('result-json').textContent.includes('changedByRounding')",
  )
  assert.equal(
    await page.evaluate(
      "document.querySelector('[data-exact=displayed]').textContent.trim()",
    ),
    '2000',
  )
  assert.match(
    await page.evaluate("document.getElementById('api-example').textContent"),
    /1999\.6/u,
  )
  await preset('compact')
  await waitText('display-text', '۱٫۲۳ میلیون تومان')

  // The clipboard interception keeps the test independent from the host clipboard.
  await page.evaluate(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
    writeText(text) { window.copiedExample = text; return Promise.resolve() }
  } })`)
  await page.evaluate("document.getElementById('copy-example').click()")
  await page.waitFor(
    "window.copiedExample === document.getElementById('api-example').textContent",
  )
  await page.evaluate("document.getElementById('value').focus()")
  await page.command('Input.dispatchKeyEvent', {
    type: 'rawKeyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
  })
  await page.command('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
  })
  await page.waitFor("document.activeElement.id === 'input-locale'", {
    label: 'keyboard focus reaches the next labeled input',
  })

  const sizes = [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'tablet', width: 820, height: 1100 },
    { name: 'mobile', width: 390, height: 844 },
  ]
  for (const { name, width, height } of sizes) {
    await page.command('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await preset(
      name === 'desktop'
        ? 'mass-target'
        : name === 'tablet'
          ? 'packaging'
          : 'mixed-rial',
    )
    await page.evaluate(
      "document.getElementById('advanced-options').open = false; document.getElementById('result-json') && (document.getElementById('result-json').open = false); window.scrollTo(0, 0)",
    )
    await afterPaint(page)
    assert.equal(
      await page.evaluate(
        'document.documentElement.scrollWidth <= innerWidth + 1',
      ),
      true,
      `${name} viewport must not overflow`,
    )
    assert.deepEqual(
      await page.evaluate(
        `Array.from(document.querySelectorAll('input, select, textarea')).filter(e => e.getClientRects().length && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).map(e => e.id)`,
      ),
      [],
      `${name} controls must have accessible names`,
    )
    if (name === 'mobile') {
      await waitText('display-text', 'یک تومان و پنج ریال')
      await waitText('inline-result-text', 'یک تومان و پنج ریال')
      assert.equal(
        await page.evaluate(
          "getComputedStyle(document.getElementById('display-text')).direction",
        ),
        'rtl',
      )
    }
    if (values.screenshots) {
      await page.evaluate('document.activeElement?.blur()')
      const output = resolve(values.screenshots)
      await mkdir(output, { recursive: true })
      const { data } = await page.command('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      })
      await writeFile(
        resolve(output, `quantitykit-${name}.png`),
        data,
        'base64',
      )
    }
  }
  await page.command('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  })
  await field('value', '25')
  await waitText('display-text', 'دو تومان و پنج ریال')
  await afterPaint(page)
  assert.deepEqual(
    observed.requests.filter(({ url }) => /^https?:/u.test(url)),
    [],
  )
  assert.deepEqual(observed.errors, [])
  process.stdout.write(
    `Playground passed all ${available.length} presets, invalid settings and recovery, interactive controls, clipboard copy, offline formatting, and ${sizes.length} viewport checks.\n`,
  )
} finally {
  try {
    await page?.close()
  } finally {
    await server.close()
  }
}

async function enterText(page, id, value) {
  await page.evaluate(`(() => {
    const input = document.getElementById(${JSON.stringify(id)})
    input.focus()
    input.select()
  })()`)
  if (value !== '') {
    await page.command('Input.insertText', { text: value })
    return
  }
  const backspace = {
    key: 'Backspace',
    code: 'Backspace',
    windowsVirtualKeyCode: 8,
  }
  await page.command('Input.dispatchKeyEvent', {
    type: 'rawKeyDown',
    ...backspace,
  })
  await page.command('Input.dispatchKeyEvent', { type: 'keyUp', ...backspace })
}

function afterPaint(page) {
  return page.evaluate(
    'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))',
  )
}
