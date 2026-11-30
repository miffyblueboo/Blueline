import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

test('plugin source uses shared radii instead of square or hardcoded corners', async () => {
  const src = fileURLToPath(new URL('../src/', import.meta.url))
  const forbidden = /(?:\bborderRadius\s*:|\bborder-radius\s*:)\s*['"`]?\d|\brounded-none\b/
  for (const name of await readdir(src, { recursive: true })) {
    if (!/\.(?:tsx?|css)$/.test(name)) continue
    const content = await readFile(join(src, name), 'utf8')
    assert.doesNotMatch(content, forbidden, name + ' must use the shared radius tokens')
  }
})
