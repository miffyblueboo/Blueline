import { Popover, PopoverContent, PopoverTrigger, STATUSBAR_AREAS, host, usePluginI18n, useValue, type PluginContext } from '@hermes/plugin-sdk'
import { useEffect, useState, type CSSProperties } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import type { QuotaStore } from './index'
import { quotaCSS } from './style'
import { formatResetLabel, ringTone, type QuotaAccount } from './types'

const RING_R = 22
const RING_C = 2 * Math.PI * RING_R

const toneColor = (tone: ReturnType<typeof ringTone>) =>
  tone === 'danger' ? 'var(--bl-quota-danger)' : tone === 'warn' ? 'var(--bl-quota-warn)' : 'var(--bl-quota-blue)'

function compactBalance(raw: string): string {
  const m = raw.match(/^([¥$€£]?)(\d+(?:\.\d+)?)$/)
  if (!m) return raw.slice(0, 7)
  const num = Number(m[2])
  if (!Number.isFinite(num)) return raw.slice(0, 7)
  return m[1] + (num >= 100 ? Math.round(num) : Number.isInteger(num) ? num : num.toFixed(2))
}

function tabMetric(a: QuotaAccount): string | null {
  if (typeof a.remainingPercent === 'number') return `${Math.round(a.remainingPercent)}%`
  if (a.balance) return compactBalance(a.balance)
  return a.plan?.toLowerCase() === 'free' ? 'Free' : null
}

function dotClass(a: QuotaAccount): string {
  if (a.status === 'configured') return 'bl-quota-dot bl-quota-dot-muted'
  const tone = ringTone(a.usedPercent, a.status)
  return tone === 'normal' ? 'bl-quota-dot' : `bl-quota-dot bl-quota-dot-${tone}`
}

function sourceBadge(a: QuotaAccount, t: ReturnType<typeof usePluginI18n>) {
  if (a.source === 'magpie') return { text: 'Magpie', muted: false }
  if (a.plan) return { text: a.plan, muted: a.status === 'configured' }
  return { text: a.source === 'apikey' ? t('quota.apiKey') : 'Hermes', muted: a.status === 'configured' }
}

function selectAccount(accounts: QuotaAccount[], selectedId: string | null) {
  return accounts.find(a => a.id === selectedId) ?? accounts[0] ?? null
}

function AccountHeader({ account, badge, className }: { account: QuotaAccount; badge: { text: string; muted: boolean } | null; className: string }) {
  return (
    <div className={className}>
      <span className="bl-quota-name" title={account.name}>{account.name}</span>
      {badge && <span className={'bl-quota-badge' + (badge.muted ? ' bl-quota-badge-muted' : '')}>{badge.text}</span>}
    </div>
  )
}

function BalanceLedger({ account, badge, detail, resetLabel }: {
  account: QuotaAccount; badge: { text: string; muted: boolean } | null; detail: string | null; resetLabel: string | null
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const raw = (account.balance || '').trim()
  const m = raw.match(/^([¥$€£]?)(\d+)(\.\d+)?$/)
  const [sym, whole, frac] = m ? [m[1] || '', m[2] || '', m[3] || ''] : ['', raw, '']
  const subText = resetLabel || detail || t('quota.balance')
  return (
    <div className="bl-quota-ledger">
      <AccountHeader account={account} badge={badge} className="bl-quota-ledger-top" />
      <div className="bl-quota-ledger-amount-row">
        <span className="bl-quota-ledger-amount" aria-label={account.balance || undefined}>
          {sym && <span className="bl-quota-ledger-sym">{sym}</span>}
          <span className="bl-quota-ledger-int">{whole}</span>
          {frac && <span className="bl-quota-ledger-frac">{frac}</span>}
        </span>
        <span className="bl-quota-ledger-sub" title={subText}>{subText}</span>
      </div>
    </div>
  )
}

function Ring({ account }: { account: QuotaAccount }) {
  const t = usePluginI18n(PLUGIN_ID)
  const pct = Math.max(0, Math.min(100, account.remainingPercent ?? 0))
  const tone = ringTone(account.usedPercent, account.status)
  return (
    <div className="bl-quota-ring-wrap" style={{ '--bl-quota-tone': toneColor(tone) } as CSSProperties}>
      <svg className="bl-quota-ring" viewBox="0 0 56 56" aria-hidden="true">
        <circle className="bl-quota-ring-track" cx="28" cy="28" r={RING_R} />
        <circle className="bl-quota-ring-arc" cx="28" cy="28" r={RING_R}
          strokeDasharray={RING_C.toFixed(2)} strokeDashoffset={(RING_C * (1 - pct / 100)).toFixed(2)} />
      </svg>
      <div className="bl-quota-ring-center">
        <span className="bl-quota-ring-val">{`${Math.round(pct)}%`}</span>
        <span className="bl-quota-ring-cap">{account.status === 'limited' ? t('quota.limited') : t('quota.remaining')}</span>
      </div>
    </div>
  )
}

export function QuotaCard({ store, idx, compact, onRefresh }: {
  store: QuotaStore; idx?: string; compact?: boolean; onRefresh?: () => void
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const { snapshot, loading, selectedId } = useValue(store.state)
  const accounts = snapshot?.accounts ?? []
  const selected = selectAccount(accounts, selectedId)
  const resetLabel = selected ? formatResetLabel(selected.resetsAt, Date.now(), t) : null
  const badge = selected ? sourceBadge(selected, t) : null
  const showDetail = selected?.detail || (selected?.status === 'configured' ? t('quota.configured') : null)
  const hasPct = typeof selected?.remainingPercent === 'number'

  return (
    <div className={'bl-quota' + (compact ? '' : ' bl-quota-card')}>
      <style>{quotaCSS}</style>
      <div className="bl-quota-head">
        <span className="bl-quota-title">{t('quota.title')}</span>
        <div className="bl-quota-head-right">
          {idx && <span className="bl-quota-idx">{idx}</span>}
          {!idx && accounts.length > 1 && <span className="bl-quota-idx">{t('quota.accounts', String(accounts.length))}</span>}
          <button type="button" className={'bl-quota-refresh' + (loading ? ' bl-quota-refresh-spin' : '')}
            onClick={() => (onRefresh ? onRefresh() : void store.ensure({ force: true }))}
            aria-label={t('quota.refresh')} title={t('quota.refresh')}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.4-3.7" /><path d="M13.5 2.5v2.8h-2.8" />
            </svg>
          </button>
        </div>
      </div>

      {loading && !selected ? (
        <div className="bl-quota-skeleton" aria-busy="true">
          <span className="bl-quota-skel-ring" aria-hidden="true" />
          <div className="bl-quota-skel-lines">
            <span className="bl-quota-skel-bar" style={{ width: '74%' }} />
            <span className="bl-quota-skel-bar" style={{ width: '56%' }} />
            <span className="bl-quota-skel-bar" style={{ width: '64%' }} />
          </div>
        </div>
      ) : !selected ? (
        <div className="bl-quota-empty">{t('quota.empty')}</div>
      ) : <>
        {!hasPct && selected.balance ? (
          <BalanceLedger account={selected} badge={badge} detail={showDetail} resetLabel={resetLabel} />
        ) : (
          <div className="bl-quota-main">
            {hasPct ? <Ring account={selected} /> : (
              <div className="bl-quota-plate-icon" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {selected.plan?.toLowerCase() === 'free'
                    ? <path d="M9 2.2 10.6 6.8 15.2 8.4 10.6 10 9 14.6 7.4 10 2.8 8.4 7.4 6.8Z" />
                    : <><circle cx="6.5" cy="9" r="3" /><path d="M9.5 9H15.5M13 9v2.4M15.2 9v1.8" /></>}
                </svg>
              </div>
            )}
            <div className="bl-quota-body">
              <AccountHeader account={selected} badge={badge} className="bl-quota-name-row" />
              {showDetail && <div className="bl-quota-detail" title={showDetail}>{showDetail}</div>}
              {hasPct && (
                <div className="bl-quota-meta">
                  {resetLabel && <span>{resetLabel}</span>}
                  {resetLabel && selected.balance && <span aria-hidden="true">·</span>}
                  {selected.balance && <span className="bl-quota-balance">{selected.balance}</span>}
                  {!resetLabel && !selected.balance && selected.accountLabel && <span>{selected.accountLabel}</span>}
                </div>
              )}
            </div>
          </div>
        )}

        {accounts.length > 1 && (
          <div className="bl-quota-tabs" role="tablist" aria-label={t('quota.title')}>
            {accounts.map(acc => {
              const active = acc.id === selected.id
              const metric = tabMetric(acc)
              return (
                <button key={acc.id} type="button" role="tab" aria-selected={active}
                  className={'bl-quota-tab' + (active ? ' bl-quota-tab-selected' : '')}
                  title={acc.name + (acc.detail ? ' · ' + acc.detail : '')}
                  onClick={() => store.select(acc.id)}>
                  <span className={dotClass(acc)} aria-hidden="true" />
                  <span className="bl-quota-tab-label">{acc.shortLabel}</span>
                  {metric && <span className="bl-quota-tab-metric">{metric}</span>}
                </button>
              )
            })}
          </div>
        )}
      </>}
    </div>
  )
}

function pillReading(a: QuotaAccount, t: ReturnType<typeof usePluginI18n>): string {
  if (typeof a.remainingPercent === 'number') return `${t('quota.remaining')} ${Math.round(a.remainingPercent)}%`
  if (a.balance) return a.balance
  return a.plan?.toLowerCase() === 'free' ? t('quota.freeTier') : t('quota.apiKey')
}

function QuotaStatusbarSlot({ store }: { store: QuotaStore }) {
  const t = usePluginI18n(PLUGIN_ID)
  const gateway = useValue(host.state.gateway)
  const owner = useValue(host.state.focusedSessionOwner)
  const { snapshot, loading, selectedId } = useValue(store.state)
  const [open, setOpen] = useState(false)
  const route = { connectionId: owner?.connectionId, profile: owner?.profile }

  useEffect(() => {
    if (gateway === 'open') void store.ensure(route)
  }, [store, gateway, owner?.connectionId, owner?.profile])

  const current = selectAccount(snapshot?.accounts ?? [], selectedId)
  if (!current && !loading) return null

  return (
    <span className="bl-quota-statusbar">
      <style>{quotaCSS}</style>
      <Popover open={open} onOpenChange={next => { setOpen(next); if (next && gateway === 'open') void store.ensure(route) }}>
        <PopoverTrigger asChild>
          <button type="button" className="bl-quota-pill" title={t('quota.statusbarTip')}
            aria-label={current ? `${current.shortLabel} · ${pillReading(current, t)}` : t('quota.title')}>
            <span className={current ? dotClass(current) : 'bl-quota-dot bl-quota-dot-muted'} aria-hidden="true" />
            <span>{current ? current.shortLabel : t('quota.title')}</span>
            {current && <><span className="bl-quota-pill-sep" aria-hidden="true">·</span><span>{pillReading(current, t)}</span></>}
          </button>
        </PopoverTrigger>
        {open && (
          <PopoverContent className="bl-quota-popover" variant="menu" side="top" align="end" sideOffset={8} collisionPadding={8}
            onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }}>
            <QuotaCard store={store} compact onRefresh={() => void store.ensure({ force: true, ...route })} />
          </PopoverContent>
        )}
      </Popover>
    </span>
  )
}

export function registerQuotaStatusbar(ctx: PluginContext, store: QuotaStore) {
  ctx.register({ id: 'quota', area: STATUSBAR_AREAS.right, order: 85, render: () => <QuotaStatusbarSlot store={store} /> })
}
