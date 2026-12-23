// Formatted input only: a trailing bracket always opens a block
export function findBlocks(lines) {
  const blocks = new Map()
  const open = []
  lines.forEach((line, index) => {
    if (/^\s*[}\]]/.test(line)) {
      const start = open.pop()
      blocks.set(start, index)
    }
    if (/[{[]$/.test(line)) open.push(index)
  })
  return blocks
}

export function addFolding(view, formatted) {
  const code = view.querySelector('code')
  // Otherwise hidden rows leave blank lines
  for (const node of [...code.childNodes])
    if (node.nodeType === Node.TEXT_NODE) node.remove()

  const lines = formatted.split('\n')
  const rows = [...code.children]
  const blocks = findBlocks(lines)
  const collapsed = new Set()

  const update = () => {
    let hiddenUntil = -1
    rows.forEach((row, index) => {
      row.hidden = index <= hiddenUntil
      const folded = collapsed.has(index)
      if (folded) hiddenUntil = Math.max(hiddenUntil, blocks.get(index))
      const button = row.querySelector('.jl-fold')
      if (!button) return
      button.setAttribute('aria-expanded', String(!folded))
      if (folded) row.dataset.tail = ` … ${lines[blocks.get(index)].trim()}`
      else delete row.dataset.tail
    })
  }

  for (const [start, end] of blocks) {
    const button = document.createElement('button')
    button.className = 'jl-fold'
    button.ariaLabel = 'Toggle block'
    button.title = 'Alt-click to include nested blocks'
    button.setAttribute('aria-expanded', 'true')
    button.addEventListener('click', (event) => {
      const fold = !collapsed.has(start)
      const last = event.altKey ? end : start
      for (const index of blocks.keys()) {
        if (index < start || index > last) continue
        if (fold) collapsed.add(index)
        else collapsed.delete(index)
      }
      update()
    })
    rows[start].prepend(button)
  }

  // The gutter is padding, so CSS cannot :hover it
  const showArrows = (event) => {
    const gutter = parseFloat(getComputedStyle(rows[0]).paddingLeft)
    const inside = event.clientX - code.getBoundingClientRect().left < gutter
    view.classList.toggle('jl-gutter-hover', inside)
  }
  view.addEventListener('mousemove', showArrows)
  view.addEventListener('mouseleave', () =>
    view.classList.remove('jl-gutter-hover'),
  )
}
