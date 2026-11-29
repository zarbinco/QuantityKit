/* global document, navigator */
import { QuantityKitNumericError } from '@zarbinco/quantity-kit'
import { createQuantityPlugin } from '@zarbinco/quantity-kit/alpine'
import { QuantityKitFormattingError } from '@zarbinco/quantity-kit/formatting'
import Alpine from 'alpinejs'
import {
  contextRule,
  defaultPreset,
  exampleCode,
  filterFamilies,
  formatter,
  inspect,
  kit,
  locales,
  makeRequest,
  preferences,
  presets,
  presetState,
  selectedUnit,
  unitGroup,
} from './config.mjs'

Alpine.plugin(createQuantityPlugin({ kit, formatter }))

Alpine.data('playground', () => ({
  preset: defaultPreset,
  presets,
  locales,
  preferences,
  state: presetState(defaultPreset),
  search: '',
  chainPick: '',
  inspection: { status: 'empty' },
  code: '',
  copyStatus: '',

  loadPreset(id) {
    this.preset = id
    this.state = presetState(id)
    this.search = ''
    this.chainPick = ''
  },

  setMode(mode) {
    this.state.mode = mode
    if (mode === 'mixed' && this.state.numberStyle === 'compact') {
      this.state.numberStyle = 'digits'
    }
  },

  addChainUnit() {
    if (!this.chainPick) return
    const chain = this.state.chain.trim()
    this.state.chain = chain
      ? `${chain.replace(/,\s*$/u, '')}, ${this.chainPick}`
      : this.chainPick
    this.chainPick = ''
  },

  refresh(api) {
    const request = makeRequest(this.state)
    this.code = exampleCode(request)
    this.copyStatus = ''
    try {
      this.inspection = inspect(api, request)
    } catch (error) {
      const precisionError =
        error instanceof QuantityKitNumericError &&
        (error.code === 'INVALID_PRECISION' ||
          error.code === 'NUMERIC_LIMIT_EXCEEDED')
      const chainError =
        error instanceof QuantityKitFormattingError &&
        error.code === 'FORMATTING_LIMIT_EXCEEDED'
      if (!precisionError && !chainError) throw error

      this.inspection = {
        status: 'invalid-settings',
        code: error.code,
        message: error.message,
        field: precisionError ? 'decimal-places' : 'unit-chain',
      }
    }
  },

  get quantity() {
    return this.state.operation === 'quantity'
  },
  get words() {
    return !this.quantity || ['words', 'both'].includes(this.state.numberStyle)
  },
  get digits() {
    return this.quantity && this.state.numberStyle !== 'words'
  },
  get compact() {
    return this.quantity && this.state.numberStyle === 'compact'
  },
  get context() {
    return contextRule(this.state)?.kind
  },
  get result() {
    return this.inspection.result
  },
  get direction() {
    return (
      this.result?.direction ?? (this.state.locale === 'fa-IR' ? 'rtl' : 'ltr')
    )
  },
  get families() {
    return filterFamilies(this.search)
  },
  get filteredCount() {
    return this.families.reduce((sum, family) => sum + family.units.length, 0)
  },
  get chainFamilies() {
    return filterFamilies('', unitGroup(this.state.sourceUnit))
  },
  get exactRows() {
    if (!this.result) return []
    const { conversion, displayed, original, value } = this.result
    return conversion
      ? [
          ['Original', conversion.original],
          ['Converted', conversion.value],
          ['Displayed', displayed],
        ]
      : [
          ['Original', original],
          ['Displayed', value],
        ]
  },
  get statusText() {
    return {
      valid: 'Valid input',
      empty: 'Enter a value',
      incomplete: 'Incomplete input',
      invalid: 'Invalid input or settings',
      'invalid-settings': 'Invalid settings',
    }[this.inspection.status]
  },
  get statusDescription() {
    if (this.inspection.message) return this.inspection.message
    return (
      {
        empty: 'The formatted result will appear here.',
        incomplete: 'Continue typing to complete the value.',
      }[this.inspection.status] ?? ''
    )
  },

  outsideFilter(id) {
    return this.search &&
      !this.families.some(({ units }) => units.some((unit) => unit.id === id))
      ? selectedUnit(id)
      : undefined
  },

  exact(value) {
    if (!value) return ''
    return value.denominator === '1'
      ? value.numerator
      : `${value.numerator}/${value.denominator}`
  },

  async copyExample() {
    try {
      await navigator.clipboard.writeText(this.code)
      this.copyStatus = 'Copied to clipboard.'
    } catch {
      const selection = document.getSelection()
      if (selection) {
        const range = document.createRange()
        range.selectNodeContents(this.$refs.example)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      this.copyStatus = 'Code selected. Use your keyboard to copy it.'
    }
  },
}))

Alpine.start()
