import body from './body.webp'
import backCore from './back_core.webp'
import hairL from './hair_l.webp'
import hairR from './hair_r.webp'
import earL from './ear_l.webp'
import earR from './ear_r.webp'
import faceClean from './face_clean.webp'
import irisL from './iris_l.webp'
import irisR from './iris_r.webp'
import lashUpperL from './lash_upper_l.webp'
import lashUpperR from './lash_upper_r.webp'
import lashLowerL from './lash_lower_l.webp'
import lashLowerR from './lash_lower_r.webp'
import crownHair from './crown_hair.webp'
import frontBangs from './front_bangs.webp'

export interface Live2DLayer { src: string; x: number; y: number; w: number; h: number }

export const live2dLayers = {
  body: { src: body, x: 63, y: 281, w: 440, h: 231 },
  backCore: { src: backCore, x: 135, y: 174, w: 295, h: 198 },
  hairL: { src: hairL, x: 99, y: 167, w: 152, h: 221 },
  hairR: { src: hairR, x: 317, y: 167, w: 154, h: 222 },
  earL: { src: earL, x: 166, y: 213, w: 50, h: 70 },
  earR: { src: earR, x: 351, y: 213, w: 50, h: 70 },
  faceClean: { src: faceClean, x: 183, y: 124, w: 199, h: 224 },
  irisL: { src: irisL, x: 206, y: 198.5, w: 52, h: 52 },
  irisR: { src: irisR, x: 306, y: 198.5, w: 52, h: 52 },
  lashUpperL: { src: lashUpperL, x: 193, y: 194, w: 62, h: 36 },
  lashUpperR: { src: lashUpperR, x: 308, y: 193, w: 62, h: 36 },
  lashLowerL: { src: lashLowerL, x: 216, y: 238, w: 31, h: 8 },
  lashLowerR: { src: lashLowerR, x: 319, y: 238, w: 30, h: 7 },
  crownHair: { src: crownHair, x: 125, y: 12, w: 314, h: 216 },
  frontBangs: { src: frontBangs, x: 183, y: 95, w: 199, h: 109 },
} as const satisfies Record<string, Live2DLayer>
