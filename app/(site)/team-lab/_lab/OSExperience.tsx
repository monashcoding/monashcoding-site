'use client'

// SPIKE A+B: a desktop with a dock on large screens, a home screen on phones.
// Both open the same team apps.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useDragControls, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import type { TeamSlug } from '@/lib/sanity/types'
import { EASE, LabHeader, LaunchedApp, WindowBar, originOf, type Origin } from './chrome'
import { AppIcon, Avatar, EmojiContext, TeamAppView, type EmojiStyle } from './skins'
import { TEAM_APPS, appFor, membersOf, type LabMember, type TeamApp } from './teams'

// ---------------------------------------------------------------------------
// Desktop

interface Win {
  id: TeamSlug | 'welcome'
  z: number
  slot: number
  minimised: boolean
}

function DockIcon({ app, mouseX, running, onOpen }: { app: TeamApp; mouseX: MotionValue<number>; running: boolean; onOpen: (el: HTMLElement) => void }) {
  const ref = useRef<HTMLButtonElement>(null)

  const distance = useTransform(mouseX, (x) => {
    const b = ref.current?.getBoundingClientRect()

    return b ? x - (b.left + b.width / 2) : Infinity
  })

  const size = useSpring(useTransform(distance, [-140, 0, 140], [50, 76, 50]), { stiffness: 380, damping: 28 })
  const [px, setPx] = useState(50)

  useEffect(() => size.on('change', (v) => setPx(Math.round(v))), [size])

  return (
    <button ref={ref} onClick={() => ref.current && onOpen(ref.current)} className="group relative flex flex-col items-center focus-visible:outline-none" aria-label={`Open ${app.teamName}`}>
      <span className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-md bg-accent px-2 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-accent-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {app.teamName}
      </span>
      <motion.div style={{ width: size, height: size }} className="grid place-items-end">
        <AppIcon app={app} size={px} />
      </motion.div>
      <span className={`mt-1.5 size-1 rounded-full transition-colors ${running ? 'bg-accent' : 'bg-transparent'}`} />
    </button>
  )
}

function DesktopWindow({ win, focused, bounds, children, onFocus, bar, className, style }: { win: Win; focused: boolean; bounds: React.RefObject<HTMLDivElement | null>; children: React.ReactNode; onFocus: () => void; bar: (start: (e: React.PointerEvent) => void) => React.ReactNode; className: string; style?: React.CSSProperties }) {
  const controls = useDragControls()

  return (
    <motion.div
      drag
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragConstraints={bounds}
      dragElastic={0.04}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.92, y: 40 }}
      animate={win.minimised ? { opacity: 0, scale: 0.3, y: 420, pointerEvents: 'none' } : { opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' }}
      exit={{ opacity: 0, scale: 0.92, y: 30, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, ease: EASE }}
      className={`absolute flex select-none flex-col overflow-hidden rounded-xl border bg-[#1E1E1E] shadow-[0_30px_80px_rgba(0,0,0,0.5)] transition-colors ${focused ? 'border-white/20' : 'border-white/10'} ${className}`}
      style={{ zIndex: win.z, ...style }}
    >
      {bar((e) => controls.start(e))}
      <div className="relative min-h-0 flex-1">
        {children}
        {!focused && <span className="pointer-events-none absolute inset-0 bg-[#141414]/35" />}
      </div>
    </motion.div>
  )
}

function Desktop({ members }: { members: LabMember[] }) {
  const [wins, setWins] = useState<Win[]>([
    { id: 'management', z: 1, slot: 0, minimised: false },
    { id: 'welcome', z: 2, slot: 0, minimised: false },
  ])

  const zTop = useRef(2)
  const slots = useRef(1)
  const stage = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(Infinity)

  const open = (id: Win['id']) =>
    setWins((ws) => {
      zTop.current += 1
      const found = ws.find((w) => w.id === id)

      if (found) return ws.map((w) => (w.id === id ? { ...w, z: zTop.current, minimised: false } : w))

      return [...ws, { id, z: zTop.current, slot: slots.current++ % 5, minimised: false }]
    })

  const close = (id: Win['id']) => setWins((ws) => ws.filter((w) => w.id !== id))
  const minimise = (id: Win['id']) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, minimised: true } : w)))

  const top = wins.filter((w) => !w.minimised).sort((a, b) => b.z - a.z)[0]?.id

  return (
    <div ref={stage} className="relative h-[min(820px,calc(100vh-140px))] min-h-[620px] overflow-hidden rounded-2xl border border-white/10 bg-[#161616]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/MAC_FULLCOMM-2.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-30 grayscale-[35%]" />
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_0%,transparent,#161616_85%)]" />

      <AnimatePresence>
        {wins.map((w) => {
          if (w.id === 'welcome') {
            return (
              <DesktopWindow
                key="welcome"
                win={w}
                focused={top === 'welcome'}
                bounds={stage}
                onFocus={() => open('welcome')}
                className="right-[4%] top-[7%] w-[min(440px,38%)]"
                bar={(start) => (
                  <div onPointerDown={start} className="flex h-11 shrink-0 cursor-grab items-center gap-2.5 border-b border-white/10 bg-[#161616] px-4 active:cursor-grabbing">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo/logo.jpg" alt="" className="size-[22px] rounded-md" />
                    <span className="text-[13px] font-semibold text-white">Welcome</span>
                    <button onPointerDown={(e) => e.stopPropagation()} onClick={() => close('welcome')} aria-label="Close" className="ml-auto grid size-7 place-items-center rounded-md text-white/55 hover:bg-white/[0.08] hover:text-accent">
                      ✕
                    </button>
                  </div>
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/MAC_FULLCOMM-2.jpg" alt="The MAC committee" className="aspect-[16/9] w-full object-cover" />
                <div className="p-5">
                  <p className="text-2xl font-extrabold tracking-[-0.02em] text-white">This year&apos;s committee</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/70">
                    {members.length} people, {TEAM_APPS.length} teams. Pick a team below or from the dock.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {TEAM_APPS.map((a) => (
                      <button key={a.team} onClick={() => open(a.team)} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] py-1 pl-1 pr-3 text-xs font-semibold text-white transition-colors hover:border-accent/70">
                        <AppIcon app={a} size={20} />
                        {a.teamName}
                      </button>
                    ))}
                  </div>
                </div>
              </DesktopWindow>
            )
          }

          const app = appFor(w.id)
          const people = membersOf(members, w.id)

          return (
            <DesktopWindow
              key={w.id}
              win={w}
              focused={top === w.id}
              bounds={stage}
              onFocus={() => open(w.id)}
              className="h-[74%] w-[72%]"
              style={{ left: `${4 + w.slot * 3}%`, top: `${5 + w.slot * 3.5}%` }}
              bar={(start) => <WindowBar app={app} count={people.length} focused={top === w.id} onPointerDown={start} onClose={() => close(w.id)} onMinimise={() => minimise(w.id)} />}
            >
              <TeamAppView app={app} members={people} />
            </DesktopWindow>
          )
        })}
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-4 z-[500] flex justify-center">
        <div
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="flex h-[74px] items-end gap-2.5 rounded-2xl border border-white/15 bg-[#1a1a1a]/75 px-3 pb-1.5 backdrop-blur-xl"
        >
          {TEAM_APPS.map((a) => (
            <DockIcon key={a.team} app={a} mouseX={mouseX} running={wins.some((w) => w.id === a.team)} onOpen={() => open(a.team)} />
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Phone

function HomeScreen({ members }: { members: LabMember[] }) {
  const [launched, setLaunched] = useState<{ app: TeamApp; origin: Origin } | null>(null)
  const faces = members.filter((m) => m.photo).slice(0, 6)
  const dock = TEAM_APPS.slice(0, 4)
  const grid = TEAM_APPS.slice(4)

  const launch = (app: TeamApp) => (e: React.MouseEvent<HTMLButtonElement>) => setLaunched({ app, origin: originOf(e.currentTarget) })

  const icon = (a: TeamApp, label: boolean) => (
    <motion.button key={a.team} whileTap={{ scale: 0.88 }} onClick={launch(a)} className="flex flex-col items-center gap-1.5" aria-label={`Open ${a.teamName}`}>
      <AppIcon app={a} size={58} />
      {label && <span className="max-w-[72px] truncate text-[11px] font-semibold text-white">{a.teamName}</span>}
    </motion.button>
  )

  return (
    <>
      <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#161616]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/MAC_FULLCOMM-2.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#161616]/30 via-[#161616]/70 to-[#161616]" />
        <div className="relative px-5 pb-5 pt-5">
          <div className="rounded-[22px] border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl">
            <p className="text-xs font-semibold text-white/60">This year&apos;s committee</p>
            <p className="text-3xl font-extrabold tracking-[-0.02em] text-white">{members.length} people</p>
            <div className="mt-3 flex -space-x-2.5">
              {faces.map((m) => (
                <Avatar key={m.id} m={m} size={32} ring="#252525" />
              ))}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-4 justify-items-center gap-y-5">{grid.map((a) => icon(a, true))}</div>
          <div className="mt-8 flex justify-around rounded-[26px] border border-white/10 bg-white/[0.07] px-2 py-3 backdrop-blur-xl">{dock.map((a) => icon(a, false))}</div>
        </div>
      </div>
      <AnimatePresence>
        {launched && <LaunchedApp key={launched.app.team} app={launched.app} origin={launched.origin} members={membersOf(members, launched.app.team)} onClose={() => setLaunched(null)} />}
      </AnimatePresence>
    </>
  )
}

// ---------------------------------------------------------------------------

export function OSExperience({ members, emoji }: { members: LabMember[]; emoji: EmojiStyle }) {
  return (
    <EmojiContext.Provider value={emoji}>
      <main className="mx-auto w-full max-w-[1320px] px-5 pb-28 pt-32 sm:px-8 lg:pt-40">
        <LabHeader count={members.length} teams={TEAM_APPS.length} />
        <div className="mt-12 hidden lg:block">
          <Desktop members={members} />
        </div>
        <div className="mt-10 lg:hidden">
          <HomeScreen members={members} />
        </div>
      </main>
    </EmojiContext.Provider>
  )
}
