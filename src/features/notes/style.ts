import { radius } from '../../shared/radius'
import { tokens } from '../../shared/tokens'

const paper = tokens.paper
const ink = tokens.ink

// The highlight paints host text through the CSS Custom Highlight registry, so
// it needs literal colours: our custom properties do not reach host elements.
export const NOTE_HIGHLIGHT = 'blueline-note'

const palette = [
  `--bl-note-ink:light-dark(${paper.foreground},${ink.foreground})`,
  `--bl-note-paper:light-dark(${paper.popover},${ink.popover})`,
  '--bl-note-shadow:light-dark(#1E1D1B,rgba(236,233,226,.24))',
  `--bl-note-blue:light-dark(${paper.primary},${ink.primary})`,
  `--bl-note-on-blue:light-dark(${paper.primaryForeground},${ink.primaryForeground})`,
  `--bl-note-accent:light-dark(${paper.accent},${ink.accent})`,
  `--bl-note-accent-ink:light-dark(${paper.accentForeground},${ink.accentForeground})`,
  `--bl-note-muted:light-dark(${paper.mutedForeground},${ink.mutedForeground})`,
].join(';')

const pop = 'animation:bl-note-pop 90ms steps(3) both'

// Doubled classes outrank the host popover's single-class utilities.
export const notesCSS = `
::highlight(${NOTE_HIGHLIGHT}){background-color:light-dark(${paper.pencil},${ink.pencil})}
@keyframes bl-note-pop{from{transform:scale(.86)}to{transform:scale(1)}}
.bl-note-bar,.bl-note-list,.bl-note-chip,.bl-note-badge{${palette}}
.bl-note-origin{position:fixed;inset:0;visibility:hidden;pointer-events:none}
.bl-note-anchor{position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none}

.bl-note-bar.bl-note-bar{--popover-surface:var(--bl-note-paper);--ui-stroke-secondary:var(--bl-note-ink);width:min(420px,calc(100vw - 32px));padding:0;border-width:1.5px;border-radius:${radius.control}px;backdrop-filter:none;color:var(--bl-note-ink);box-shadow:2px 2px 0 var(--bl-note-shadow)}
.bl-note-bar.bl-note-bar:focus-within{--ui-stroke-secondary:var(--bl-note-blue);box-shadow:2px 2px 0 var(--bl-note-blue)}
.bl-note-bar > span span{border-right-width:1.5px;border-bottom-width:1.5px}
.bl-note-bar-row{display:flex;align-items:center;gap:6px;padding:4px 4px 4px 10px}
.bl-note-lead{flex:none;color:var(--bl-note-blue)}
.bl-note-chip-main .bl-note-lead{width:12px;height:12px}
.bl-note-input{flex:1;min-width:0;padding:7px 0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:13px}
.bl-note-input::placeholder{color:var(--bl-note-muted)}
.bl-note-key{flex:none;width:28px;height:28px;display:grid;place-items:center;padding:0;border:1.5px solid var(--bl-note-ink);border-radius:${radius.round};background:var(--bl-note-blue);color:var(--bl-note-on-blue);box-shadow:2px 2px 0 var(--bl-note-shadow);cursor:pointer}
.bl-note-key:hover{border-color:var(--bl-note-blue);box-shadow:2px 2px 0 var(--bl-note-blue)}
.bl-note-key:active{transform:translate(2px,2px);box-shadow:none}
.bl-note-key:focus-visible{outline:2px solid var(--bl-note-blue);outline-offset:2px}

.bl-note-badge{position:fixed;left:0;top:0;z-index:20;visibility:hidden;pointer-events:none;min-width:14px;height:14px;padding:0 3px;display:grid;place-items:center;box-sizing:border-box;border-radius:${radius.round};background:var(--bl-note-blue);color:var(--bl-note-on-blue);font:700 9px/1 var(--dt-font-mono,monospace)}

.bl-note-chip{display:inline-flex;align-items:center;gap:2px;width:max-content;margin:0 0 6px;padding:2px 3px;border:1.5px solid var(--bl-note-ink);border-radius:${radius.control}px;background:var(--bl-note-paper);color:var(--bl-note-ink);box-shadow:2px 2px 0 var(--bl-note-shadow);font-size:12px;line-height:1}
.bl-note-chip-main{display:inline-flex;align-items:center;gap:6px;padding:3px 6px 3px 5px;border:0;border-radius:${radius.inline}px;background:none;color:inherit;font:inherit;cursor:pointer}
.bl-note-chip-main:hover{background:var(--bl-note-accent);color:var(--bl-note-accent-ink)}
.bl-note-wait{color:var(--bl-note-muted)}
.bl-note-num{flex:none;width:16px;height:16px;display:grid;place-items:center;border-radius:${radius.round};background:var(--bl-note-blue);color:var(--bl-note-on-blue);font:700 10px/1 var(--dt-font-mono,monospace)}
.bl-note-x{flex:none;width:18px;height:18px;display:grid;place-items:center;padding:0;border:0;border-radius:${radius.inline}px;background:none;color:var(--bl-note-muted);cursor:pointer}
.bl-note-x:hover{background:var(--bl-note-accent);color:var(--bl-note-ink)}

.bl-note-list.bl-note-list{width:min(380px,calc(100vw - 32px));max-height:min(320px,var(--radix-popover-content-available-height,320px));overflow:auto;padding:6px;border:1.5px solid var(--bl-note-ink);border-radius:${radius.card}px;background:var(--bl-note-paper);color:var(--bl-note-ink);box-shadow:2px 2px 0 var(--bl-note-shadow);backdrop-filter:none}
.bl-note-row{display:grid;grid-template-columns:16px minmax(0,1fr) 18px;gap:8px;align-items:start;padding:6px 4px;font-size:12px;line-height:1.5}
.bl-note-row + .bl-note-row{border-top:1px dashed color-mix(in srgb,var(--bl-note-ink) 25%,transparent)}
.bl-note-row q{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bl-note-row small{display:block;margin-top:2px;color:var(--bl-note-muted);font-size:11.5px}

.bl-note-pop{${pop}}
@media (prefers-reduced-motion:reduce){.bl-note-pop{animation:none}}
`
