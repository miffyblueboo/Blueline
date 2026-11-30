import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

const src = fileURLToPath(new URL('../art/source/expressions-v3.png', import.meta.url))
const width = 70
const height = 72
const { data } = await sharp(src)
  .extract({ left: 84, top: 4, width: 404, height: 406 })
  .resize(width, height, { fit: 'fill' })
  .removeAlpha()
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true })

const braille = [[1, 8], [2, 16], [4, 32], [64, 128]]
for (let y = 0; y < height; y += 4) {
  let line = ''
  for (let x = 0; x < width; x += 2) {
    let mask = 0
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        if (data[(y + dy) * width + x + dx] < 132) mask |= braille[dy][dx]
      }
    }
    line += String.fromCodePoint(0x2800 + mask)
  }
  console.log(line.replace(/\u2800+$/u, ''))
}
