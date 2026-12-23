import { createHighlighter } from '@tanstack/highlight/core'
import { json } from '@tanstack/highlight/languages/json'
import { addFolding } from './fold.js'
import { formatJson } from './format.js'
import { createHeader } from './header.js'
import { createPanel } from './panel.js'
import { DEFAULTS, FONTS, INDENTS, loadSettings } from './settings.js'

// Too many spans make the tab sluggish
const HIGHLIGHT_LIMIT = 1_000_000

const highlighter = createHighlighter({ languages: [json] })
const root = document.documentElement
const systemDark = matchMedia('(prefers-color-scheme: dark)')

function render(formatted) {
  const view = document.createElement('div')
  if (formatted.length > HIGHLIGHT_LIMIT) {
    const pre = document.createElement('pre')
    pre.className = 'th-code'
    pre.textContent = formatted
    view.append(pre)
  } else {
    // highlightToHtml escapes the source
    view.innerHTML = highlighter.highlightToHtml(formatted, {
      lang: 'json',
      lineNumbers: true,
    })
    addFolding(view, formatted)
  }
  view.id = 'json-lens'
  return view
}

function applyAppearance(settings) {
  const dark =
    settings.mode === 'system' ? systemDark.matches : settings.mode === 'dark'
  root.dataset.jlScheme = dark ? 'dark' : 'light'
  root.dataset.jlTheme = dark ? settings.darkTheme : settings.lightTheme
  root.classList.toggle('json-lens-wrap', settings.wrap)
  root.classList.toggle('json-lens-numbers', settings.lineNumbers)
  root.style.setProperty('--jl-font', FONTS[settings.font])
  root.style.setProperty('--jl-font-size', `${settings.fontSize}px`)
}

async function init() {
  if (!/[/+]json$/.test(document.contentType)) return
  const raw = document.querySelector('body > pre')
  if (!raw) return

  // Chrome's Pretty-print rewrites the <pre>
  const source = raw.textContent
  const settings = await loadSettings()

  const toggle = document.createElement('button')
  toggle.id = 'json-lens-toggle'
  toggle.textContent = 'Format'

  const gear = document.createElement('button')
  gear.id = 'json-lens-settings'
  gear.textContent = 'Settings'
  gear.setAttribute('aria-expanded', 'false')

  let view
  let formatted
  const reformat = () => {
    try {
      formatted = formatJson(source, INDENTS[settings.indent])
    } catch (error) {
      // Very deep nesting overflows the indented string
      toggle.textContent =
        error instanceof SyntaxError ? 'Invalid JSON' : 'Too large to format'
      toggle.disabled = true
    }
  }

  const setFormatted = (active) => {
    if (formatted === undefined) return
    if (active && !view) {
      view = render(formatted)
      document.body.append(view)
    }
    root.classList.toggle('json-lens-active', active)
    toggle.textContent = active ? 'Raw' : 'Format'
  }

  const refresh = (indentChanged) => {
    applyAppearance(settings)
    if (!indentChanged || formatted === undefined) return
    reformat()
    showFormatted(formatted)
    view?.remove()
    view = undefined
    if (root.classList.contains('json-lens-active')) setFormatted(true)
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

  const setOpen = (open) => {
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

  const { header, showFormatted } = createHeader(source, bar)

  applyAppearance(settings)
  root.classList.add('json-lens-page')
  document.body.append(header)
  reformat()
  if (formatted !== undefined) showFormatted(formatted)
  if (settings.autoFormat) setFormatted(true)
}

init()
