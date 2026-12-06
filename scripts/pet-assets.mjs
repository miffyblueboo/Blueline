import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { feather, floodWhite, image, rgba } from './asset-image.mjs'

const file = path => new URL('../' + path, import.meta.url)
const names = ['eyes-half', 'eyes-closed', 'look-left', 'look-right', 'look-up', 'mouth-small', 'mouth-open', 'smile']
const output = 'src/assets/pet/'
const review = 'docs/review/v2-a/'

export async function checkPetSources(directory = file('art/source/')) {
  const files = await readdir(directory)
  if (files.includes('pet-base.png')) return
  const variant = names.map(name => 'pet-' + name + '.png').find(name => files.includes(name))
  if (variant) throw new Error(variant + ' needs art/source/pet-base.png')
}

function bounds({ data, info: { width, height } }, limit = height) {
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  for (let y = 0; y < limit; y++) for (let x = 0; x < width; x++) {
    if (!data[(y * width + x) * 4 + 3]) continue
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = y
  }
  if (right < 0) throw new Error('Pet artwork is entirely transparent')
  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

function squareAvatar(source, fallback) {
  if (fallback) return { left: 9, top: 0, width: 438, height: 438 }
  const { width, height } = source.info
  const head = bounds(source, Math.floor(height * 0.39))
  const side = Math.min(width, height, Math.ceil(Math.max(head.width * 1.15, head.height * 1.34)))
  const left = Math.max(0, Math.min(width - side, Math.round(head.left + (head.width - side) / 2)))
  const top = Math.max(0, Math.min(height - side, head.top - Math.round(side * 0.05)))
  return { left, top, width: side, height: side }
}

async function writeWebp(name, input, limit, minQuality = 36) {
  for (let quality = 80; quality >= minQuality; quality -= 4) {
    const data = await input.clone().webp({ quality, alphaQuality: Math.max(32, quality), effort: 6 }).toBuffer()
    if (data.length > limit) continue
    await writeFile(file(output + name + '.webp'), data)
    return data
  }
  throw new Error(name + ' exceeds ' + limit + ' bytes')
}

function luminance(data, offset) {
  return (data[offset] * 299 + data[offset + 1] * 587 + data[offset + 2] * 114) / 1000
}

function difference(base, variant) {
  const { width, height } = base.info
  const mask = new Uint8Array(width * height)
  for (let i = 0; i < mask.length; i++) mask[i] = Math.abs(luminance(base.data, i * 4) - luminance(variant.data, i * 4)) > 24 ? 1 : 0
  return mask
}

function largestRegion(mask, width, height) {
  const seen = new Uint8Array(mask.length)
  const queue = new Uint32Array(mask.length)
  let largest = null
  let largestSize = 0
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue
    let end = 0
    let minX = width
    let minY = height
    let maxX = 0
    let maxY = 0
    const visit = at => {
      if (!mask[at] || seen[at]) return
      seen[at] = 1
      queue[end++] = at
    }
    visit(start)
    for (let next = 0; next < end; next++) {
      const at = queue[next]
      const x = at % width
      const y = Math.floor(at / width)
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
      if (x > 0) visit(at - 1)
      if (x + 1 < width) visit(at + 1)
      if (y > 0) visit(at - width)
      if (y + 1 < height) visit(at + width)
    }
    if (end <= largestSize) continue
    const left = Math.max(0, minX - 8)
    const top = Math.max(0, minY - 8)
    largest = { left, top, width: Math.min(width, maxX + 9) - left, height: Math.min(height, maxY + 9) - top }
    largestSize = end
  }
  return largest
}

function outsideFraction(mask, width, patch) {
  let outside = 0
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const x = i % width
    const y = Math.floor(i / width)
    if (x < patch.left || x >= patch.left + patch.width || y < patch.top || y >= patch.top + patch.height) outside++
  }
  return outside / (mask.length - patch.width * patch.height)
}

async function diffImage(mask, width, height, name) {
  const heat = Buffer.alloc(mask.length * 3, 238)
  for (let i = 0; i < mask.length; i++) if (mask[i]) heat.set([197, 46, 45], i * 3)
  await sharp(heat, { raw: { width, height, channels: 3 } }).resize({ width: 640 }).png().toFile(file(review + 'diff-' + name + '.png').pathname)
}

function patchRect(patch, sourceBox, targetWidth, targetHeight) {
  const scaleX = targetWidth / sourceBox.width
  const scaleY = targetHeight / sourceBox.height
  const left = Math.max(0, Math.floor((patch.left - sourceBox.left) * scaleX))
  const top = Math.max(0, Math.floor((patch.top - sourceBox.top) * scaleY))
  const right = Math.min(targetWidth, Math.ceil((patch.left + patch.width - sourceBox.left) * scaleX))
  const bottom = Math.min(targetHeight, Math.ceil((patch.top + patch.height - sourceBox.top) * scaleY))
  return right > left && bottom > top ? { left, top, width: right - left, height: bottom - top } : null
}

async function patchAt(name, raster, rect, budget) {
  const patch = await rgba(image(raster).extract(rect))
  for (let y = 0; y < rect.height; y++) for (let x = 0; x < rect.width; x++) {
    const edge = Math.min(x, y, rect.width - x - 1, rect.height - y - 1)
    const alpha = (y * rect.width + x) * 4 + 3
    patch.data[alpha] = Math.round(patch.data[alpha] * Math.min(1, edge / 2))
  }
  const bytes = await writeWebp(name, image(patch), budget)
  return { bytes, rect: { x: rect.left, y: rect.top, w: rect.width, h: rect.height } }
}

async function maybeRead(path) {
  try {
    return await readFile(file(path))
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

export async function generatePetAssets() {
  await mkdir(file(output), { recursive: true })
  await mkdir(file(review), { recursive: true })
  const source = await maybeRead('art/source/pet-base.png')
  const placeholder = !source
  const input = source ? sharp(source) : sharp(file('art/source/expressions-v3.png').pathname)
    .extract({ left: 56, top: 5, width: 456, height: 456 })
  const original = await rgba(input)
  const base = { data: Buffer.from(original.data), info: original.info }
  floodWhite(base, placeholder)
  const crop = bounds(base)
  const margin = Math.ceil(Math.max(crop.width, crop.height) * 0.04)
  const panelBox = { left: crop.left - margin, top: crop.top - margin, width: crop.width + 2 * margin, height: crop.height + 2 * margin }
  const avatarBox = squareAvatar(base, placeholder)
  const panelRaster = raw => rgba(image(raw).extract(crop).extend({
    top: margin, bottom: margin, left: margin, right: margin, background: { r: 0, g: 0, b: 0, alpha: 0 },
  }).toFormat('png')).then(padded => rgba(image(padded).resize({ width: 640 })))
  const avatarRaster = raw => rgba(image(raw).extract(avatarBox).resize({ width: 96, height: 96 }))
  const panel = await panelRaster(base)
  const avatar = await avatarRaster(base)
  feather(panel)
  feather(avatar)
  const panelBytes = await writeWebp('base', image(panel), 60_000)
  const avatarBytes = await writeWebp('avatar', image(avatar), 8_000)
  let total = panelBytes.length + avatarBytes.length
  const manifest = {
    placeholder, panel: { width: panel.info.width, height: panel.info.height, patches: {} },
    avatar: { width: 96, height: 96, crop: avatarBox, patches: {} },
  }
  const imports = ["import base from './base.webp'", "import avatar from './avatar.webp'"]
  const assets = { panel: [], avatar: [] }
  const rejected = []
  const previews = [panelBytes, avatarBytes]

  for (const [i, name] of names.entries()) {
    for (const prefix of ['patch-', 'avatar-patch-']) await rm(file(output + prefix + name + '.webp'), { force: true })
    await rm(file(review + 'diff-' + name + '.png'), { force: true })
    if (placeholder) continue
    const candidate = await maybeRead('art/source/pet-' + name + '.png')
    if (!candidate) continue
    const variant = await rgba(sharp(candidate))
    const { width, height } = original.info
    const sameSize = variant.info.width === width && variant.info.height === height
    const compared = sameSize ? variant : await rgba(image(variant).resize({ width, height, fit: 'fill' }))
    const mask = difference(original, compared)
    const patch = largestRegion(mask, width, height)
    const reason = !sameSize ? 'size mismatch' : !patch ? 'no differences' :
      outsideFraction(mask, width, patch) >= 0.005 ? 'differences outside patch' :
      patch.top + patch.height > height * 0.4 ? 'patch outside upper 40%' : null
    if (reason || !patch) {
      rejected.push(name + ': ' + reason)
      await diffImage(mask, width, height, name)
      continue
    }
    floodWhite(variant)
    const layers = [
      ['panel', await panelRaster(variant), panelBox, 'patch-', 6_000],
      ['avatar', await avatarRaster(variant), avatarBox, 'avatar-patch-', 2_000],
    ]
    for (const [kind, raster, box, prefix, budget] of layers) {
      const rect = patchRect(patch, box, raster.info.width, raster.info.height)
      if (!rect) continue
      const patchFile = prefix + name
      const encoded = await patchAt(patchFile, raster, rect, budget)
      const variable = kind + i
      total += encoded.bytes.length
      manifest[kind].patches[name] = encoded.rect
      imports.push("import " + variable + " from './" + patchFile + ".webp'")
      assets[kind].push(JSON.stringify(name) + ': ' + variable)
      if (kind === 'panel') {
        const assembled = await sharp(panelBytes).composite([{ input: encoded.bytes, left: rect.left, top: rect.top }]).png().toBuffer()
        previews.push(assembled)
      }
    }
  }
  if (total > 140_000) throw new Error('Pet artwork exceeds its combined 140 KB budget')
  await writeFile(file(output + 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  await writeFile(file(output + 'frames.ts'), imports.join('\n') + '\n\n' +
    'export { base, avatar }\nexport const panelPatches: Readonly<Record<string, string>> = { ' + assets.panel.join(', ') +
    ' }\nexport const avatarPatches: Readonly<Record<string, string>> = { ' + assets.avatar.join(', ') + ' }\n')

  const thumbnails = await Promise.all(previews.map(bytes => sharp(bytes)
    .resize(236, 244, { fit: 'contain', background: '#F3F1EC' }).png().toBuffer()))
  const cols = Math.min(4, previews.length)
  const rows = Math.ceil(previews.length / cols)
  for (const [mode, paper] of [['paper', '#F3F1EC'], ['ink', '#E9E5DB']]) {
    const layers = await Promise.all(previews.map(async (bytes, i) => {
      const img = mode === 'paper' ? thumbnails[i] : await sharp(bytes)
        .resize(236, 244, { fit: 'contain', background: paper }).png().toBuffer()
      return { input: img, left: 12 + i % cols * 253, top: 10 + Math.floor(i / cols) * 257 }
    }))
    const dest = mode === 'paper' ? 'overlay-check.png' : 'ink.png'
    await sharp({ create: { width: 253 * cols + 8, height: 257 * rows + 8, channels: 3, background: paper } })
      .composite(layers).png().toFile(file(review + dest).pathname)
  }
  console.log('Pet artwork: ' + total + ' bytes (' + (placeholder ? 'placeholder' : 'original') + ').')
  if (rejected.length) console.log('Rejected pet patches:\n' + rejected.join('\n'))
}
