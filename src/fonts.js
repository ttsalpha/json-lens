const SYMBOL_FONT = /dings|dingbats|symbol|emoji|braille|bitmap|icons/i

export const fontFamily = (font) =>
  font === 'system'
    ? 'ui-monospace, Menlo, Consolas, monospace'
    : `${JSON.stringify(font)}, ui-monospace, monospace`

// Proportional fonts would break the indentation
export async function listMonospaceFonts() {
  const fonts = await chrome.runtime.sendMessage('fonts')
  const canvas = document.createElement('canvas').getContext('2d')
  return fonts
    .filter(({ fontId }) => {
      if (SYMBOL_FONT.test(fontId)) return false
      canvas.font = `40px ${JSON.stringify(fontId)}`
      return canvas.measureText('i').width === canvas.measureText('W').width
    })
    .sort((a, b) => a.displayName.localeCompare(b.displayName))
}
