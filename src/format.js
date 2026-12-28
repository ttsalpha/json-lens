const TOKEN = /"[^"\\]*(?:\\.[^"\\]*)*"|[{}[\],:]|[^\s{}[\],:"]+/g

// Deep nesting makes indentation grow quadratically
const OUTPUT_LIMIT = 100_000_000

// Re-serialising would round integers above 2^53
export function formatJson(source, indent = '  ') {
  JSON.parse(source)
  const tokens = source.match(TOKEN)
  let out = ''
  let depth = 0
  const newline = () => '\n' + indent.repeat(depth)

  for (let i = 0; i < tokens.length; i++) {
    if (out.length > OUTPUT_LIMIT) throw new RangeError('Output too large')
    const token = tokens[i]
    if (token === '{' || token === '[') {
      const close = token === '{' ? '}' : ']'
      if (tokens[i + 1] === close) {
        out += token + close
        i++
      } else {
        depth++
        out += token + newline()
      }
    } else if (token === '}' || token === ']') {
      depth--
      out += newline() + token
    } else if (token === ',') {
      out += token + newline()
    } else if (token === ':') {
      out += ': '
    } else {
      out += token
    }
  }
  return out
}
