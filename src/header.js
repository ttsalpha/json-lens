import { formatBytes, measureText, measureValue } from './stats.js'

const count = (value, unit) =>
  `${value.toLocaleString('en-US')} ${unit}${value === 1 ? '' : 's'}`
const describe = ({ lines, bytes }) =>
  `${count(lines, 'line')} · ${formatBytes(bytes)}`

export function createHeader(source, controls) {
  const header = document.createElement('header')
  header.id = 'json-lens-header'
  const list = document.createElement('dl')
  header.append(list, controls)

  const addStat = (label) => {
    const item = document.createElement('div')
    const term = document.createElement('dt')
    const value = document.createElement('dd')
    term.textContent = label
    item.append(term, value)
    list.append(item)
    return value
  }

  addStat('Raw').textContent = describe(measureText(source))

  let formattedStat
  const showFormatted = (formatted) => {
    if (!formattedStat) {
      formattedStat = addStat('Formatted')
      const { keys, depth } = measureValue(JSON.parse(source))
      addStat('Keys').textContent = keys.toLocaleString('en-US')
      addStat('Depth').textContent = depth
      const [navigation] = performance.getEntriesByType('navigation')
      if (navigation) {
        const time = Math.round(
          navigation.responseEnd - navigation.requestStart,
        )
        addStat('Response').textContent = `${time.toLocaleString('en-US')} ms`
      }
    }
    formattedStat.textContent = describe(measureText(formatted))
  }

  return { header, showFormatted }
}
