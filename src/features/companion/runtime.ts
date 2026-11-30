import { atom, computed, host, type PluginContext, type ReadableAtom } from '@hermes/plugin-sdk'
import { petArt } from '../../assets'
import type { Settings } from '../../shared/settings'
import { createCompanionClock, type CompanionFrame } from './controller'

export const paneId = 'blueline:companion'

export function createCompanionRuntime(ctx: PluginContext, settings: Settings, registered: ReadableAtom<boolean>, restorePane: () => void) {
  const frame = atom<CompanionFrame>({
    activity: 'idle', running: false, motion: 'off', patches: [], breath: 0, sway: 0,
    ornament: null, cheek: undefined, reaction: 0, click: 0, rate: 0,
  })
  const dockVisible = typeof host.paneVisibility === 'function' ? host.paneVisibility(paneId) : atom(false)
  const expanded = atom(!settings.state.get()['companion.avatar'])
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

  function toggle() {
    clock.press()
    if (paneEnabled.get() && !visible.get() &&
      typeof host.paneVisibility === 'function' && typeof host.revealPane === 'function') {
      expanded.set(true)
      restorePane()
      host.revealPane(paneId)
    }
  }

  return { clock, frame, visible, expanded, paneVisible, paneEnabled, retain, toggle }
}

export type CompanionRuntime = ReturnType<typeof createCompanionRuntime>
