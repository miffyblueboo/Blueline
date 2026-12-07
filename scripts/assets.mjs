import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { feather, floodWhite, image, rgba, threshold } from './asset-image.mjs'
import { checkPetSources, generatePetAssets } from './pet-assets.mjs'

const file = path => fileURLToPath(new URL('../' + path, import.meta.url))
const pencil = [157, 187, 232]

function pencilLines({ data }) {
  for (let index = 0; index < data.length; index += 4) {
    const ink = Math.min(data[index], data[index + 1], data[index + 2])
    data[index] = pencil[0]
    data[index + 1] = pencil[1]
    data[index + 2] = pencil[2]
    data[index + 3] = ink >= threshold ? 0 : Math.round(data[index + 3] * (255 - ink) / 255)
  }
}

async function encode(path, source, width, limit, sketch = false) {
  let size = width
  while (size >= width * 0.75) {
    const resized = await rgba(image(source).resize({ width: size }))
    if (!sketch) feather(resized)
    for (let quality = 80; quality >= 44; quality -= 4) {
      const alphaQuality = sketch ? Math.max(8, quality - 36) : quality
      const bytes = await image(resized).webp({ quality, alphaQuality, effort: 6 }).toBuffer()
      if (bytes.length > limit) continue
      await mkdir(dirname(file(path)), { recursive: true })
      await writeFile(file(path), bytes)
      console.log(path + ' | ' + resized.info.width + '×' + resized.info.height +
        ' | q' + quality + ' | ' + bytes.length + ' bytes')
      return bytes
    }
    size = Math.floor(size * 0.9)
  }
  throw new Error('Could not fit the WebP budget for ' + path)
}

await checkPetSources()
const main = await rgba(sharp(file('art/source/hero-pointing-v3.png')))
floodWhite(main)
const sketch = { data: Buffer.from(main.data), info: main.info }
pencilLines(sketch)
const hero = await encode('src/assets/hero/hero.webp', main, 840, 60_000)
const heroWidth = (await sharp(hero).metadata()).width
const draft = await encode('src/assets/hero/hero-sketch.webp', sketch, heroWidth, 40_000, true)
if ((await sharp(draft).metadata()).width !== heroWidth) {
  throw new Error('Hero and sketch must have identical dimensions')
}
const total = [hero, draft].reduce((sum, bytes) => sum + bytes.length, 0)
if (total > 180_000) throw new Error('Artwork exceeds its combined 180 KB budget')
console.log('Total artwork: ' + total + ' bytes.')

// Right-panel portrait: one expression per state, cut from the 3×2 sheet.
// 01 idle, 02 thinking, 03 speaking (open mouth), 04 done, 05 attention,
// 06 sleeping. The paper around her is cleared so the pane's card shows.
const sheet = file('art/source/expressions-v3.png')
const { width: sheetWidth, height: sheetHeight } = await sharp(sheet).metadata()
const cell = Math.floor(Math.min(sheetWidth / 3, sheetHeight / 2))
let expressionTotal = 0
for (let index = 0; index < 6; index++) {
  const column = index % 3
  const row = Math.floor(index / 3)
  const portrait = await rgba(sharp(sheet).extract({ left: column * cell, top: row * cell, width: cell, height: cell }))
  floodWhite(portrait)
  const bytes = await encode('src/assets/expressions/0' + (index + 1) + '.webp', portrait, 320, 12_500)
  expressionTotal += bytes.length
}
if (expressionTotal > 76_000) throw new Error('Expressions exceed their combined 76 KB budget')
console.log('Expressions: ' + expressionTotal + ' bytes.')

await generatePetAssets()
