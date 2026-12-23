export const INDENTS = { 2: '  ', 4: '    ', tab: '\t' }

export const FONTS = {
  system: 'ui-monospace, Menlo, Consolas, monospace',
  menlo: 'Menlo, monospace',
  jetbrains: "'JetBrains Mono', ui-monospace, monospace",
  fira: "'Fira Code', ui-monospace, monospace",
}

export const FIELDS = [
  {
    section: 'General',
    key: 'autoFormat',
    label: 'Always format',
    default: true,
  },
  {
    key: 'mode',
    label: 'Appearance',
    segmented: true,
    default: 'system',
    options: { system: 'System', light: 'Light', dark: 'Dark' },
  },
  {
    section: 'Theme',
    key: 'lightTheme',
    label: 'Light theme',
    default: 'github-light',
    options: {
      'github-light': 'GitHub',
      'gruvbox-light': 'Gruvbox',
      'solarized-light': 'Solarized',
    },
  },
  {
    key: 'darkTheme',
    label: 'Dark theme',
    default: 'github-dark',
    options: {
      'github-dark': 'GitHub',
      'one-dark-pro': 'One Dark Pro',
      dracula: 'Dracula',
      monokai: 'Monokai',
      nord: 'Nord',
      'aurora-x': 'Aurora X',
      'gruvbox-dark': 'Gruvbox',
      'solarized-dark': 'Solarized',
    },
  },
  {
    section: 'Code',
    key: 'indent',
    label: 'Indent',
    segmented: true,
    default: '2',
    options: { 2: '2', 4: '4', tab: 'Tab' },
  },
  {
    key: 'font',
    label: 'Font',
    default: 'system',
    options: {
      system: 'System',
      menlo: 'Menlo',
      jetbrains: 'JetBrains Mono',
      fira: 'Fira Code',
    },
  },
  {
    key: 'fontSize',
    label: 'Font size',
    segmented: true,
    default: '13',
    options: { 12: '12', 13: '13', 14: '14', 16: '16' },
  },
  { key: 'lineNumbers', label: 'Line numbers', default: true },
  { key: 'wrap', label: 'Wrap lines', default: false },
]

export const DEFAULTS = Object.fromEntries(
  FIELDS.map((field) => [field.key, field.default]),
)

const isValid = (field, value) =>
  field.options
    ? Object.hasOwn(field.options, value)
    : typeof value === 'boolean'

export async function loadSettings() {
  const stored = await chrome.storage.sync.get()
  return Object.fromEntries(
    FIELDS.map((field) => [
      field.key,
      isValid(field, stored[field.key]) ? stored[field.key] : field.default,
    ]),
  )
}
