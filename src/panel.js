import { FIELDS } from './settings.js'

function element(tag, className, ...children) {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}

function createSwitch({ key, label }, value, onChange) {
  const input = element('input', 'jl-switch')
  input.type = 'checkbox'
  input.role = 'switch'
  input.name = key
  input.checked = value
  input.addEventListener('change', () => onChange(key, input.checked))
  return element('label', 'jl-row', label, input)
}

function createSegmented({ key, label, options }, value, onChange) {
  const group = element('div', 'jl-segmented')
  group.role = 'radiogroup'
  group.ariaLabel = label

  for (const [option, text] of Object.entries(options)) {
    const input = element('input')
    input.type = 'radio'
    input.name = `jl-${key}`
    input.value = option
    input.checked = option === value
    input.addEventListener('change', () => onChange(key, option))
    group.append(element('label', '', input, element('span', '', text)))
  }
  return element('div', 'jl-row', label, group)
}

// The saved font may not be listed yet, or be installed on another computer
function choose(select, value) {
  if (![...select.options].some((option) => option.value === value))
    select.add(new Option(value, value))
  select.value = value
}

export function addFonts(panel, fonts, value) {
  const select = panel.querySelector('[name="font"]')
  select.length = 1
  for (const { fontId, displayName } of fonts)
    select.add(new Option(displayName, fontId))
  choose(select, value)
}

function createSelect({ key, label, options }, value, onChange) {
  const select = element('select')
  select.name = key
  for (const [option, text] of Object.entries(options))
    select.add(new Option(text, option))
  choose(select, value)
  select.addEventListener('change', () => onChange(key, select.value))
  return element('label', 'jl-row', label, element('span', 'jl-select', select))
}

// Replacing the clicked node would count as an outside click
export function showValues(panel, settings) {
  for (const { key, options, segmented } of FIELDS) {
    const value = settings[key]
    if (!options) panel.querySelector(`[name="${key}"]`).checked = value
    else if (segmented)
      panel.querySelector(`[name="jl-${key}"][value="${value}"]`).checked = true
    else choose(panel.querySelector(`[name="${key}"]`), value)
  }
}

export function createPanel(settings, onChange, onReset) {
  const panel = element('div')
  panel.id = 'json-lens-panel'
  panel.hidden = true

  let section
  for (const field of FIELDS) {
    if (field.section) {
      section = element('section', '', element('h2', '', field.section))
      panel.append(section)
    }
    const create = !field.options
      ? createSwitch
      : field.segmented
        ? createSegmented
        : createSelect
    section.append(create(field, settings[field.key], onChange))
  }

  const reset = element('button', 'jl-reset', 'Reset to defaults')
  reset.type = 'button'
  reset.addEventListener('click', () => {
    onReset()
    showValues(panel, settings)
  })
  panel.append(element('footer', '', reset))
  return panel
}
