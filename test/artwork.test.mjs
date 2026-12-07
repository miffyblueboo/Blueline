import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { checkPetSources } from '../scripts/pet-assets.mjs'
import { loadSource } from './load-source.mjs'

const { live2dLayers, petArt, hero, heroSketch } = await loadSource(new URL('../src/assets/index.ts', import.meta.url))

function image(src) {
  const prefix = 'data:image/webp;base64,'
  assert.ok(src.startsWith(prefix), 'expected an embedded WebP')
  return sharp(Buffer.from(src.slice(prefix.length), 'base64'))
}

test('pet expression sources require a matching base before assets can be regenerated', async t => {
  await checkPetSources()
  const directory = await mkdtemp(join(tmpdir(), 'blueline-art-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await checkPetSources(directory)
  await writeFile(join(directory, 'pet-smile.png'), '')
  await assert.rejects(checkPetSources(directory), /pet-smile\.png needs art\/source\/pet-base\.png/)
  await writeFile(join(directory, 'pet-base.png'), '')
  await checkPetSources(directory)
})

test('each portrait layer has visible artwork and transparent space for the layers behind it', async () => {
  for (const [name, layer] of Object.entries(live2dLayers)) {
    const raster = image(layer.src)
    assert.equal((await raster.metadata()).hasAlpha, true, name)
    const { channels } = await raster.stats()
    const alpha = channels.at(-1)
    assert.equal(alpha.min, 0, name)
    assert.ok(alpha.max > 0, name)
  }
})

test('the packaged avatar matches its manifest and the opening sketch fits the hero', async () => {
  const avatar = await image(petArt.avatar.base).metadata()
  assert.deepEqual([avatar.width, avatar.height], [petArt.avatar.width, petArt.avatar.height])
  const art = await image(hero).metadata()
  const sketch = await image(heroSketch).metadata()
  assert.deepEqual([sketch.width, sketch.height], [art.width, art.height])
})
