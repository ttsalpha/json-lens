import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatJson } from '../src/format.js'

test('matches JSON.stringify layout', () => {
  const value = { a: [1, -2.5, true, null, {}, []], 'b:{,}': 'x "y" \\ [z]' }
  assert.equal(
    formatJson(JSON.stringify(value)),
    JSON.stringify(value, null, 2),
  )
})

test('uses the given indent', () => {
  assert.equal(formatJson('{"a":[1]}', '\t'), '{\n\t"a": [\n\t\t1\n\t]\n}')
})

test('keeps number text untouched', () => {
  assert.equal(
    formatJson('[9007199254740993,1.50,1E+3]'),
    '[\n  9007199254740993,\n  1.50,\n  1E+3\n]',
  )
})

test('rejects invalid JSON', () => {
  assert.throws(() => formatJson('{a:1}'), SyntaxError)
})

test('refuses output too large to show', () => {
  const deep = '['.repeat(10_000) + ']'.repeat(10_000)
  assert.throws(() => formatJson(deep), RangeError)
})
