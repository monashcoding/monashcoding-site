'use client'

// SPIKE: page header and app chrome shared by the OS and Store layouts.
// Styling follows the landing page hero (components/hero/Hero.tsx, AppStage.tsx).
import { useEffect, type ReactNode } from 'react'
import { motion, type PanInfo } from 'framer-motion'
import { Minus, X } from 'lucide-react'
import { Emoji, TeamAppView } from './skins'
import type { LabMember, TeamApp } from './teams'

export const EASE = [0.22, 1, 0.36, 1] as const

export function Highlight({ children }: { children: ReactNode }) {
  return <span className="bg-accent px-1 py-0.5 text-accent-foreground [box-decoration-break:clone]">{children}</span>
}

export function LabHeader({ count, teams, aside }: { count: number; teams: number; aside?: ReactNode }) {
  return (
    <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <div>
        <h1 className="text-[clamp(2.75rem,10vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white lg:text-[clamp(3rem,5vw,5.4rem)]">
          Meet the team
        </h1>
        <p className="mt-6 max-w-[52ch] text-[15px] leading-[1.8] text-white/90 xl:text-[17px]">
          {count} students run MAC across {teams} teams. Every team works a little differently, so each one gets <Highlight>its own app</Highlight>. Open
          one up and <Highlight>say hi to the people inside</Highlight>.
        </p>
      </div>
      {aside}
    </header>
  )
}

/** Title bar copied from the hero's app windows. */
export function WindowBar({ app, count, focused = true, onClose, onMinimise, onPointerDown }: { app: TeamApp; count: number; focused?: boolean; onClose: () => void; onMinimise?: () => void; onPointerDown?: (e: React.PointerEvent) => void }) {
  return (
    <div onPointerDown={onPointerDown} className={`flex h-11 shrink-0 items-center gap-2.5 border-b border-white/10 bg-[#161616] px-4 ${onPointerDown ? 'cursor-grab active:cursor-grabbing' : ''}`}>
      <span className="grid size-[22px] place-items-center rounded-md" style={{ background: app.tile }}>
        <Emoji app={app} size={15} />
      </span>
      <span className={`text-[13px] font-semibold ${focused ? 'text-white' : 'text-white/55'}`}>{app.appName}</span>
      <span className="truncate text-[12px] text-white/40">
        {app.teamName}, {count} people
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
        {onMinimise && (
          <button onClick={onMinimise} aria-label="Minimise" className="grid size-7 place-items-center rounded-md text-white/55 transition-colors hover:bg-white/[0.08] hover:text-white">
            <Minus className="size-4" />
          </button>
        )}
        <button onClick={onClose} aria-label="Close" className="grid size-7 place-items-center rounded-md text-white/55 transition-colors hover:bg-white/[0.08] hover:text-accent">
          <X className="size-4" />
        </button>
      </span>
    </div>
  )
}

export interface Origin {
  x: number
  y: number
}

export function originOf(el: HTMLElement): Origin {
  const r = el.getBoundingClientRect()

  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function useLockScroll() {
  useEffect(() => {
    const prev = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = prev
    }
  }, [])
}

/**
 * Launches an app out of the point it was tapped. Full screen on phones,
 * a hero-style window over a dimmed page on larger screens.
 */
export function LaunchedApp({ app, members, origin, onClose }: { app: TeamApp; members: LabMember[]; origin: Origin; onClose: () => void }) {
  useLockScroll()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const dismiss = (_event: PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 600) onClose()
  }

  return (
    <div className="fixed inset-0 z-[1000]">
      <motion.button aria-label="Close app" className="absolute inset-0 hidden bg-black/60 backdrop-blur-[3px] lg:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-label={app.appName}
        className="absolute inset-0 flex flex-col overflow-hidden bg-[#1E1E1E] lg:inset-x-[max(4vw,calc(50vw-640px))] lg:inset-y-[6vh] lg:rounded-xl lg:border lg:border-white/20 lg:shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
        style={{ transformOrigin: `${origin.x}px ${origin.y}px` }}
        initial={{ opacity: 0, scale: 0.08 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } }}
        exit={{ opacity: 0, scale: 0.08, transition: { duration: 0.32, ease: [0.4, 0, 0.9, 0.4] } }}
      >
        <motion.div className="touch-none lg:hidden" onPanEnd={dismiss}>
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-[#161616] px-4">
            <span className="grid size-8 place-items-center rounded-lg" style={{ background: app.tile }}>
              <Emoji app={app} size={22} />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-white">{app.appName}</span>
              <span className="block text-xs text-white/45">{app.teamName}</span>
            </span>
            <button onClick={onClose} className="ml-auto rounded-md bg-accent px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.09em] text-accent-foreground">
              Done
            </button>
          </div>
        </motion.div>
        <div className="hidden lg:block">
          <WindowBar app={app} count={members.length} onClose={onClose} />
        </div>
        <motion.div className="min-h-0 flex-1" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.18 } }}>
          <TeamAppView app={app} members={members} />
        </motion.div>
      </motion.div>
    </div>
  )
}
