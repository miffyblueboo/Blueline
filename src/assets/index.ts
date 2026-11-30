import hero from './hero/hero.webp'
import heroSketch from './hero/hero-sketch.webp'
import { live2dLayers, type Live2DLayer } from './live2d'
import { avatar, avatarPatches } from './pet/frames'
import petManifest from './pet/manifest.json'

export { hero, heroSketch, live2dLayers, type Live2DLayer }

export interface PetPatchRect { x: number; y: number; w: number; h: number }
export interface PetArtLayer {
  width: number
  height: number
  base: string
  patches: Readonly<Partial<Record<string, PetPatchRect>>>
  images: Readonly<Partial<Record<string, string>>>
}

const head: PetArtLayer = { ...petManifest.avatar, base: avatar, images: avatarPatches }

export const petArt = {
  placeholder: petManifest.placeholder,
  avatar: head,
  manifest: petManifest,
}
