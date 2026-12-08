import type { atom } from '@hermes/plugin-sdk'
import type { DraftNote } from './format'

export const MAX_ATTACHED = 20

export interface Note extends DraftNote {
  address: string
  range: Range | null
  scroller: Element | null
}

/** Mirrors each open draft for the note chip and selection highlights. */
export function createNoteStore(makeAtom: typeof atom) {
  const state = makeAtom<readonly Note[]>([])
  const attached = (address: string) => state.get().filter(note => note.address === address)

  return {
    state,
    attached,
    add(note: Note) {
      state.set([...state.get().filter(item => item.address !== note.address || item.block !== note.block), note])
    },
    sync(address: string, draft: readonly DraftNote[]) {
      const current = attached(address)
      const previous = new Map(current.map(note => [note.block, note]))
      const notes = draft.map(note => previous.get(note.block) ?? { ...note, address, range: null, scroller: null })
      if (notes.length !== current.length || notes.some((note, index) => note !== current[index])) {
        state.set([...state.get().filter(note => note.address !== address), ...notes])
      }
    },
    reset() {
      if (state.get().length) state.set([])
    },
    ranges() {
      return state.get().flatMap(note => note.range ? [note.range] : [])
    },
  }
}

export type NoteStore = ReturnType<typeof createNoteStore>
