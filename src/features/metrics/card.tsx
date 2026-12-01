import {
  host, reasoningEffortLabel, usePluginI18n, useValue,
  type PluginContext, type PluginProfileRoute, type RpcEvent,
} from '@hermes/plugin-sdk'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import type { SettingsValues } from '../../shared/settings'
import {
  createEffortSession, emptyEffort, levelAt, levels, selectionIndex, stepLevel,
  type EffortState, type Level, type ReportedLevel,
} from '../effort/model'
import {
  addPreset, loadPresets, matchesPreset, normalizeCatalog,
  providerForModel, removePreset, savePresets, shortProviderLabel,
  type ModelPreset, type NormalizedCatalog, type RawModelOptions,
} from './presets'

import { applyPick } from './switch'
import type { DraftSwitch } from './draft-switch'

// One chat can remount its popover while a gateway reply is still in flight.
const latestSwitch = new Map<string, symbol>()

const shortStops = ['Off', 'Min', 'Low', 'Med', 'High', 'Max'] as const

function effortLevelIndex(value: ReportedLevel | null): number {
  return value === null ? 3 : selectionIndex(value)
}

function PocketSlider({
  value, wire, saving, deferred, editable, onCommit, onRefresh,
}: {
  value: ReportedLevel | null
  wire: string
  saving: boolean
  deferred: boolean
  editable: boolean
  onCommit: (level: Level) => void
  onRefresh: () => void
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const [dragRatio, setDragRatio] = useState<number | null>(null)
  const zoneRef = useRef<HTMLDivElement>(null)
  const pointerId = useRef<number | null>(null)
  const interactive = editable && !saving
  const committedIndex = effortLevelIndex(value)
  const displayIndex = dragRatio !== null ? Math.round(dragRatio * (levels.length - 1)) : committedIndex
  const displayLevel = levels[displayIndex] ?? 'medium'
  const ratio = dragRatio !== null ? dragRatio : committedIndex / (levels.length - 1)
  const pct = (ratio * 100).toFixed(2)
  const shortText = shortStops[displayIndex] ?? 'Med'
  const fullLabel = dragRatio !== null
    ? reasoningEffortLabel(displayLevel)
    : (value ? reasoningEffortLabel(value, wire) : shortText)

  function ratioFromEvent(event: PointerEvent<HTMLDivElement>) {
    const rect = zoneRef.current?.getBoundingClientRect()
    if (!rect?.width) return ratio
    const pad = 9
    return Math.max(0, Math.min(1, (event.clientX - rect.left - pad) / Math.max(1, rect.width - pad * 2)))
  }

  return (
    <div className="bl-gb-slider-deck" style={{ opacity: editable ? 1 : 0.72 }}>
      <div className="bl-gb-slider-head">
        <span>{t('metrics.thinkPower')}</span>
        <span className="bl-gb-slider-readout">
          {deferred && <span className="bl-gb-next">{t('metrics.deferred')}</span>}
          <strong role="status">{saving ? '…' : `LV.${displayIndex} ${shortText}`}</strong>
        </span>
      </div>
      <div
        ref={zoneRef}
        role="slider"
        tabIndex={0}
        aria-label={t('metrics.thinkPower')}
        aria-valuemin={0}
        aria-valuemax={levels.length - 1}
        aria-valuenow={displayIndex}
        aria-valuetext={fullLabel}
        aria-disabled={!interactive}
        className={'bl-gb-track-zone' + (dragRatio !== null ? ' bl-gb-dragging' : '') + (interactive ? ' bl-gb-interactive' : '')}
        onFocus={onRefresh}
        onKeyDown={event => {
          if (!interactive) return
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            event.stopPropagation()
            const next = stepLevel(value ?? 'medium', event.key === 'ArrowLeft' ? -1 : 1)
            if (next !== 'max' && next !== 'ultra') onCommit(next)
          }
        }}
        onPointerDown={event => {
          if (!interactive || event.button !== 0) return
          event.currentTarget.focus()
          event.currentTarget.setPointerCapture(event.pointerId)
          pointerId.current = event.pointerId
          setDragRatio(ratioFromEvent(event))
        }}
        onPointerMove={event => {
          if (pointerId.current === event.pointerId) setDragRatio(ratioFromEvent(event))
        }}
        onPointerUp={event => {
          if (pointerId.current !== event.pointerId) return
          const finalRatio = ratioFromEvent(event)
          pointerId.current = null
          setDragRatio(null)
          if (interactive) onCommit(levelAt(finalRatio))
        }}
        onLostPointerCapture={() => {
          pointerId.current = null
          setDragRatio(null)
        }}>
        <div className="bl-gb-rail" aria-hidden="true">
          <div className="bl-gb-rail-fill" style={{ width: pct + '%' }} />
          {levels.map((lvl, i) => (
            <span
              key={lvl}
              className={'bl-gb-stop' + (i <= displayIndex ? ' bl-gb-stop-on' : '')}
              style={{ left: (i / (levels.length - 1)) * 100 + '%' }}
            />
          ))}
          <span className="bl-gb-thumb" style={{ left: pct + '%' }}>
            <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
              <path d="M5 0.5 6.2 3.8 9.5 5 6.2 6.2 5 9.5 3.8 6.2 0.5 5 3.8 3.8Z" />
            </svg>
          </span>
        </div>
        <div className="bl-gb-scale">
          {shortStops.map((name, i) => (
            <span
              key={name}
              className={i === displayIndex ? 'bl-gb-scale-active' : undefined}
              onPointerDown={event => {
                if (!interactive) return
                event.stopPropagation()
                onCommit(levels[i])
              }}>
              {name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ContextCard({
  ctx, settings, titleId, initialCatalog, onCatalogLoaded, drafts,
}: {
  ctx: PluginContext
  settings: SettingsValues
  titleId: string
  initialCatalog?: NormalizedCatalog
  onCatalogLoaded?: (catalog: NormalizedCatalog) => void
  drafts: DraftSwitch
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const primaryModel = useValue(host.state.model)
  const primaryId = useValue(host.state.activeSessionId)
  const sessionId = useValue(host.state.focusedSessionId)
  const hostModel = primaryId === sessionId ? primaryModel : ''
  const owner = useValue(host.state.focusedSessionOwner)
  const connectionId = useValue(host.state.connectionId)
  const profile = useValue(host.state.profile) || 'default'
  const gateway = useValue(host.state.gateway)

  const activeConn = owner?.connectionId ?? connectionId
  const activeProfile = owner?.profile ?? profile
  const liveBound = Boolean(sessionId && activeConn && gateway === 'open')

  const draft = useValue(drafts.state)
  const draftHere = draft && draft.connectionId === activeConn && draft.profile === activeProfile &&
    draft.sessionId === sessionId ? draft : null
  const seedCat = initialCatalog ?? normalizeCatalog(null)
  const seedModel = hostModel || seedCat.currentModel
  const seedProv = providerForModel(seedCat, seedModel)

  const [catalog, setCatalog] = useState<NormalizedCatalog>(seedCat)
  const [loadingModels, setLoadingModels] = useState(seedCat.choices.length === 0)
  const [filterProv, setFilterProv] = useState<string>(seedProv)
  const [selectedModel, setSelectedModel] = useState<string>(() => hostModel || seedCat.currentModel || '')
  const [selectedProvider, setSelectedProvider] = useState<string>(seedProv)
  const [presets, setPresets] = useState<ModelPreset[]>(() => loadPresets(ctx.storage))
  const [adding, setAdding] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [busySwitch, setBusySwitch] = useState(false)
  const [statusNote, setStatusNote] = useState<string | null>(null)
  const [pendingConfirm, setPendingConfirm] = useState<{
    model: string; provider: string; effort?: Level; message: string; token?: string
  } | null>(null)

  // Effort controller (live session) + draft fallback (new tab before first turn).
  const [liveEffort, setLiveEffort] = useState<EffortState>(emptyEffort)
  const [draftEffort, setDraftEffort] = useState<Level>('high')
  const effortCtrl = useRef<ReturnType<typeof createEffortSession> | null>(null)
  const switchInFlight = useRef(false)
  const switchBusy = busySwitch || draftHere?.status === 'switching' || liveEffort.saving
  const routeRef = useRef<Promise<PluginProfileRoute | undefined> | null>(null)
  const selectionRevision = useRef(0)
  const lastSessionModel = useRef('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (hostModel) {
      setSelectedModel(hostModel)
      setSelectedProvider(providerForModel(catalog, hostModel))
    }
  }, [hostModel])

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  // Resolve target profile route once per connection/profile.
  useEffect(() => {
    routeRef.current = null
    if (gateway !== 'open' || (activeConn === connectionId && activeProfile === profile)) return
    routeRef.current = host.profileRoutes().then(routes =>
      routes.find(route => route.connectionId === activeConn && route.profile === activeProfile)
    ).catch(() => undefined)
  }, [gateway, activeConn, activeProfile, connectionId, profile])

  // Fetch authenticated models catalog when popover opens.
  useEffect(() => {
    if (gateway !== 'open') return
    let cancelled = false
    if (seedCat.choices.length === 0) setLoadingModels(true)
    const load = async () => {
      try {
        const revision = selectionRevision.current
        const raw = await requestGateway<RawModelOptions>('model.options', {
          explicit_only: true, ...(sessionId ? { session_id: sessionId } : { profile: activeProfile }),
        })
        if (cancelled) return
        const norm = normalizeCatalog(raw)
        setCatalog(norm)
        onCatalogLoaded?.(norm)
        if (selectionRevision.current !== revision) return
        const curModel = sessionId ? lastSessionModel.current || norm.currentModel : host.state.model.get() || norm.currentModel
        const curProv = providerForModel(norm, curModel)
        if (curModel) setSelectedModel(curModel)
        if (curProv) {
          setSelectedProvider(curProv)
          setFilterProv(prev => (prev && norm.providers.some(p => p.slug === prev) ? prev : curProv))
        } else if (norm.providers[0]) {
          setFilterProv(prev => (prev && norm.providers.some(p => p.slug === prev) ? prev : norm.providers[0].slug))
        }
        setPresets(loadPresets(ctx.storage))
      } catch {
        // Keep fallback state silently when gateway refuses or is busy.
      } finally {
        if (!cancelled) setLoadingModels(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [ctx.storage, gateway, activeConn, activeProfile, connectionId, profile, sessionId])

  // Bind live reasoning effort session when focused on an active session.
  useEffect(() => {
    if (!liveBound || !sessionId || !activeConn) {
      effortCtrl.current = null
      setLiveEffort(emptyEffort)
      return
    }
    const controller = createEffortSession({
      sessionId,
      profile: activeProfile,
      request: async (method, params) => {
        if (host.state.focusedSessionId.get() !== sessionId) throw new Error('Focused session changed')
        return requestGateway(method, params)
      },
      publish: setLiveEffort,
      reportError: error => host.notifyError(error, ctx.i18n.t('effort.error'), { id: 'blueline-effort' }),
    })
    effortCtrl.current = controller
    const belongs = (event: RpcEvent) =>
      event.session_id === sessionId && !event.replayed && (!event.connectionId || event.connectionId === activeConn) &&
      (!event.profile || event.profile === activeProfile)
    const onInfo = ctx.onEvent('session.info', event => {
      if (!belongs(event)) return
      const info = event.payload as { model?: string; provider?: string } | undefined
      if (info?.model) {
        lastSessionModel.current = info.model
        setSelectedModel(info.model)
        if (info.provider) setSelectedProvider(info.provider)
      }
      controller.observe(info)
    })
    const onTurn = ctx.onEvent('message.start', event => { if (belongs(event)) controller.startTurn() })
    const onDone = ctx.onEvent('message.complete', event => { if (belongs(event)) controller.endTurn() })
    void controller.refresh()
    return () => {
      effortCtrl.current = null
      controller.dispose()
      onInfo()
      onTurn()
      onDone()
    }
  }, [ctx, liveBound, sessionId, activeConn, activeProfile])

  const currentEffort: ReportedLevel | null = liveBound ? liveEffort.value : draftEffort

  async function requestGateway<T>(method: string, params: Record<string, unknown>): Promise<T> {
    if (host.state.gateway.get() !== 'open') throw new Error(t('metrics.switchError'))
    if (activeConn === host.state.connectionId.get() && activeProfile === host.state.profile.get()) {
      return host.request<T>(method, params)
    }
    const route = await routeRef.current
    if (!route || route.connectionId !== activeConn || route.profile !== activeProfile) throw new Error(t('metrics.switchError'))
    return host.requestProfile<T>(route, method, params)
  }

  async function switchModelAndEffort(
    model: string,
    provider: string,
    effort?: Level,
    confirmed = false,
    token?: string,
  ) {
    if (switchInFlight.current || switchBusy) return
    drafts.clear()
    switchInFlight.current = true
    setBusySwitch(true)
    selectionRevision.current++
    setStatusNote(t('metrics.switching'))
    setPendingConfirm(null)
    const sessionKey = JSON.stringify([activeConn, activeProfile, sessionId])
    const intent = Symbol()
    latestSwitch.set(sessionKey, intent)
    try {
      if (gateway !== 'open' || host.state.focusedSessionId.get() !== sessionId) throw new Error(t('metrics.switchError'))
      if (!sessionId) {
        if (host.state.focusedStoredSessionId.get() || !activeConn) throw new Error(t('metrics.switchError'))
        drafts.submit(activeConn, activeProfile, { model, provider, effort })
        return
      }
      const current = () => {
        const owner = host.state.focusedSessionOwner.get()
        return latestSwitch.get(sessionKey) === intent && host.state.focusedSessionId.get() === sessionId &&
          (owner?.connectionId ?? host.state.connectionId.get()) === activeConn &&
          (owner?.profile ?? host.state.profile.get() ?? 'default') === activeProfile
      }
      const scope = { session_id: sessionId, profile: activeProfile }
      const ambient = activeConn === connectionId && activeProfile === profile
      const canonical = ambient ? host.getGateway?.()?.sessionWire === 'canonical'
        : (await requestGateway<{ desktop_protocol?: string }>('session.info', scope)
          .catch((error: { code?: number }) => {
            if (error?.code !== -32601) throw error
            return { desktop_protocol: undefined }
          })).desktop_protocol === 'hermes-gateway-v1'
      const result = await applyPick(requestGateway, scope, { model, provider, effort }, canonical, current,
        confirmed ? { token } : undefined)
      if (!current()) return
      if (result.status === 'confirm') {
        setPendingConfirm({ model, provider, effort, token: result.token, message: result.message || t('metrics.confirmExpensive') })
        setStatusNote(null)
        return
      }
      if (result.status === 'switched' || result.status === 'effortPending') {
        setSelectedModel(model)
        if (provider) { setSelectedProvider(provider); setFilterProv(provider) }
      }
      setStatusNote(t('metrics.' + result.status))
      if (effort && result.status !== 'deferred') void effortCtrl.current?.refresh()
    } catch (error) {
      if (latestSwitch.get(sessionKey) !== intent || host.state.focusedSessionId.get() !== sessionId) return
      setStatusNote(t('metrics.switchError'))
      host.notifyError(error, t('metrics.switchError'), { id: 'blueline-model-switch' })
    } finally {
      if (latestSwitch.get(sessionKey) === intent) latestSwitch.delete(sessionKey)
      switchInFlight.current = false
      setBusySwitch(false)
    }
  }

  function handleCommitEffort(level: Level) {
    if (liveBound && effortCtrl.current) {
      void effortCtrl.current.commit(level)
    } else if (!sessionId && !host.state.focusedStoredSessionId.get()) {
      if (host.composer.submit('new', '/reasoning ' + level)) setDraftEffort(level)
      else setStatusNote(t('effort.error'))
    }
  }

  function handleSaveCartridge() {
    const clean = draftName.trim()
    if (!clean || !selectedModel || !selectedProvider) {
      setAdding(false)
      setDraftName('')
      return
    }
    const next = addPreset(presets, {
      name: clean,
      provider: selectedProvider,
      model: selectedModel,
      effort: currentEffort,
    })
    setPresets(next)
    savePresets(ctx.storage, next)
    setAdding(false)
    setDraftName('')
  }

  function handleDeleteCartridge(id: string) {
    const next = removePreset(presets, id)
    setPresets(next)
    savePresets(ctx.storage, next)
  }

  const activeTabProv = filterProv && catalog.providers.some(p => p.slug === filterProv)
    ? filterProv
    : (selectedProvider && catalog.providers.some(p => p.slug === selectedProvider)
      ? selectedProvider
      : (catalog.providers[0]?.slug ?? ''))
  const visibleModels = activeTabProv
    ? catalog.choices.filter(c => c.provider === activeTabProv)
    : catalog.choices

  const activeProvLabel = selectedProvider ? shortProviderLabel(selectedProvider).toUpperCase() : 'MODEL'
  const blinking = settings.motion === 'full'

  return (
    <div className="bl-gb-shell" aria-labelledby={titleId}>
      <div className="bl-gb-top-stripe">
        <span className="bl-gb-led-wrap"><span className="bl-gb-led" aria-hidden="true" />POWER</span>
        <span className="bl-gb-lines" aria-hidden="true" />
        <span id={titleId}>BLUELINE POCKET</span>
      </div>

      <div className="bl-gb-grid">
        {/* Left Cartridge Bay */}
        <div className="bl-gb-bay">
          <div className="bl-gb-bay-head">
            <span>{t('metrics.cartridges')}</span>
            <span>{String(presets.length).padStart(2, '0')}</span>
          </div>
          <div className="bl-gb-carts">
            {presets.length === 0 ? (
              <div className="bl-gb-bay-empty">{t('metrics.emptyCartridges')}</div>
            ) : presets.map(preset => {
              const active = matchesPreset(preset, selectedModel, selectedProvider, currentEffort)
              const lv = selectionIndex(preset.effort)
              return (
                <div key={preset.id} className={'bl-gb-cart' + (active ? ' bl-gb-cart-active' : '')}>
                  <button
                    type="button"
                    className="bl-gb-cart-btn"
                    disabled={switchBusy || gateway !== 'open'}
                    onClick={() => void switchModelAndEffort(preset.model, preset.provider, preset.effort)}>
                    <div className="bl-gb-cart-sticker">
                      <div className="bl-gb-cart-top">
                        <span className="bl-gb-cart-name">{active ? '▶ ' : ''}{preset.name}</span>
                      </div>
                      <div className="bl-gb-cart-sub" title={preset.model}>{preset.model}</div>
                      <div className="bl-gb-cart-lvl">
                        <span className="bl-gb-dots" aria-hidden="true">
                          {[0, 1, 2, 3, 4].map(i => (
                            <i key={i} className={i < lv ? 'bl-gb-dot-on' : undefined} />
                          ))}
                        </span>
                        <span className="bl-gb-cart-badge">{shortStops[lv] ?? 'Med'}</span>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="bl-gb-cart-del"
                    aria-label={t('metrics.deleteCartridge')}
                    title={t('metrics.deleteCartridge')}
                    onClick={() => handleDeleteCartridge(preset.id)}>
                    ×
                  </button>
                </div>
              )
            })}
          </div>
          {adding ? (
            <div className="bl-gb-save-row">
              <input
                ref={inputRef}
                type="text"
                value={draftName}
                maxLength={20}
                placeholder={t('metrics.cartridgePlaceholder')}
                onChange={e => setDraftName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSaveCartridge()
                  if (e.key === 'Escape') { e.stopPropagation(); setAdding(false); setDraftName('') }
                }}
              />
              <button type="button" onClick={handleSaveCartridge}>{t('metrics.saveOk')}</button>
            </div>
          ) : (
            <button
              type="button"
              className="bl-gb-add-btn"
              disabled={!selectedModel || !selectedProvider}
              onClick={() => setAdding(true)}>
              {t('metrics.saveCartridge')}
            </button>
          )}
        </div>

        {/* Right Console: Recessed LCD + Precision Slider */}
        <div className="bl-gb-right">
          <div className="bl-gb-bezel">
            <div className="bl-gb-bezel-top">
              <span>{t('metrics.modelSelect')}</span>
              <span>{draftHere ? t('metrics.' + draftHere.status) : statusNote ?? activeProvLabel}</span>
            </div>
            <div className="bl-gb-lcd">
              {catalog.providers.length > 0 && (
                <div className="bl-gb-lcd-tabs">
                  {catalog.providers.map(p => (
                    <button
                      key={p.slug}
                      type="button"
                      className={'bl-gb-lcd-tab' + (activeTabProv === p.slug ? ' bl-gb-lcd-tab-on' : '')}
                      onClick={() => setFilterProv(p.slug)}>
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {pendingConfirm ? (
                <div className="bl-gb-confirm">
                  <p>{pendingConfirm.message}</p>
                  <div className="bl-gb-confirm-actions">
                    <button
                      type="button"
                      className="bl-gb-confirm-yes"
                      disabled={switchBusy || gateway !== 'open'}
                      onClick={() => void switchModelAndEffort(pendingConfirm.model, pendingConfirm.provider, pendingConfirm.effort, true, pendingConfirm.token)}>
                      {t('metrics.confirmYes')}
                    </button>
                    <button
                      type="button"
                      className="bl-gb-confirm-no"
                      onClick={() => setPendingConfirm(null)}>
                      {t('metrics.confirmNo')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bl-gb-lcd-list">
                  {loadingModels && visibleModels.length === 0 ? (
                    <div className="bl-gb-lcd-empty">{t('metrics.loadingModels')}</div>
                  ) : visibleModels.length === 0 ? (
                    <div className="bl-gb-lcd-empty">{selectedModel || t('metrics.noModels')}</div>
                  ) : visibleModels.map(item => {
                    const isActive = item.model === selectedModel && (!selectedProvider || item.provider === selectedProvider)
                    return (
                      <button
                        key={item.provider + '::' + item.model}
                        type="button"
                        className={'bl-gb-lcd-row' + (isActive ? ' bl-gb-lcd-row-on' : '')}
                        disabled={switchBusy || gateway !== 'open'}
                        onClick={() => void switchModelAndEffort(item.model, item.provider)}>
                        <span className="bl-gb-lcd-name" title={item.model}>
                          <span className={isActive && blinking ? 'bl-gb-blink' : undefined}>{isActive ? '▶ ' : '  '}</span>
                          {item.model}
                        </span>
                        <small>{item.provLabel}</small>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <PocketSlider
            value={currentEffort}
            wire={liveBound ? liveEffort.wire : ''}
            saving={switchBusy}
            deferred={liveBound ? liveEffort.deferred : false}
            editable={gateway === 'open'}
            onCommit={handleCommitEffort}
            onRefresh={() => void effortCtrl.current?.refresh()}
          />
        </div>
      </div>

      <div className="bl-gb-footer">
        <span>{t('metrics.consoleHint')}</span>
        <span className="bl-gb-speaker" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      </div>
    </div>
  )
}
