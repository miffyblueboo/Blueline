import {
  Popover, PopoverContent, PopoverTrigger, STATUSBAR_AREAS, host,
  usePluginI18n, useTheme, useValue, type PluginContext,
} from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { PLUGIN_ID } from '../../shared/i18n'
import { radius } from '../../shared/radius'
import { QuotaCard } from './card'
import type { QuotaStore } from './store'
import { quotaCSS } from './style'
import { ringTone, type QuotaAccount } from './types'

function pillReading(account: QuotaAccount, t: ReturnType<typeof usePluginI18n>): string {
  if (typeof account.remainingPercent === 'number') {
    return `${t('quota.remaining')} ${Math.round(account.remainingPercent)}%`
  }
  if (account.balance) return account.balance
  if (account.plan && account.plan.toLowerCase() === 'free') return t('quota.freeTier')
  return t('quota.apiKey')
}

function pillDotClass(account: QuotaAccount): string {
  if (account.status === 'configured') return 'bl-quota-dot bl-quota-dot-muted'
  const tone = ringTone(account.usedPercent, account.status)
  if (tone === 'danger') return 'bl-quota-dot bl-quota-dot-danger'
  if (tone === 'warn') return 'bl-quota-dot bl-quota-dot-warn'
  return 'bl-quota-dot'
}

function QuotaStatusbarSlot({ store }: { store: QuotaStore }) {
  const t = usePluginI18n(PLUGIN_ID)
  const { renderedMode } = useTheme()
  const gateway = useValue(host.state.gateway)
  const owner = useValue(host.state.focusedSessionOwner)
  const { snapshot, loading, selectedId } = useValue(store.state)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (gateway === 'open') {
      void store.ensure({ connectionId: owner?.connectionId, profile: owner?.profile })
    }
  }, [store, gateway, owner?.connectionId, owner?.profile])

  const accounts = snapshot?.accounts ?? []
  const current = accounts.find(a => a.id === selectedId) ?? accounts[0] ?? null
  if (!current && !loading) return null

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (next && gateway === 'open') {
      void store.ensure({ connectionId: owner?.connectionId, profile: owner?.profile })
    }
  }

  const onRefresh = () => {
    void store.ensure({ force: true, connectionId: owner?.connectionId, profile: owner?.profile })
  }

  return (
    <span className="bl-quota-statusbar">
      <style>{quotaCSS}</style>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="bl-quota-pill"
            title={t('quota.statusbarTip')}
            aria-label={current ? `${current.shortLabel} · ${pillReading(current, t)}` : t('quota.title')}
          >
            <span className={current ? pillDotClass(current) : 'bl-quota-dot bl-quota-dot-muted'} aria-hidden="true" />
            <span>{current ? current.shortLabel : t('quota.title')}</span>
            {current && <>
              <span className="bl-quota-pill-sep" aria-hidden="true">·</span>
              <span>{pillReading(current, t)}</span>
            </>}
          </button>
        </PopoverTrigger>
        {open && (
          <PopoverContent
            className="bl-quota-popover"
            variant="menu"
            side="top"
            align="end"
            sideOffset={8}
            collisionPadding={8}
            style={{
              width: 'min(308px, calc(100vw - 16px))',
              boxSizing: 'border-box',
              padding: 12,
              borderRadius: radius.card,
              border: '1px solid var(--dt-border)',
              background: renderedMode === 'dark' ? '#1A1B1F' : '#FBFAF7',
              backdropFilter: 'none',
              boxShadow: '0 10px 28px rgba(0,0,0,.14)',
            }}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                setOpen(false)
              }
            }}
          >
            <QuotaCard store={store} compact onRefresh={onRefresh} />
          </PopoverContent>
        )}
      </Popover>
    </span>
  )
}

export function registerQuotaStatusbar(ctx: PluginContext, store: QuotaStore) {
  ctx.register({
    id: 'quota',
    area: STATUSBAR_AREAS.right,
    order: 85,
    render: () => <QuotaStatusbarSlot store={store} />,
  })
}
