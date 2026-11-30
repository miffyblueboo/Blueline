import type { DesktopTerminalPalette, DesktopThemeColors } from '@hermes/plugin-sdk'
import { tokens } from '../shared/tokens'

const { pencil: paperPencil, ...paper } = tokens.paper
const { pencil: inkPencil, ...ink } = tokens.ink

export const palettes = { paper, ink } satisfies Record<'paper' | 'ink', DesktopThemeColors>
export const pencil = { paper: paperPencil, ink: inkPencil }

export const paperTerminal: DesktopTerminalPalette = {
  foreground: paper.foreground, cursor: paper.primary, selectionBackground: '#2B54D644',
  black: '#292724', red: '#A33837', green: '#326849', yellow: '#775211',
  blue: paper.primary, magenta: '#7F467A', cyan: '#276471', white: '#69665F',
  brightBlack: '#595650', brightRed: '#AD393B', brightGreen: '#367551', brightYellow: '#725719',
  brightBlue: '#1945B5', brightMagenta: '#854282', brightCyan: '#2E6370', brightWhite: '#45413B',
}

export const inkTerminal: DesktopTerminalPalette = {
  foreground: ink.foreground, cursor: ink.primary, selectionBackground: '#6E8FF04D',
  black: '#383940', red: '#DB7773', green: '#8BB99B', yellow: '#D0AC72',
  blue: ink.primary, magenta: '#CAA0C8', cyan: '#8EB7C4', white: '#DAD7CF',
  brightBlack: '#84848A', brightRed: '#F0716A', brightGreen: '#A6C9A9', brightYellow: '#E4C994',
  brightBlue: '#9CB3FF', brightMagenta: '#DAB6E0', brightCyan: '#A6CDDC', brightWhite: '#F3F1EC',
}
