import sharp from 'sharp'

export const threshold = 245

export function rgba(source) {
  return source.toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
}

export function floodWhite({ data, info: { width, height } }, croppedPortrait = false) {
  const count = width * height
  const outside = new Uint8Array(count)
  const queue = new Uint32Array(count)
  const bottom = count - width
  let start = 0
  let end = 0
  let shoulderLeft = width
  let shoulderRight = -1
  if (croppedPortrait) {
    for (let x = 0; x < width; x++) {
      if (data[(bottom + x) * 4] < 160) {
        shoulderLeft = Math.min(shoulderLeft, x)
        shoulderRight = x
      }
    }
  }

  function visit(pixel) {
    if (outside[pixel] || (pixel >= bottom + shoulderLeft && pixel <= bottom + shoulderRight)) return
    const rgba = pixel * 4
    if (Math.min(data[rgba], data[rgba + 1], data[rgba + 2]) < threshold) return
    outside[pixel] = 1
    queue[end++] = pixel
  }

  for (let x = 0; x < width; x++) {
    visit(x)
    visit(bottom + x)
  }
  for (let y = 0; y < height; y++) {
    visit(y * width)
    visit(y * width + width - 1)
  }

  while (start < end) {
    const pixel = queue[start++]
    const x = pixel % width
    if (x > 0) visit(pixel - 1)
    if (x + 1 < width) visit(pixel + 1)
    if (pixel >= width) visit(pixel - width)
    if (pixel < bottom) visit(pixel + width)
  }

  for (let pixel = 0; pixel < count; pixel++) {
    if (outside[pixel]) data[pixel * 4 + 3] = 0
  }
}

export function feather({ data, info: { width, height } }) {
  const alpha = new Uint8Array(width * height)
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3]
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] !== 255) continue
    const x = i % width
    if ((x > 0 && alpha[i - 1] === 0) || (x + 1 < width && alpha[i + 1] === 0) ||
      (i >= width && alpha[i - width] === 0) || (i + width < alpha.length && alpha[i + width] === 0)) {
      data[i * 4 + 3] = 192
    }
  }
}

export function image({ data, info: { width, height } }) {
  return sharp(data, { raw: { width, height, channels: 4 } })
}
