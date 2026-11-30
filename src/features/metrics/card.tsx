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
  removePreset, savePresets, shortProviderLabel,
  type ModelPreset, type NormalizedCatalog, type RawModelOptions,
} from './presets'

export type PendingDraftPreset = {
  connectionId: string
  profile: string
  model: string
  provider: string
  effort: Level
}

type ModelSwitchResult = {
  ok?: boolean
  deferred?: boolean
  confirm_required?: boolean
  confirm_message?: string
  model?: string
}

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
  ctx, settings, titleId, initialCatalog, onCatalogLoaded, pendingDraft, onDraftPreset,
}: {
  ctx: PluginContext
  settings: SettingsValues
  titleId: string
  initialCatalog?: NormalizedCatalog
  onCatalogLoaded?: (catalog: NormalizedCatalog) => void
  pendingDraft: PendingDraftPreset | null
  onDraftPreset: (draft: PendingDraftPreset | null) => void
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const hostModel = useValue(host.state.model)
  const sessionId = useValue(host.state.focusedSessionId)
  const owner = useValue(host.state.focusedSessionOwner)
  const connectionId = useValue(host.state.connectionId)
  const profile = useValue(host.state.profile) || 'default'
  const gateway = useValue(host.state.gateway)

  const activeConn = owner?.connectionId ?? connectionId
  const activeProfile = owner?.profile ?? profile
  const liveBound = Boolean(sessionId && activeConn && gateway === 'open')

  const seedCat = initialCatalog ?? normalizeCatalog(null)
  const seedProv = seedCat.currentProvider
    || seedCat.choices.find(c => c.model === (hostModel || seedCat.currentModel))?.provider
    || seedCat.providers[0]?.slug
    || ''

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
    model: string; provider: string; effort?: Level; message: string
  } | null>(null)

  // Effort controller (live session) + draft fallback (new tab before first turn).
  const [liveEffort, setLiveEffort] = useState<EffortState>(emptyEffort)
  const [draftEffort, setDraftEffort] = useState<Level>(() => pendingDraft?.effort ?? 'high')
  const effortCtrl = useRef<ReturnType<typeof createEffortSession> | null>(null)
  const routeRef = useRef<Promise<PluginProfileRoute | undefined> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (hostModel) setSelectedModel(hostModel)
  }, [hostModel])

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  // Resolve target profile route once per connection/profile.
  useEffect(() => {
    if (gateway !== 'open' || typeof host.profileRoutes !== 'function') {
      routeRef.current = null
      return
    }
    routeRef.current = host.profileRoutes().then(routes => {
      if (!Array.isArray(routes) || routes.length === 0) return undefined
      if (activeConn && activeProfile) {
        const exact = routes.find(r => r.connectionId === activeConn && r.profile === activeProfile)
        if (exact) return exact
      }
      return routes[0]
    }).catch(() => undefined)
  }, [gateway, activeConn, activeProfile])

  // Fetch authenticated models catalog when popover opens.
  useEffect(() => {
    if (gateway !== 'open') return
    let cancelled = false
    if (seedCat.choices.length === 0) setLoadingModels(true)
    const load = async () => {
      try {
        const route = await routeRef.current
        const params: Record<string, unknown> = { profile: activeProfile }
        if (sessionId) params.session_id = sessionId
        const raw = route && typeof host.requestProfile === 'function'
          ? await host.requestProfile<RawModelOptions>(route, 'model.options', params)
          : await host.request<RawModelOptions>('model.options', params)
        if (cancelled) return
        const norm = normalizeCatalog(raw)
        setCatalog(norm)
        onCatalogLoaded?.(norm)
        const curModel = hostModel || norm.currentModel
        const curProv = norm.currentProvider
          || norm.choices.find(c => c.model === curModel)?.provider
          || norm.providers[0]?.slug
          || ''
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
  }, [ctx.storage, gateway, activeProfile, sessionId, hostModel])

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
        const route = await routeRef.current
        if (!route || host.state.focusedSessionId.get() !== sessionId || host.state.gateway.get() !== 'open') {
          return Promise.reject(new Error('Focused session changed'))
        }
        return host.requestProfile(route, method, params)
      },
      publish: setLiveEffort,
      reportError: error => host.notifyError(error, ctx.i18n.t('effort.error'), { id: 'blueline-effort' }),
    })
    effortCtrl.current = controller
    const belongs = (event: RpcEvent) =>
      event.session_id === sessionId && !event.replayed && (!event.connectionId || event.connectionId === activeConn)
    const onInfo = ctx.onEvent('session.info', event => { if (belongs(event)) controller.observe(event.payload) })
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
    const route = await routeRef.current
    if (route && typeof host.requestProfile === 'function') {
      return host.requestProfile<T>(route, method, params)
    }
    return host.request<T>(method, params)
  }

  async function switchModelAndEffort(
    model: string,
    provider: string,
    effort?: Level,
    confirmExpensive = false,
  ) {
    if (gateway !== 'open' || busySwitch) return
    setBusySwitch(true)
    setStatusNote(null)
    setPendingConfirm(null)
    try {
      const sameModel = model === selectedModel && (!provider || provider === selectedProvider)
      if (!sameModel) {
        if (liveBound && sessionId) {
          const val = provider ? `${model} --provider ${provider} --session` : `${model} --session`
          const res = await requestGateway<ModelSwitchResult>('config.set', {
            session_id: sessionId,
            profile: activeProfile,
            key: 'model',
            value: val,
            ...(confirmExpensive ? { confirm_expensive_model: true } : {}),
          })
          if (res?.confirm_required) {
            setPendingConfirm({
              model, provider, effort,
              message: res.confirm_message?.trim() || t('metrics.confirmExpensive'),
            })
            return
          }
          setSelectedModel(model)
          if (provider) {
            setSelectedProvider(provider)
            setFilterProv(provider)
          }
          setStatusNote(res?.deferred ? t('metrics.deferred') : t('metrics.switched'))
        } else {
          const res = await requestGateway<ModelSwitchResult>('profiles.configure', {
            name: activeProfile,
            model,
            ...(provider ? { provider } : {}),
            ...(confirmExpensive ? { confirm_expensive_model: true } : {}),
          })
          if (res?.confirm_required) {
            setPendingConfirm({
              model, provider, effort,
              message: res.confirm_message?.trim() || t('metrics.confirmExpensive'),
            })
            return
          }
          setSelectedModel(model)
          if (provider) {
            setSelectedProvider(provider)
            setFilterProv(provider)
          }
          setStatusNote(t('metrics.draftSaved'))
        }
      }

      if (effort) {
        if (liveBound && effortCtrl.current) {
          await effortCtrl.current.commit(effort)
          if (sameModel) setStatusNote(t('metrics.switched'))
        } else {
          setDraftEffort(effort)
          if (activeConn) {
            onDraftPreset({ connectionId: activeConn, profile: activeProfile, model, provider, effort })
          }
          if (sameModel) setStatusNote(t('metrics.draftSaved'))
        }
      } else if (!liveBound && activeConn) {
        onDraftPreset({ connectionId: activeConn, profile: activeProfile, model, provider, effort: draftEffort })
      }
    } catch (error) {
      host.notifyError(error, t('metrics.switchError'), { id: 'blueline-model-switch' })
    } finally {
      setBusySwitch(false)
    }
  }

  function handleCommitEffort(level: Level) {
    if (liveBound && effortCtrl.current) {
      void effortCtrl.current.commit(level)
    } else {
      setDraftEffort(level)
      if (activeConn && selectedModel) {
        onDraftPreset({
          connectionId: activeConn,
          profile: activeProfile,
          model: selectedModel,
          provider: selectedProvider,
          effort: level,
        })
      }
    }
  }

  function handleSaveCartridge() {
    const clean = draftName.trim()
    if (!clean || !selectedModel) {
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
                    disabled={busySwitch}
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
              disabled={!selectedModel}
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
              <span>{statusNote ?? activeProvLabel}</span>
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
                      disabled={busySwitch}
                      onClick={() => void switchModelAndEffort(pendingConfirm.model, pendingConfirm.provider, pendingConfirm.effort, true)}>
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
                        disabled={busySwitch}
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
            saving={liveBound ? liveEffort.saving : busySwitch}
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
