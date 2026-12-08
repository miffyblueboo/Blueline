// Local Hermes Agent a428f53 contract subset. Reference: apps/desktop/src/sdk/{index,areas}.ts,
// contrib/{plugin,types,settings-pages}.ts, i18n/plugin-i18n.ts, lib/{chat-empty,reasoning-effort}.ts,
// themes/{types,context,user-themes}.ts(x), app/chat/composer/{scope,contrib}.ts(x), types/hermes.ts,
// store/pet-plugin-messages.ts, and apps/shared/src/{gateway-events,gateway-contract.generated,reasoning-effort}.ts.
declare module '@hermes/plugin-sdk' {
  import type { ComponentProps, ComponentType, HTMLAttributes, ReactElement, ReactNode } from 'react'

  export interface ReadableAtom<Value> {
    get(): Value
    listen(listener: (value: Value, oldValue: Value) => void): () => void
    subscribe(listener: (value: Value, oldValue?: Value) => void): () => void
  }

  export interface WritableAtom<Value> extends ReadableAtom<Value> {
    set(value: Value): void
  }

  export function atom<Value>(value: Value): WritableAtom<Value>
  export function computed<A, B, Result>(stores: [ReadableAtom<A>, ReadableAtom<B>], derive: (a: A, b: B) => Result): ReadableAtom<Result>
  export function useValue<Value>(store: ReadableAtom<Value>): Value

  export const STATUSBAR_AREAS: {
    readonly left: 'statusBar.left'
    readonly right: 'statusBar.right'
  }

  export const Contribute: ComponentType<{ area: string; id: string; children: ReactNode }>
  export const TITLEBAR_AREAS: {
    readonly left: 'titleBar.left'
    readonly center: 'titleBar.center'
    readonly right: 'titleBar.right'
  }

  export const COMPOSER_AREAS: {
    readonly top: 'composer.top'
    readonly bottom: 'composer.bottom'
    readonly underside: 'composer.underside'
    readonly leading: 'composer.leading'
    readonly actions: 'composer.actions'
    readonly middleware: 'composer.middleware'
    readonly attachments: 'composer.attachments'
    readonly microActions: 'composer.microActions'
    readonly atCompletions: 'composer.atCompletions'
    readonly modelPill: 'composer.modelPill'
    readonly contextMenu: 'composer.contextMenu'
  }

  export function useComposerSession(): { sessionId: string | null; storedSessionId: string | null }

  // apps/desktop/src/components/ui/popover.tsx (Radix wrappers).
  export const Popover: ComponentType<{ children?: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void }>
  export const PopoverTrigger: ComponentType<{ children?: ReactNode; asChild?: boolean }>
  // Radix Content props pass through the host wrapper unchanged.
  export const PopoverContent: ComponentType<HTMLAttributes<HTMLDivElement> & {
    align?: 'start' | 'center' | 'end'
    side?: 'top' | 'right' | 'bottom' | 'left'
    sideOffset?: number
    collisionPadding?: number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>
    variant?: 'default' | 'menu'
    updatePositionStrategy?: 'optimized' | 'always'
    onOpenAutoFocus?: (event: Event) => void
    onCloseAutoFocus?: (event: Event) => void
  }>
  export const Tip: ComponentType<{ label: ReactNode; children: ReactElement; side?: 'top' | 'right' | 'bottom' | 'left' }>

  export const CHAT_EMPTY_AREA: 'chat.empty'
  export const MODEL_MENU_ROW_AREA: 'modelMenu.row'
  export interface ModelMenuRowContribution {
    decorate(row: { label: string; model: string; provider: string }): { icon?: ReactNode; badge?: string } | null
  }
  export const PANES_AREA: 'panes'

  export interface ChatEmptyProps {
    sessionId: string
  }

  export interface ChatEmptyContribution {
    render: (props: ChatEmptyProps) => ReactNode
  }

  export const THEMES_AREA: 'themes'

  export interface DesktopThemeColors {
    background: string
    foreground: string
    card: string
    cardForeground: string
    muted: string
    mutedForeground: string
    popover: string
    popoverForeground: string
    primary: string
    primaryForeground: string
    secondary: string
    secondaryForeground: string
    accent: string
    accentForeground: string
    border: string
    input: string
    ring: string
    midground?: string
    midgroundForeground?: string
    composerRing?: string
    destructive: string
    destructiveForeground: string
    sidebarBackground?: string
    sidebarBorder?: string
    userBubble?: string
    userBubbleBorder?: string
  }

  // These two shapes are local names for fields of DesktopTheme, not runtime imports.
  export interface DesktopThemeTypography {
    fontSans: string
    fontMono: string
    fontUrl?: string
    baseSize?: string
    lineHeight?: string
    letterSpacing?: string
  }

  export interface DesktopTerminalPalette {
    foreground?: string
    cursor?: string
    selectionBackground?: string
    black?: string
    red?: string
    green?: string
    yellow?: string
    blue?: string
    magenta?: string
    cyan?: string
    white?: string
    brightBlack?: string
    brightRed?: string
    brightGreen?: string
    brightYellow?: string
    brightBlue?: string
    brightMagenta?: string
    brightCyan?: string
    brightWhite?: string
  }

  export interface DesktopTheme {
    name: string
    label: string
    description: string
    colors: DesktopThemeColors
    darkColors?: DesktopThemeColors
    typography?: Partial<DesktopThemeTypography>
    terminal?: DesktopTerminalPalette
    darkTerminal?: DesktopTerminalPalette
    customCSS?: string
    accentOf?: string
  }

  export function useTheme(): {
    theme: DesktopTheme
    themeName: string
    resolvedMode: 'light' | 'dark'
    renderedMode: 'light' | 'dark'
  }

  export interface UsageStats {
    calls: number
    input: number
    output: number
    total: number
    avg_tps?: number
    cache_hit_pct?: number
    compressions?: number
    context_estimated?: boolean
    context_max?: number
    context_percent?: number
    context_source?: string
    context_used?: number
    cost_usd?: number
    plan_gauge?: { id: string; label: string; resets_at_ms?: number | null; used_bp: number }
  }

  export const host: {
    composer: {
      getDraft(sessionId: string): Promise<string | null>
      submit(sessionId: string, text: string): boolean
      // sdk/composer.ts after a428f53. Older hosts lack these.
      focus?(sessionId?: string | null): void
      insertText?(sessionId: string | null, text: string, opts?: { mode?: 'block' | 'inline' | 'prefix' }): Promise<boolean>
      setDraft?(sessionId: string | null, text: string): Promise<boolean>
    }
    getGateway?(): { readonly sessionWire?: string | null } | null
    state: {
      focusedUsage: ReadableAtom<UsageStats | null>
      focusedSessionId: ReadableAtom<string | null>
      focusedStoredSessionId: ReadableAtom<string | null>
      focusedSessionOwner: ReadableAtom<{ connectionId: string; profile: string } | null>
      activeSessionId: ReadableAtom<string | null>
      connectionId: ReadableAtom<string | null>
      busy: ReadableAtom<boolean>
      busyBySession: ReadableAtom<Record<string, boolean>>
      awaitingResponse: ReadableAtom<boolean>
      model: ReadableAtom<string>
      gateway: ReadableAtom<string>
      profile: ReadableAtom<string>
      viewport: ReadableAtom<{ width: number; height: number; narrow: boolean }>
    }
    request<T>(method: string, params?: Record<string, unknown>, timeoutMs?: number): Promise<T>
    profileRoutes(): Promise<PluginProfileRoute[]>
    requestProfile<T>(route: PluginProfileRoute, method: string, params?: Record<string, unknown>): Promise<T>
    paneVisibility?: (paneId: string) => ReadableAtom<boolean>
    revealPane?: (paneId: string) => void
    settings?: {
      get(key: 'intro-splash.v1'): boolean
      subscribe(key: 'intro-splash.v1', listener: (enabled: boolean) => void): () => void
    }
    notifyError(error: unknown, fallback: string, options?: { id?: string }): string
  }

  export const REASONING_EFFORTS: readonly ['minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra']
  export const REASONING_EFFORT_VALUES: readonly ['none', ...typeof REASONING_EFFORTS]
  export const DEFAULT_REASONING_EFFORT: ReasoningEffort
  export type ReasoningEffort = (typeof REASONING_EFFORTS)[number]
  export function reasoningEffortLabel(effort: string, wire?: string): string
  export function compactNumber(value: number | null | undefined): string

  type StreamDelta = { text: string; rendered?: string | null; verbose?: boolean | null }
  type TurnStatus = 'complete' | 'error' | 'interrupted'
  type ToolPayload = { tool_id: string; name: string }

  export interface GatewayEventMap {
    'message.start': { turn_id?: string | null }
    'message.delta': Omit<StreamDelta, 'text'> & {
      text: string | null
      turn_id?: string | null
      segment?: number | null
      offset?: number | null
    }
    'message.complete': { text?: unknown; status?: TurnStatus | null; error?: string | null }
    'reasoning.delta': StreamDelta
    'thinking.delta': StreamDelta
    'tool.start': ToolPayload & { context?: string | null }
    'tool.complete': ToolPayload & { duration_s?: number | null }
    error: { message: string }
    'clarify.request': { prompt_id: string; request_id?: string; question?: string; choices?: string[]; multi_select?: boolean }
    'sudo.request': { session_id: string; command?: string }
    'secret.request': { session_id: string; env_var: string; prompt: string }
  }

  export interface RpcEvent<Type extends string = string> {
    type: Type
    session_id?: string
    profile?: string
    connectionId?: string
    replayed?: boolean
    seq?: number
    payload?: Type extends keyof GatewayEventMap ? GatewayEventMap[Type] : unknown
  }

  export interface PluginProfileRoute {
    profile: string
    targetProfile: string
    connectionId: string
    mode: 'local' | 'remote'
    primary?: true
  }

  export interface PluginContribution {
    id: string
    area: string
    title?: string
    order?: number
    when?: () => boolean
    enabled?: boolean
    render?: () => ReactNode
    data?: unknown
  }

  export interface PluginSettingsSubpage {
    id: string
    title: string
    render: () => ReactNode
  }

  export interface PluginSettingsPage extends PluginSettingsSubpage {
    icon?: string
    order?: number
    children?: PluginSettingsSubpage[]
  }

  export const ListRow: ComponentType<{ title: ReactNode; description?: ReactNode; action?: ReactNode }>
  export const ToggleRow: ComponentType<{
    label: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void
  }>
  export function SegmentedControl<Value extends string>(props: {
    value: Value; options: readonly { id: Value; label: string }[]; onChange: (value: Value) => void
  }): ReactNode
  export const Select: ComponentType<{ value: string; disabled?: boolean; onValueChange: (value: string) => void; children: ReactNode }>
  export const SelectTrigger: ComponentType<ComponentProps<'button'>>
  export const SelectValue: ComponentType<{ children?: ReactNode }>
  export const SelectContent: ComponentType<{ children: ReactNode }>
  export const SelectItem: ComponentType<{ value: string; children: ReactNode }>
  export const Button: ComponentType<ComponentProps<'button'> & {
    size?: 'sm'; variant?: 'outline' | 'destructive' | 'text'
  }>
  export const Input: ComponentType<Omit<ComponentProps<'input'>, 'size' | 'prefix' | 'suffix'>>

  export interface PluginStorage {
    get<Value>(key: string, fallback: Value): Value
    set(key: string, value: unknown): void
    remove(key: string): void
  }

  export interface PluginMessages {
    [key: string]: PluginMessages | string | ((...args: never[]) => string)
  }

  export type PluginLocaleBundles = Record<string, PluginMessages | undefined>
  export type PluginTranslate = (key: string, ...args: unknown[]) => string
  export function usePluginI18n(id: string): PluginTranslate

  export interface PluginI18n {
    register: (bundles: PluginLocaleBundles) => () => void
    t: PluginTranslate
    onLocaleChange: (listener: () => void) => () => void
  }

  export interface PluginPet {
    say(text: string, options?: { id?: string; ttlMs?: number; tone?: 'error' | 'info' | 'wait' }): () => void
    clear(id?: string): void
    visible: ReadableAtom<boolean>
  }

  export interface PluginContext {
    register: (contribution: PluginContribution) => () => void
    registerSettingsPage: (page: PluginSettingsPage) => () => void
    onEvent: (type: string, listener: (event: RpcEvent) => void) => () => void
    onDispose: (dispose: () => void) => void
    setTimeout: (callback: () => void, delayMs: number) => () => void
    setInterval: (callback: () => void, delayMs: number) => () => void
    addEventListener: (
      target: EventTarget, type: string, listener: EventListenerOrEventListenerObject,
      options?: AddEventListenerOptions | boolean,
    ) => () => void
    storage: PluginStorage
    i18n: PluginI18n
    pet: PluginPet
  }

  export interface HermesPlugin {
    id: string
    name?: string
    register: (ctx: PluginContext) => void
  }
}
