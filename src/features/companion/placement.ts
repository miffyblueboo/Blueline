import type { SettingsValues } from '../../shared/settings'

export type AvatarPosition = SettingsValues['companion.placement']
export type AvatarMode = 'figure' | 'composer' | 'top'
type Anchor = Pick<DOMRect, 'left' | 'right' | 'top' | 'width'>
type Origin = Pick<DOMRect, 'left' | 'top'>

export const seatedDiameter = 40

// Standing figure (docs/design/Main.html): a 220 px square of the pointing
// half-body. Her finger sits about 10% in from the left and 38% down, so the
// figure stands in the margin right of the composer and only the hand reaches
// over the composer's waveform band.
export const figureSize = 220
export const figureOverlap = 58
export const figureFinger = 84
// The waveform band's centre sits below the composer's top padding.
export const bandCentre = 17
// Narrower margins fall back to the seated avatar on the composer edge.
export const figureMinRoom = 150

// `origin` is our fixed probe (the dock can be a transformed containing block);
// `workspaceRight` is the x where the chat workspace ends (the window width
// minus the host's --workspace-right, so right-hand panes are excluded).
export function avatarPlacement(position: AvatarPosition, anchor: Anchor, origin: Origin, workspaceRight = Infinity): {
  mode: AvatarMode; x: number; y: number
} {
  if (position === 'top') return {
    mode: 'top',
    x: anchor.left + anchor.width / 2 - origin.left,
    y: 48 - origin.top,
  }

  if (position === 'figure' && workspaceRight - anchor.right >= figureMinRoom) return {
    mode: 'figure',
    x: anchor.right - figureOverlap - origin.left,
    y: anchor.top + bandCentre - figureFinger - origin.top,
  }

  // The anchored content starts one pixel inside Blueline's composer border.
  return {
    mode: 'composer',
    x: anchor.right + 1 - 24 - origin.left,
    y: anchor.top - 1 + 6 - seatedDiameter - origin.top,
  }
}
