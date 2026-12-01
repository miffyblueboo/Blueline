import { useEffect, useRef, type ComponentType } from 'react'
import { useValue, type PluginContext } from '@hermes/plugin-sdk'
import type { Settings } from '../../shared/settings'

const glyphs = {
  search: {
    fixed: 'M2 18h6m-5 3h3',
    moving: 'M15 9a5.6 5.6 0 1 1-11.2 0A5.6 5.6 0 0 1 15 9Zm-1.6 4.2 5.8 5.8M6.6 8.5q.3-1.9 2.3-2.3',
    frames: [{ transform: 'translateX(-1px)' }, { transform: 'translateX(1.5px)' }, { transform: 'translateX(-1px)' }],
  },
  read: {
    fixed: 'M5 3h10l4 4v14H5zM15 3v4.5h4M9 11h6.5M9 14h6.5M9 17h4',
    moving: 'M3 11h3',
    frames: [{ transform: 'translateY(0)', easing: 'steps(1, end)' }, { transform: 'translateY(3px)', offset: 0.34, easing: 'steps(1, end)' }, { transform: 'translateY(6px)', offset: 0.67, easing: 'steps(1, end)' }, { transform: 'translateY(0)' }],
  },
  image: {
    fixed: 'M6 4h14v13M3 7h14v13H3zM5.5 17l3-3.5 2.3 2 2.6-3 1.5 1.7',
    moving: 'M10 9v3.5m-1.75-1.75h3.5',
    frames: [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }],
  },
  edit: {
    fixed: 'M3 20h16M3 17h5',
    moving: 'm8 15.5 1-4L17.5 3l3 3-8.5 8.5zM15.5 5l3 3',
    frames: [{ transform: 'translate(-1px, .5px)' }, { transform: 'translate(1.5px, -.7px)' }, { transform: 'translate(-1px, .5px)' }],
  },
  command: {
    fixed: 'M2.5 4.5h19v14h-19zM6 21h12M6.3 8.5l3 2.8-3 2.8',
    moving: 'M12 14.4h4.8',
    frames: [{ opacity: 1, easing: 'steps(1, end)' }, { opacity: 0, offset: 0.5, easing: 'steps(1, end)' }, { opacity: 1 }],
  },
} satisfies Record<string, { fixed: string; moving: string; frames: Keyframe[] }>

type Kind = keyof typeof glyphs

const tools: Record<string, Kind> = {
  search_files: 'search', list_files: 'search', tool_search: 'search', skills_list: 'search',
  web_search: 'search', session_search: 'search', session_search_recall: 'search',
  read_file: 'read', skill_view: 'read', web_extract: 'read',
  vision_analyze: 'image', browser_take_screenshot: 'image',
  edit_file: 'edit', write_file: 'edit', patch: 'edit', terminal: 'command', execute_code: 'command',
}

function MovingStroke({ kind, settings }: { kind: Kind; settings: Settings }) {
  const ref = useRef<SVGPathElement>(null)
  const { motion } = useValue(settings.state)
  useEffect(() => {
    const path = ref.current
    if (!path || motion !== 'full') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animation: Animation | undefined
    function sync() {
      animation?.cancel()
      animation = undefined
      if (document.hidden || !document.hasFocus() || reduced.matches) return
      const easing = kind === 'command' || kind === 'read' ? 'linear' : 'ease-in-out'
      animation = path!.animate(glyphs[kind].frames, {
        duration: 1100, iterations: Infinity, easing,
      })
    }
    sync()
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('blur', sync)
    window.addEventListener('focus', sync)
    return () => {
      animation?.cancel()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('blur', sync)
      window.removeEventListener('focus', sync)
    }
  }, [kind, motion])
  return <path ref={ref} d={glyphs[kind].moving} stroke="var(--theme-primary, currentColor)" />
}

export function registerToolIcons(ctx: PluginContext, settings: Settings) {
  const icons: Record<string, ComponentType<{ running: boolean }>> = {}
  for (const [name, kind] of Object.entries(tools)) {
    icons[name] = function ActionIcon({ running }) {
      return <svg aria-hidden="true" data-blueline-action={kind} width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={glyphs[kind].fixed} />
        {running ? <MovingStroke kind={kind} settings={settings} /> : <path d={glyphs[kind].moving} />}
      </svg>
    }
  }
  // Stock hosts ignore unconsumed contribution areas. Keep the rest of the plugin usable there.
  ctx.register({ area: 'transcript.toolRowIcon', id: 'manga-tool-icons', data: { icons } })
}
