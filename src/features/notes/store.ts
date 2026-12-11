import type { atom } from '@hermes/plugin-sdk'

export const MAX_ATTACHED = 20

/**
 * A note waiting for the next message of its session. It has no number of its own:
 * the n-th note of a session is note n, in the badge, the list and the sent text alike.
 */
export interface Note {
  id: string
  address: string
  text: string
  comment: string
  range: Range | null
  scroller: Element | null
}

/** What survives a restart: the note without its place on screen. */
export type SavedNote = Pick<Note, 'id' | 'address' | 'text' | 'comment'>

export const saved = ({ id, address, text, comment }: Note): SavedNote => ({ id, address, text, comment })

export function readSaved(value: unknown, makeId: () => string): Note[] {
  if (!Array.isArray(value)) return []
  return value.flatMap(item => {
    const { id, address, text, comment } = (item ?? {}) as Partial<SavedNote>
    const valid = typeof address === 'string' && address && typeof text === 'string' && text && typeof comment === 'string'
    // Notes saved before ids existed get one now.
    return valid ? [{ id: typeof id === 'string' && id ? id : makeId(), address, text, comment, range: null, scroller: null }] : []
  })
}

export function createNoteStore(makeAtom: typeof atom, initial: readonly Note[] = []) {
  const state = makeAtom<readonly Note[]>(initial)
  const attached = (address: string) => state.get().filter(note => note.address === address)

  return {
    state,
    attached,
    /** Appends a note; one quoting the same passage again updates that note in place. */
    add(note: Note) {
      const prev = state.get()
      const at = prev.findIndex(item => item.address === note.address && item.text === note.text)
      state.set(at < 0 ? [...prev, note] : prev.map((item, index) => index === at ? { ...note, id: item.id } : item))
    },
    /** Puts notes back ahead of the ones added since, as they were before a failed send. */
    restore(notes: readonly Note[]) {
      const prev = state.get()
      const back = notes.filter(note => !prev.some(item => item.id === note.id))
      if (back.length) state.set([...back, ...prev])
    },
    remove(address: string, ids: readonly string[]) {
      const drop = new Set(ids)
      const prev = state.get()
      const next = prev.filter(item => item.address !== address || !drop.has(item.id))
      if (next.length !== prev.length) state.set(next)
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
