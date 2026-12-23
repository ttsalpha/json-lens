const encoder = new TextEncoder()

export function measureText(text) {
  return {
    lines: text.replace(/\n$/, '').split('\n').length,
    bytes: encoder.encode(text).length,
  }
}

// Iterative to survive deep nesting
export function measureValue(value) {
  let keys = 0
  let depth = 0
  const stack = [[value, 1]]
  while (stack.length) {
    const [node, level] = stack.pop()
    if (node === null || typeof node !== 'object') continue
    depth = Math.max(depth, level)
    if (!Array.isArray(node)) keys += Object.keys(node).length
    for (const child of Object.values(node)) stack.push([child, level + 1])
  }
  return { keys, depth }
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}
