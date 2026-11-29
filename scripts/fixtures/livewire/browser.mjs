import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { URL } from 'node:url'
import { openChrome } from '../../browser/chrome.mjs'

const initialWords = 'هزار و دویست و پنجاه تومان'
const typedWords = 'یک میلیون و دویست و پنجاه هزار تومان'

export async function verifyLivewire(origin) {
  const page = await openChrome()
  const requests = []
  const errors = []
  page.on('Network.requestWillBeSent', ({ request, requestId }) => {
    const url = new URL(request.url)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      requests.push({
        method: request.method,
        path: url.pathname,
        local: url.origin === origin,
        ...(request.method === 'POST' ? { requestId } : {}),
      })
    }
  })
  page.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    errors.push(
      exceptionDetails.exception?.description ?? exceptionDetails.text,
    )
  })
  page.on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error' || type === 'warning') {
      errors.push(
        args.map(({ value, description }) => value ?? description).join(' '),
      )
    }
  })

  try {
    await page.command('Network.enable')
    // The first Laravel request can take longer while PHP loads a fresh fixture.
    await page.command('Page.navigate', { url: origin }, 90_000)
    await waitText(page, 'primary-words', initialWords, 45_000)
    await waitText(page, 'secondary-words', 'پانصد تومان')
    assert.equal(await readValue(page, 'primary-amount'), '1250')
    assert.equal(await readValue(page, 'secondary-amount'), '500')
    assert.equal(
      await page.evaluate('window.quantityKitFixture.hostAlpine'),
      true,
    )
    assert.equal(await page.evaluate('window.quantityKitAlpineStarts'), 1)
    assert.deepEqual(
      requests.filter(({ path }) => path === '/app.js'),
      [{ method: 'GET', path: '/app.js', local: true }],
    )
    assert.ok(
      !requests.some(({ path }) =>
        /\/livewire(?:-[a-z\d]+)?\/livewire(?:\.min)?\.js$/u.test(path),
      ),
    )
    const runtime = await page.evaluate(`({
      php: document.body.dataset.php,
      laravel: document.body.dataset.laravel,
      livewire: document.body.dataset.livewire,
      alpine: window.quantityKitFixture.alpineVersion,
    })`)
    const browser = (await page.command('Browser.getVersion')).product

    requests.length = 0
    for (const [input, words] of [
      ['', ''],
      ['-', ''],
      ['abc', ''],
      ['1250000', typedWords],
    ]) {
      await replaceText(page, 'primary-amount', input)
      await waitText(page, 'primary-words', words)
      assert.equal(await readValue(page, 'primary-amount'), input)
    }

    await select(page, 'primary-unit', 'IRR')
    await waitText(
      page,
      'primary-localized',
      'یک میلیون و دویست و پنجاه هزار ریال',
    )
    await select(page, 'primary-locale', 'en-US')
    await waitText(
      page,
      'primary-localized',
      'one million two hundred fifty thousand Iranian rials',
    )
    await waitText(page, 'primary-words', typedWords)

    const localizedInput = '۱٬۲۵۰'
    await replaceText(page, 'primary-nested', localizedInput)
    await waitText(page, 'primary-nested-words', initialWords)
    assert.equal(await readValue(page, 'primary-nested'), localizedInput)
    await replaceText(page, 'primary-row-a-input', '511')
    await waitText(page, 'primary-row-a-words', 'پانصد و یازده تومان')
    await waitText(page, 'primary-row-b-words', 'دویست تومان')
    await waitText(page, 'secondary-words', 'پانصد تومان')

    const exactInput = '9007199254740993'
    await replaceText(page, 'primary-amount', exactInput)
    await page.waitFor(
      `${element('primary-words')}?.textContent.includes('تومان') && ${element('primary-words')}?.textContent !== ${JSON.stringify(typedWords)}`,
    )
    const exactWords = await page.evaluate(
      `${element('primary-words')}.textContent`,
    )
    await delay(700)
    const requestsDuringTyping = requests.length
    assert.equal(requestsDuringTyping, 0, JSON.stringify(requests))

    await click(page, 'primary-submit')
    await waitText(page, 'primary-receipt', exactInput)
    assert.equal(await readValue(page, 'primary-amount'), exactInput)
    await waitText(page, 'primary-words', exactWords)
    const submittedUpdates = updates(requests)
    const submissionRequests = submittedUpdates.length
    assert.equal(submissionRequests, 1)
    const { postData } = await page.command('Network.getRequestPostData', {
      requestId: submittedUpdates[0].requestId,
    })
    assert.equal(JSON.parse(postData).components[0].updates.amount, exactInput)

    await page.evaluate(
      `window.quantityKitAmountNode = ${element('primary-amount')}`,
    )
    await click(page, 'primary-change')
    await waitText(page, 'primary-words', 'دو هزار و پانصد تومان')
    await waitText(page, 'primary-nested-words', 'هفتاد و پنج تومان')
    await waitText(page, 'primary-row-a-words', 'سیصد تومان')
    await waitText(page, 'primary-row-c-words', 'ششصد تومان')
    await waitText(page, 'primary-extra', 'هفتاد و پنج تومان')
    assert.equal(
      await page.evaluate(`${element('primary-row-b')} === null`),
      true,
    )
    assert.equal(
      await page.evaluate(
        `window.quantityKitAmountNode === ${element('primary-amount')}`,
      ),
      true,
    )

    await click(page, 'primary-reset')
    await waitText(page, 'primary-words', initialWords)
    await waitText(page, 'primary-row-b-words', 'دویست تومان')
    assert.equal(
      await page.evaluate(`${element('primary-extra')} === null`),
      true,
    )
    assert.equal(
      await page.evaluate(`${element('primary-row-c')} === null`),
      true,
    )
    assert.equal(await readValue(page, 'primary-amount'), '1250')
    assert.equal(await readValue(page, 'primary-unit'), 'TOMAN')
    assert.equal(await readValue(page, 'primary-locale'), 'fa-IR')
    assert.equal(updates(requests).length, 3)

    const beforeOffline = requests.length
    await emulateOffline(page, true)
    try {
      await page.waitFor('!navigator.onLine', { label: 'browser offline mode' })
      await replaceText(page, 'primary-amount', '1250000')
      await waitText(page, 'primary-words', typedWords)
      assert.equal(await readValue(page, 'primary-amount'), '1250000')
      await delay(700)
      assert.equal(requests.length, beforeOffline, JSON.stringify(requests))
    } finally {
      await emulateOffline(page, false)
    }

    await click(page, 'navigate-next')
    await page.waitFor(`document.body.dataset.page === 'other'`, {
      label: 'wire:navigate response',
    })
    await waitText(page, 'primary-words', initialWords)
    await waitText(page, 'secondary-words', 'پانصد تومان')
    assert.ok(
      requests.some(
        ({ method, path }) => method === 'GET' && path === '/other',
      ),
    )
    await replaceText(page, 'primary-amount', '1250000')
    await waitText(page, 'primary-words', typedWords)
    assert.equal(await page.evaluate('window.quantityKitAlpineStarts'), 1)
    assert.equal(updates(requests).length, 3)
    assert.deepEqual(errors, [], 'Unexpected browser errors or warnings')

    return {
      ...runtime,
      browser,
      hostAlpineStarts: 1,
      requestsDuringTyping,
      submissionRequests,
      submittedExactString: exactInput,
      updateRequestsIncludingActions: updates(requests).length,
      nestedInputsAndRows: true,
      serverMorphAndReset: true,
      offlineFormatting: true,
      wireNavigate: true,
    }
  } catch (error) {
    const pageText = await page
      .evaluate('document.body.innerText.slice(0, 1600)')
      .catch(() => '')
    throw new Error(
      `${error.message}\nBrowser messages: ${JSON.stringify(errors)}\nRequests: ${JSON.stringify(requests)}\n${pageText}`,
      { cause: error },
    )
  } finally {
    await page.close()
  }
}

function updates(requests) {
  return requests.filter(
    ({ method, path, local }) =>
      local &&
      method === 'POST' &&
      /^\/livewire(?:-[a-z\d]+)?\/update$/u.test(path),
  )
}

function element(id) {
  return `document.getElementById(${JSON.stringify(id)})`
}

function readValue(page, id) {
  return page.evaluate(`${element(id)}.value`)
}

function waitText(page, id, expected, timeout) {
  return page.waitFor(
    `${element(id)}?.textContent.trim() === ${JSON.stringify(expected)}`,
    { label: `${id} to show ${JSON.stringify(expected)}`, timeout },
  )
}

async function replaceText(page, id, text) {
  await page.evaluate(
    `(() => { const input = ${element(id)}; input.focus(); input.select() })()`,
  )
  if (text !== '') {
    await page.command('Input.insertText', { text })
    return
  }
  const backspace = {
    key: 'Backspace',
    code: 'Backspace',
    windowsVirtualKeyCode: 8,
  }
  await page.command('Input.dispatchKeyEvent', {
    type: 'keyDown',
    ...backspace,
  })
  await page.command('Input.dispatchKeyEvent', { type: 'keyUp', ...backspace })
}

function select(page, id, value) {
  return page.evaluate(`(() => {
    const select = ${element(id)}
    select.value = ${JSON.stringify(value)}
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })()`)
}

function click(page, id) {
  return page.evaluate(`${element(id)}.click()`)
}

function emulateOffline(page, offline) {
  return page.command('Network.emulateNetworkConditions', {
    offline,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  })
}
