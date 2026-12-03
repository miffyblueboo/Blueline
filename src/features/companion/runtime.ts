import { atom, computed, host, type PluginContext, type ReadableAtom } from '@hermes/plugin-sdk'
import { petArt } from '../../assets'
import type { Settings } from '../../shared/settings'
import { createCompanionClock, type CompanionFrame } from './controller'

export const paneId = 'blueline:companion'
const expandedKey = 'blueline.companion.expanded'

export function createCompanionRuntime(ctx: PluginContext, settings: Settings, registered: ReadableAtom<boolean>, restorePane: () => void) {
  const frame = atom<CompanionFrame>({
    activity: 'idle', running: false, motion: 'off', patches: [], breath: 0, sway: 0,
    ornament: null, cheek: undefined, reaction: 0, click: 0, rate: 0,
  })
  const dockVisible = typeof host.paneVisibility === 'function' ? host.paneVisibility(paneId) : atom(false)
  const preferredExpanded = atom(ctx.storage.get<unknown>(expandedKey, false) === true)
  const expanded = computed([settings.state, preferredExpanded], (values, preferred) =>
    !values['companion.avatar'] || preferred)
  const paneVisible = computed([registered, dockVisible], (present, shown) => present && shown)
  const visible = computed([paneVisible, expanded], (shown, large) => shown && large)
  const paneEnabled = atom(settings.state.get()['companion.pane'])
  const clock = createCompanionClock({
    hasPatch: patch => !!petArt.avatar.images[patch],
    now: () => performance.now(),
    random: Math.random,
    timeout: ctx.setTimeout,
    publish: frame.set,
  })

  let consumers = 0
  let stop: (() => void) | undefined
  function start() {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function syncEnvironment() {
      const values = settings.state.get()
      const { motion } = values
      clock.setEnvironment(!document.hidden && document.hasFocus(),
        media.matches && motion === 'full' ? 'reduced' : motion, visible.get(),
        values['companion.avatar'] && values['companion.placement'] === 'composer')
    }
    function syncFocus() {
      const sessionId = host.state.focusedSessionId.get()
      const owner = host.state.focusedSessionOwner.get()
      clock.updateFocus({
        sessionId, connectionId: owner?.connectionId ?? host.state.connectionId.get(),
        profile: owner?.profile ?? host.state.profile.get(),
      }, host.state.awaitingResponse.get() || (sessionId !== null && !!host.state.busyBySession.get()[sessionId]))
    }

    document.addEventListener('visibilitychange', syncEnvironment)
    window.addEventListener('blur', syncEnvironment)
    window.addEventListener('focus', syncEnvironment)
    media.addEventListener('change', syncEnvironment)
    const cleanup = [
      settings.state.listen(syncEnvironment), visible.listen(syncEnvironment),
      host.state.focusedSessionId.listen(syncFocus), host.state.focusedSessionOwner.listen(syncFocus),
      host.state.awaitingResponse.listen(syncFocus), host.state.busyBySession.listen(syncFocus),
      ctx.onEvent('*', clock.event),
    ]
    syncFocus()
    syncEnvironment()
    return () => {
      clock.setEnvironment(false, 'off', false)
      for (const dispose of cleanup) dispose()
      document.removeEventListener('visibilitychange', syncEnvironment)
      window.removeEventListener('blur', syncEnvironment)
      window.removeEventListener('focus', syncEnvironment)
      media.removeEventListener('change', syncEnvironment)
    }
  }

  let disposed = false
  ctx.onDispose(() => {
    disposed = true
    stop?.()
    stop = undefined
  })
  function retain() {
    if (disposed) return () => {}
    if (consumers++ === 0) stop = start()
    return () => {
      if (--consumers !== 0) return
      stop?.()
      stop = undefined
    }
  }

  function setExpanded(large: boolean) {
    if (preferredExpanded.get() === large) return
    ctx.storage.set(expandedKey, large)
    preferredExpanded.set(large)
  }

  function reveal(remember: boolean) {
    if (!paneEnabled.get() || typeof host.paneVisibility !== 'function' || typeof host.revealPane !== 'function') return
    if (remember) setExpanded(true)
    restorePane()
    host.revealPane(paneId)
  }

  function toggle() {
    clock.press()
    if (!visible.get()) reveal(true)
  }

  let cancelRestore: (() => void) | undefined
  function scheduleRestore() {
    if (!preferredExpanded.get() || !paneEnabled.get() || typeof host.revealPane !== 'function') return
    cancelRestore?.()
    // A session change can replace the pane layout. Restore after that change
    // without watching visibility itself, so a manually hidden dock stays hidden.
    cancelRestore = ctx.setTimeout(() => {
      cancelRestore = undefined
      if (preferredExpanded.get() && !paneVisible.get()) reveal(false)
    }, 0)
  }
  let stopWatching: (() => void) | undefined
  function stopRestore() {
    stopWatching?.()
    stopWatching = undefined
    cancelRestore?.()
    cancelRestore = undefined
  }
  function watchForSessionChanges() {
    if (!preferredExpanded.get() || !paneEnabled.get()) {
      stopRestore()
    } else if (!stopWatching) {
      const stopFocus = host.state.focusedSessionId.listen(scheduleRestore)
      const stopStored = host.state.focusedStoredSessionId.listen(scheduleRestore)
      stopWatching = () => { stopFocus(); stopStored() }
    }
  }
  const stopPreference = preferredExpanded.listen(watchForSessionChanges)
  const stopEnabled = paneEnabled.listen(watchForSessionChanges)
  watchForSessionChanges()
  ctx.onDispose(() => { stopPreference(); stopEnabled(); stopRestore() })

  return { clock, frame, visible, setExpanded, scheduleRestore, paneVisible, paneEnabled, retain, toggle }
}

export type CompanionRuntime = ReturnType<typeof createCompanionRuntime>
