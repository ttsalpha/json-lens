import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findBlocks } from '../src/fold.js'
import { formatJson } from '../src/format.js'

test('pairs each opening line with its closing line', () => {
  const lines = formatJson('{"a":[{"b":"{"}],"c":{},"d":"["}').split('\n')
  assert.deepEqual(
    [...findBlocks(lines)].sort(([a], [b]) => a - b),
    [
      [0, 8],
      [1, 5],
      [2, 4],
    ],
  )
})
