import { createHighlighter } from '@tanstack/highlight/core'
import { json } from '@tanstack/highlight/languages/json'
import { addFolding } from './fold.js'
import { fontFamily, listMonospaceFonts } from './fonts.js'
import { formatJson } from './format.js'
import { createHeader } from './header.js'
import { addFonts, createPanel, showValues } from './panel.js'
import { DEFAULTS, INDENTS, loadSettings } from './settings.js'

// Too many spans make the tab sluggish
const HIGHLIGHT_LIMIT = 1_000_000
// Enough to fill a tall screen
const FIRST_LINES = 500

const highlighter = createHighlighter({ languages: [json] })
const root = document.documentElement
const systemDark = matchMedia('(prefers-color-scheme: dark)')

// JSON tokens never span lines, so any run of lines highlights on its own
function highlightRows(lines, start) {
  const template = document.createElement('template')
  // highlightToHtml escapes the source
  template.innerHTML = highlighter.highlightToHtml(lines.join('\n'), {
    lang: 'json',
    lineNumbers: true,
  })
  const pre = template.content.firstElementChild
  const rows = [...pre.firstElementChild.children]
  rows.forEach((row, index) => {
    row.dataset.line = start + index + 1
  })
  return { pre, rows }
}

function render(formatted, collapsed) {
  const view = document.createElement('div')
  view.id = 'json-lens'
  if (formatted.length > HIGHLIGHT_LIMIT) {
    const pre = document.createElement('pre')
    pre.className = 'th-code'
    pre.textContent = formatted
    view.append(pre)
    return view
  }

  const lines = formatted.split('\n')
  const { pre, rows } = highlightRows(lines.slice(0, FIRST_LINES), 0)
  const code = pre.firstElementChild
  // Newlines between block rows would show as blank lines
  code.replaceChildren(...rows)
  view.append(pre)

  if (lines.length <= FIRST_LINES) addFolding(view, formatted, collapsed)
  else
    afterPaint(() => {
      // Replaced by an indent change in the meantime
      if (!view.isConnected) return
      const rest = highlightRows(lines.slice(FIRST_LINES), FIRST_LINES)
      const fragment = document.createDocumentFragment()
      for (const row of rest.rows) fragment.append(row)
      code.append(fragment)
      addFolding(view, formatted, collapsed)
    })
  return view
}

const afterPaint = (task) => requestAnimationFrame(() => setTimeout(task))

function applyAppearance(settings) {
  const dark =
    settings.mode === 'system' ? systemDark.matches : settings.mode === 'dark'
  root.dataset.jlScheme = dark ? 'dark' : 'light'
  root.dataset.jlTheme = dark ? settings.darkTheme : settings.lightTheme
  root.classList.toggle('json-lens-wrap', settings.wrap)
  root.classList.toggle('json-lens-numbers', settings.lineNumbers)
  root.style.setProperty('--jl-font', fontFamily(settings.font))
  root.style.setProperty('--jl-font-size', `${settings.fontSize}px`)
}

const domReady = () =>
  new Promise((resolve) => {
    if (document.readyState !== 'loading') resolve()
    else document.addEventListener('DOMContentLoaded', resolve, { once: true })
  })

async function init() {
  const settings = await loadSettings()
  // Colours the blank page before anything is shown
  applyAppearance(settings)
  await domReady()
  const raw = document.querySelector('body > pre')
  if (!raw) return

  // Chrome's Pretty-print rewrites the <pre>
  const source = raw.textContent

  const toggle = document.createElement('button')
  toggle.id = 'json-lens-toggle'
  toggle.textContent = 'Format'

  const gear = document.createElement('button')
  gear.id = 'json-lens-settings'
  gear.textContent = 'Settings'
  gear.setAttribute('aria-expanded', 'false')

  let view
  let formatted
  const collapsed = new Set()
  const reformat = () => {
    try {
      formatted = formatJson(source, INDENTS[settings.indent])
      toggle.disabled = false
    } catch (error) {
      formatted = undefined
      toggle.textContent =
        error instanceof SyntaxError ? 'Invalid JSON' : 'Too large to format'
      toggle.disabled = true
    }
  }

  const setFormatted = (active) => {
    if (formatted === undefined) return
    if (active && !view) {
      view = render(formatted, collapsed)
      document.body.append(view)
    }
    root.classList.toggle('json-lens-active', active)
    toggle.textContent = active ? 'Raw' : 'Format'
  }

  const refresh = (indentChanged) => {
    applyAppearance(settings)
    if (!indentChanged) return
    const active = root.classList.contains('json-lens-active')
    view?.remove()
    view = undefined
    reformat()
    if (formatted === undefined) {
      root.classList.remove('json-lens-active')
      return
    }
    showFormatted(formatted)
    setFormatted(active)
  }

  const panel = createPanel(
    settings,
    (key, value) => {
      settings[key] = value
      // Gone once the extension is reloaded
      if (chrome.runtime?.id) chrome.storage.sync.set({ [key]: value })
      refresh(key === 'indent')
    },
    () => {
      const indentChanged = settings.indent !== DEFAULTS.indent
      Object.assign(settings, DEFAULTS)
      if (chrome.runtime?.id) chrome.storage.sync.clear()
      refresh(indentChanged)
    },
  )

  const bar = document.createElement('div')
  bar.id = 'json-lens-bar'
  bar.append(toggle, gear, panel)

  let fontsListed = false
  const listFonts = async () => {
    // Gone once the extension is reloaded
    if (fontsListed || !chrome.runtime?.id) return
    fontsListed = true
    addFonts(panel, await listMonospaceFonts(), settings.font)
  }

  const setOpen = (open) => {
    if (open) listFonts()
    panel.hidden = !open
    gear.setAttribute('aria-expanded', String(open))
  }

  toggle.addEventListener('click', () =>
    setFormatted(!root.classList.contains('json-lens-active')),
  )
  gear.addEventListener('click', () => setOpen(panel.hidden))
  document.addEventListener('click', (event) => {
    if (!bar.contains(event.target)) setOpen(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false)
  })
  systemDark.addEventListener('change', () => applyAppearance(settings))

  // Keeps other open tabs in step
  chrome.storage.sync.onChanged.addListener(async () => {
    const next = await loadSettings()
    const indentChanged = next.indent !== settings.indent
    Object.assign(settings, next)
    showValues(panel, settings)
    refresh(indentChanged)
  })

  const { header, showFormatted } = createHeader(source, bar)

  applyAppearance(settings)
  root.classList.add('json-lens-page')
  document.body.append(header)
  reformat()
  if (formatted !== undefined) showFormatted(formatted)
  if (settings.autoFormat) setFormatted(true)
}

// Runs before the first paint, so the raw response never flashes
if (/[/+]json$/.test(document.contentType)) {
  root.classList.add('json-lens-pending')
  init().finally(() => root.classList.remove('json-lens-pending'))
}
