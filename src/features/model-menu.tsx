import { MODEL_MENU_ROW_AREA, type ModelMenuRowContribution, type PluginContext } from '@hermes/plugin-sdk'

// Small plot symbols for the provider groups in the catalog.
const marks = {
  openai: 'M1.5 8h3l2-5 3 10 2-5h3',
  xai: 'M2 13 14 3M3 9a5 5 0 0 1 8-5M13 7a5 5 0 0 1-8 5',
  deepseek: 'M1.5 6.5q3-4 6.5 0t6.5 0M1.5 10q3-4 6.5 0t6.5 0',
  anthropic: 'm2 12 5-9 5 9M5 9h5m0-6 4.5 9',
  nous: 'm8 1.5 1.8 4.7L14.5 8l-4.7 1.8L8 14.5l-1.8-4.7L1.5 8l4.7-1.8Z',
} as const

export function registerModelMenu(ctx: PluginContext) {
  ctx.register({
    area: MODEL_MENU_ROW_AREA,
    id: 'provider-marks',
    data: {
      decorate({ provider }) {
        const prefix = provider.toLowerCase().split(/[-_]/)[0]
        if (!Object.hasOwn(marks, prefix)) return null
        return { icon: <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none"
          stroke="var(--theme-primary)" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d={marks[prefix as keyof typeof marks]} />
        </svg> }
      },
    } satisfies ModelMenuRowContribution,
  })
}
