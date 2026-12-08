import {
  Button, Input, ListRow, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, ToggleRow,
  atom, usePluginI18n, useValue, type PluginContext, type PluginTranslate,
} from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { PLUGIN_ID, PLUGIN_NAME } from '../shared/i18n'
import { radius } from '../shared/radius'
import type { Settings } from '../shared/settings'
import { readingWidths } from '../theme/chat-style'
import { restoreDefaults } from './reset'

export { settingsMessages } from './messages'

declare const BLUELINE_VERSION: string

const thresholdOptions = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95]
const gainOptions = [0.5, 1, 1.5, 2]

type Props = { settings: Settings }

function Choice<Value extends string>({ title, description, options, value, onChange }: {
  title: string
  description?: string
  options: readonly { id: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}) {
  return <ListRow title={title} description={description} action={
    <div role="group" aria-label={title}>
      <SegmentedControl options={options} value={value} onChange={onChange} />
    </div>
  } />
}

function NumericChoice({ label, value, options, disabled, format, onChange }: {
  label: string
  value: number
  options: readonly number[]
  disabled: boolean
  format: (value: number) => string
  onChange: (value: number) => void
}) {
  // Old preferences can contain a valid value between the new fixed steps.
  const visibleOptions = options.includes(value) ? options : [...options, value].sort((a, b) => a - b)
  return <ListRow title={label} action={
    <Select value={String(value)} disabled={disabled} onValueChange={selected => {
      const candidate = Number(selected)
      if (visibleOptions.includes(candidate)) onChange(candidate)
    }}>
      <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>
        {visibleOptions.map(option => <SelectItem key={option} value={String(option)}>{format(option)}</SelectItem>)}
      </SelectContent>
    </Select>
  } />
}

function choices<const Value extends string>(t: PluginTranslate, ...ids: Value[]) {
  return ids.map(id => ({ id, label: t('settings.' + id) }))
}

function Appearance({ settings }: Props) {
  const t = usePluginI18n(PLUGIN_ID)
  const { decor, motion, 'layout.width': width } = useValue(settings.state)
  return <section aria-label={t('settings.appearance')}>
    <Choice title={t('settings.decor')} value={decor} options={[
      { id: 'off', label: t('settings.none') },
      ...choices(t, 'faint', 'standard'),
    ]} onChange={value => settings.set('decor', value)} />
    <Choice title={t('settings.motion')} description={t('settings.systemMotion')}
      value={motion} options={choices(t, 'full', 'reduced', 'off')} onChange={value => settings.set('motion', value)} />
    <Choice title={t('settings.width')} value={width}
      options={choices(t, 'compact', 'comfortable', 'roomy').map(option => ({
        ...option, label: option.label + ' · ' + readingWidths[option.id] + ' px',
      }))}
      onChange={value => settings.set('layout.width', value)} />
    <ListRow title={t('settings.theme')} description={t('settings.themeHint')} />
  </section>
}

function CompanionName({ settings, name, label }: Props & { name: string; label: string }) {
  const [draft, setDraft] = useState(name)
  useEffect(() => setDraft(name), [name])
  return <ListRow title={label} action={
    <Input type="text" aria-label={label} value={draft} style={{ width: 160, borderRadius: radius.control }}
      onChange={event => setDraft(event.currentTarget.value)}
      onBlur={event => {
        settings.set('companion.name', event.currentTarget.value)
        setDraft(settings.state.get()['companion.name'])
      }} />
  } />
}

function Components({ settings }: Props) {
  const t = usePluginI18n(PLUGIN_ID)
  const values = useValue(settings.state)
  return <section aria-label={t('settings.components')}>
    <ToggleRow label={t('settings.metrics')} checked={values['metrics.enabled']} onChange={value => settings.set('metrics.enabled', value)} />
    <NumericChoice label={t('settings.threshold')} value={values['vial.warnAt']} options={thresholdOptions}
      disabled={!values['metrics.enabled']} format={value => t('settings.percent', value)} onChange={value => settings.set('vial.warnAt', value)} />
    <h2 style={{ margin: '16px 0 0', fontSize: 13, fontWeight: 600 }}>{t('settings.companion')}</h2>
    <ToggleRow label={t('settings.avatar')} checked={values['companion.avatar']} onChange={value => settings.set('companion.avatar', value)} />
    <ToggleRow label={t('settings.pane')} checked={values['companion.pane']} onChange={value => settings.set('companion.pane', value)} />
    <CompanionName settings={settings} name={values['companion.name']} label={t('settings.name')} />
    <Choice title={t('settings.avatarPosition')} value={values['companion.placement']} options={[
      { id: 'top', label: t('settings.avatarTop') },
      { id: 'figure', label: t('settings.avatarFigure') },
      { id: 'composer', label: t('settings.avatarComposer') },
    ]} onChange={value => settings.set('companion.placement', value)} />
    <ToggleRow label={t('settings.band')} checked={values['band.enabled']} onChange={value => settings.set('band.enabled', value)} />
    <ToggleRow label={t('settings.notes')} checked={values['notes.enabled']} onChange={value => settings.set('notes.enabled', value)} />
    <ToggleRow label={t('settings.scope')} checked={values['scope.enabled']} onChange={value => settings.set('scope.enabled', value)} />
    <NumericChoice label={t('settings.sensitivity')} value={values['scope.gain']} options={gainOptions}
      disabled={!values['scope.enabled']} format={value => t('settings.gain', value)} onChange={value => settings.set('scope.gain', value)} />
    <Choice title={t('settings.opening')} value={values['opening.mode']} options={choices(t, 'full', 'short', 'off')}
      onChange={value => settings.set('opening.mode', value)} />
  </section>
}

function About({ settings }: Props) {
  const t = usePluginI18n(PLUGIN_ID)
  const [resetStep, setResetStep] = useState<'ready' | 'confirm' | 'done'>('ready')
  return <section aria-label={t('settings.about')}>
    <ListRow title={t('settings.version')} description={t('settings.independent')} action={BLUELINE_VERSION} />
    <ListRow title={t('settings.artwork')} description={t('settings.artworkSource')} />
    <ListRow title={t('settings.typeface')} description={t('settings.license')} />
    <ListRow title={t('settings.reset')}
      description={resetStep === 'done' ? <span role="status">{t('settings.restored')}</span> : t('settings.resetHint')}
      action={resetStep === 'confirm' ? <>
        <Button type="button" size="sm" variant="destructive" onClick={() => {
          restoreDefaults(settings, atom)
          setResetStep('done')
        }}>{t('settings.confirm')}</Button>
        <Button type="button" size="sm" variant="text" onClick={() => setResetStep('ready')}>{t('settings.cancel')}</Button>
      </> : <Button type="button" size="sm" variant="outline" onClick={() => setResetStep('confirm')}>{t('settings.reset')}</Button>} />
  </section>
}

export function registerSettings(ctx: PluginContext, settings: Settings) {
  const register = () => ctx.registerSettingsPage({
    id: PLUGIN_ID,
    icon: 'paintcan',
    title: PLUGIN_NAME,
    render: () => <Appearance settings={settings} />,
    children: [
      { id: 'components', title: ctx.i18n.t('settings.components'), render: () => <Components settings={settings} /> },
      { id: 'about', title: ctx.i18n.t('settings.about'), render: () => <About settings={settings} /> },
    ],
  })
  let dispose = register()
  ctx.i18n.onLocaleChange(() => {
    dispose()
    dispose = register()
  })
}
