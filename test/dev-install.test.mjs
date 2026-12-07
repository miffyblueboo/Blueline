import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const repo = fileURLToPath(new URL('../', import.meta.url))

test('dev install and uninstall preserve foreign skins, the default configuration and unrelated plugin files', t => {
  const home = mkdtempSync(join(tmpdir(), 'blueline-install-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const run = script => spawnSync(process.execPath, [join(repo, 'scripts', script)], {
    env: { ...process.env, HERMES_HOME: home }, encoding: 'utf8',
  })
  const runOk = script => {
    const result = run(script)
    assert.equal(result.status, 0, result.stderr)
  }
  const config = join(home, 'config.yaml')
  const skin = join(home, 'skins', 'blueline-ink.yaml')
  const plugin = join(home, 'desktop-plugins', 'blueline')
  mkdirSync(join(home, 'skins'))
  writeFileSync(config, 'display:\n  skin: other\n')
  writeFileSync(skin, 'user skin')

  const conflict = run('dev-install.mjs')
  assert.notEqual(conflict.status, 0)
  assert.match(conflict.stderr, /outside the dev install/)
  assert.equal(readFileSync(skin, 'utf8'), 'user skin')
  assert.equal(existsSync(plugin), false)

  rmSync(skin)
  runOk('dev-install.mjs')
  runOk('dev-install.mjs')
  for (const file of ['blueline-ink.yaml', 'blueline-paper.yaml']) {
    assert.deepEqual(readFileSync(join(home, 'skins', file)), readFileSync(join(repo, 'skins', file)))
  }
  assert.equal(readFileSync(config, 'utf8'), 'display:\n  skin: other\n')
  assert.deepEqual(readFileSync(join(plugin, 'plugin.js')), readFileSync(join(repo, 'desktop/plugin.js')))
  const unrelated = join(plugin, 'notes.txt')
  writeFileSync(unrelated, 'user notes')
  runOk('dev-uninstall.mjs')
  runOk('dev-uninstall.mjs')
  assert.equal(existsSync(skin), false)
  assert.equal(existsSync(join(plugin, 'plugin.js')), false)
  assert.equal(readFileSync(unrelated, 'utf8'), 'user notes')
  assert.equal(readFileSync(config, 'utf8'), 'display:\n  skin: other\n')
})
