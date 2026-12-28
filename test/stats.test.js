import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatBytes, measureText, measureValue } from '../src/stats.js'

test('counts lines and UTF-8 bytes', () => {
  assert.deepEqual(measureText('"ă"\n'), { lines: 1, bytes: 5 })
})

test('counts keys and nesting depth', () => {
  assert.deepEqual(measureValue({ a: [{ b: 1 }], c: null }), {
    keys: 3,
    depth: 3,
  })
  assert.deepEqual(measureValue(1), { keys: 0, depth: 0 })
})

test('picks a readable unit', () => {
  assert.equal(formatBytes(512), '512 B')
  assert.equal(formatBytes(1536), '1.5 KB')
  assert.equal(formatBytes(3 * 1024 ** 2), '3.0 MB')
})
