import { usePluginI18n, useValue } from '@hermes/plugin-sdk'
import type { CSSProperties } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import type { QuotaStore } from './store'
import { quotaCSS } from './style'
import { formatResetLabel, ringTone, type QuotaAccount } from './types'

const RING_RADIUS = 22
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function toneColor(tone: ReturnType<typeof ringTone>): string {
  if (tone === 'danger') return 'var(--bl-quota-danger)'
  if (tone === 'warn') return 'var(--bl-quota-warn)'
  return 'var(--bl-quota-blue)'
}

function compactBalance(raw: string): string {
  const m = raw.match(/^([¥$€£]?)(\d+(?:\.\d+)?)$/)
  if (!m) return raw.slice(0, 7)
  const [, sym, digits] = m
  const num = Number(digits)
  if (!Number.isFinite(num)) return raw.slice(0, 7)
  if (num >= 100) return `${sym}${Math.round(num)}`
  if (Number.isInteger(num)) return `${sym}${num}`
  return `${sym}${num.toFixed(2)}`
}

function tabMetric(account: QuotaAccount): string | null {
  if (typeof account.remainingPercent === 'number') return `${Math.round(account.remainingPercent)}%`
  if (account.balance) return compactBalance(account.balance)
  if (account.plan && account.plan.toLowerCase() === 'free') return 'Free'
  return null
}

function dotClass(account: QuotaAccount): string {
  if (account.status === 'configured') return 'bl-quota-dot bl-quota-dot-muted'
  const tone = ringTone(account.usedPercent, account.status)
  if (tone === 'danger') return 'bl-quota-dot bl-quota-dot-danger'
  if (tone === 'warn') return 'bl-quota-dot bl-quota-dot-warn'
  return 'bl-quota-dot'
}

function sourceBadge(account: QuotaAccount, t: ReturnType<typeof usePluginI18n>): { text: string; muted: boolean } {
  if (account.source === 'magpie') return { text: 'Magpie', muted: false }
  if (account.plan) return { text: account.plan, muted: account.status === 'configured' }
  return { text: account.source === 'apikey' ? t('quota.apiKey') : 'Hermes', muted: account.status === 'configured' }
}

function splitBalanceParts(raw: string): { sym: string; whole: string; frac: string } {
  const m = raw.trim().match(/^([¥$€£]?)(\d+)(\.\d+)?$/)
  if (!m) return { sym: '', whole: raw.trim(), frac: '' }
  return { sym: m[1] || '', whole: m[2] || '', frac: m[3] || '' }
}

function BalanceLedger({ account, badge, detail, resetLabel }: {
  account: QuotaAccount
  badge: { text: string; muted: boolean } | null
  detail: string | null
  resetLabel: string | null
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const parts = splitBalanceParts(account.balance || '')
  const subText = resetLabel || detail || t('quota.balance')
  return (
    <div className="bl-quota-ledger">
      <div className="bl-quota-ledger-top">
        <span className="bl-quota-name" title={account.name}>{account.name}</span>
        {badge && (
          <span className={'bl-quota-badge' + (badge.muted ? ' bl-quota-badge-muted' : '')}>
            {badge.text}
          </span>
        )}
      </div>
      <div className="bl-quota-ledger-amount-row">
        <span className="bl-quota-ledger-amount" aria-label={account.balance || undefined}>
          {parts.sym && <span className="bl-quota-ledger-sym">{parts.sym}</span>}
          <span className="bl-quota-ledger-int">{parts.whole}</span>
          {parts.frac && <span className="bl-quota-ledger-frac">{parts.frac}</span>}
        </span>
        <span className="bl-quota-ledger-sub" title={subText}>{subText}</span>
      </div>
    </div>
  )
}

function KeyplateIcon({ account }: { account: QuotaAccount }) {
  if (account.plan && account.plan.toLowerCase() === 'free') {
    return (
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 2.2 10.6 6.8 15.2 8.4 10.6 10 9 14.6 7.4 10 2.8 8.4 7.4 6.8Z" />
      </svg>
    )
  }
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6.5" cy="9" r="3" />
      <path d="M9.5 9H15.5M13 9v2.4M15.2 9v1.8" />
    </svg>
  )
}

function Ring({ account }: { account: QuotaAccount }) {
  const t = usePluginI18n(PLUGIN_ID)
  const pct = Math.max(0, Math.min(100, account.remainingPercent ?? 0))
  const tone = ringTone(account.usedPercent, account.status)
  const offset = RING_CIRCUMFERENCE * (1 - pct / 100)
  const primary = `${Math.round(pct)}%`
  const caption = account.status === 'limited' ? t('quota.limited') : t('quota.remaining')

  return (
    <div className="bl-quota-ring-wrap" style={{ '--bl-quota-tone': toneColor(tone) } as CSSProperties}>
      <svg className="bl-quota-ring" viewBox="0 0 56 56" aria-hidden="true">
        <circle className="bl-quota-ring-track" cx="28" cy="28" r={RING_RADIUS} />
        <circle
          className="bl-quota-ring-arc"
          cx="28" cy="28" r={RING_RADIUS}
          strokeDasharray={RING_CIRCUMFERENCE.toFixed(2)}
          strokeDashoffset={offset.toFixed(2)}
        />
      </svg>
      <div className="bl-quota-ring-center">
        <span className="bl-quota-ring-val">{primary}</span>
        <span className="bl-quota-ring-cap">{caption}</span>
      </div>
    </div>
  )
}

export function QuotaCard({ store, idx, compact, onRefresh }: {
  store: QuotaStore
  idx?: string
  compact?: boolean
  onRefresh?: () => void
}) {
  const t = usePluginI18n(PLUGIN_ID)
  const { snapshot, loading, selectedId } = useValue(store.state)
  const accounts = snapshot?.accounts ?? []
  const selected = accounts.find(a => a.id === selectedId) ?? accounts[0] ?? null
  const handleRefresh = () => {
    if (onRefresh) onRefresh()
    else void store.ensure({ force: true })
  }

  const resetLabel = selected ? formatResetLabel(selected.resetsAt, Date.now(), t) : null
  const badge = selected ? sourceBadge(selected, t) : null
  const showDetail = selected?.detail || (selected?.status === 'configured' ? t('quota.configured') : null)

  return (
    <div className={'bl-quota' + (compact ? '' : ' bl-quota-card')}>
      <style>{quotaCSS}</style>
      <div className="bl-quota-head">
        <span className="bl-quota-title">{t('quota.title')}</span>
        <div className="bl-quota-head-right">
          {idx && <span className="bl-quota-idx">{idx}</span>}
          {!idx && accounts.length > 1 && <span className="bl-quota-idx">{t('quota.accounts', String(accounts.length))}</span>}
          <button
            type="button"
            className={'bl-quota-refresh' + (loading ? ' bl-quota-refresh-spin' : '')}
            onClick={handleRefresh}
            aria-label={t('quota.refresh')}
            title={t('quota.refresh')}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.4-3.7" />
              <path d="M13.5 2.5v2.8h-2.8" />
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
        {typeof selected.remainingPercent === 'number' ? (
          <div className="bl-quota-main">
            <Ring account={selected} />
            <div className="bl-quota-body">
              <div className="bl-quota-name-row">
                <span className="bl-quota-name" title={selected.name}>{selected.name}</span>
                {badge && (
                  <span className={'bl-quota-badge' + (badge.muted ? ' bl-quota-badge-muted' : '')}>
                    {badge.text}
                  </span>
                )}
              </div>
              {showDetail && <div className="bl-quota-detail" title={showDetail}>{showDetail}</div>}
              <div className="bl-quota-meta">
                {resetLabel && <span>{resetLabel}</span>}
                {resetLabel && selected.balance && <span aria-hidden="true">·</span>}
                {selected.balance && <span className="bl-quota-balance">{selected.balance}</span>}
                {!resetLabel && !selected.balance && selected.accountLabel && <span>{selected.accountLabel}</span>}
              </div>
            </div>
          </div>
        ) : selected.balance ? (
          <BalanceLedger account={selected} badge={badge} detail={showDetail} resetLabel={resetLabel} />
        ) : (
          <div className="bl-quota-main">
            <div className="bl-quota-plate-icon" aria-hidden="true">
              <KeyplateIcon account={selected} />
            </div>
            <div className="bl-quota-body">
              <div className="bl-quota-name-row">
                <span className="bl-quota-name" title={selected.name}>{selected.name}</span>
                {badge && (
                  <span className={'bl-quota-badge' + (badge.muted ? ' bl-quota-badge-muted' : '')}>
                    {badge.text}
                  </span>
                )}
              </div>
              {showDetail && <div className="bl-quota-detail" title={showDetail}>{showDetail}</div>}
            </div>
          </div>
        )}

        {accounts.length > 1 && (
          <div className="bl-quota-tabs" role="tablist" aria-label={t('quota.title')}>
            {accounts.map(acc => {
              const active = acc.id === selected.id
              const metric = tabMetric(acc)
              return (
                <button
                  key={acc.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={'bl-quota-tab' + (active ? ' bl-quota-tab-selected' : '')}
                  title={acc.name + (acc.detail ? ' · ' + acc.detail : '')}
                  onClick={() => store.select(acc.id)}
                >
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
