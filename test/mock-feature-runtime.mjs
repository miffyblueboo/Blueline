export function atom(current) {
  const listeners = new Set()
  const listen = listener => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
  return {
    get: () => current,
    set(value) {
      const previous = current
      current = value
      for (const listener of listeners) listener(value, previous)
    },
    listen, subscribe: listen, count: () => listeners.size,
  }
}

const sessionId = 'test-session'
export function computed(stores, derive) {
  const get = () => derive(...stores.map(store => store.get()))
  const listen = fn => {
    const stops = stores.map(store => store.listen(() => fn(get())))
    return () => stops.forEach(stop => stop())
  }
  return { get, listen, subscribe: fn => { fn(get()); return listen(fn) } }
}
const owner = { profile: 'test', connectionId: 'connection' }
export const host = {
  state: {
    focusedSessionId: atom(sessionId), focusedStoredSessionId: atom(sessionId), focusedSessionOwner: atom(owner),
    profile: atom(owner.profile), connectionId: atom(owner.connectionId), gateway: atom('open'),
    viewport: atom(null), busyBySession: atom({}), awaitingResponse: atom(false),
    focusedUsage: atom(null), model: atom('model'),
  },
  request: async () => ({ value: 'medium' }),
  requestProfile: async () => ({ value: 'medium' }),
  profileRoutes: async () => [{ ...owner, mode: 'local', targetProfile: owner.profile }],
}

export const TITLEBAR_AREAS = { center: 'titleBar.center' }
export const Contribute = props => props.children
export const COMPOSER_AREAS = { top: 'top', leading: 'leading', actions: 'actions', modelPill: 'modelPill', middleware: 'middleware' }
export const STATUSBAR_AREAS = { right: 'status' }
export const PANES_AREA = 'panes'
export const CHAT_EMPTY_AREA = 'empty'
export const MODEL_MENU_ROW_AREA = 'modelMenu.row'
export const THEMES_AREA = 'themes'
export const useComposerSession = () => ({
  sessionId: host.state.focusedSessionId.get(),
  storedSessionId: host.state.focusedStoredSessionId.get(),
})
export const usePluginI18n = () => key => key
export const useTheme = () => ({ renderedMode: 'light', theme: { colors: {} } })
export const compactNumber = String
export const reasoningEffortLabel = String
export const Popover = ({ children }) => children
export const PopoverContent = Popover
export const PopoverTrigger = Popover
export const Tip = Popover
export const Button = Popover
export const Input = ({ ...props }) => jsx('input', props)
export const ListRow = ({ action }) => action
export const SegmentedControl = Popover
export const Select = Popover
export const SelectContent = Popover
export const SelectItem = Popover
export const SelectTrigger = Popover
export const SelectValue = Popover
export const ToggleRow = Popover

export const jsx = (type, props) => ({ type, props })
export const jsxs = jsx
export const Fragment = Symbol()
export const useState = initial => [typeof initial === 'function' ? initial() : initial, () => {}]
export const useRef = current => ({ current })
export const useId = () => 'test-id'

let effects
export const useEffect = effect => effects.push(effect)
export const useLayoutEffect = useEffect
export function useValue(store) {
  useEffect(() => store.listen(() => {}))
  return store.get()
}

// Mount the real registered slot with mocked hooks, then run its effects.
export function mountSlot(render) {
  effects = []
  const classes = []
  const elements = []
  function visit(element) {
    if (Array.isArray(element)) {
      element.forEach(visit)
    } else if (element?.type) {
      elements.push(element)
      if (typeof element.type === 'function') visit(element.type(element.props))
      else {
        if (element.props.className) classes.push(element.props.className)
        visit(element.props.children)
      }
    }
  }
  visit(render())
  const cleanups = effects.map(effect => effect()).filter(Boolean)
  return { classes, elements, unmount: () => cleanups.reverse().forEach(cleanup => cleanup()) }
}
