'use client'

// SPIKE C v4: the MAC App Store.
// A featured card like the Instagram cover, then every team as an app. Open launches the app
// straight away; inside it you can hop between teams without closing.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { TeamSlug } from '@/lib/sanity/types'
import { EASE, originOf, type Origin } from './chrome'
import { AppIcon, Avatar, Emoji, EmojiContext, TeamAppView, type EmojiStyle } from './skins'
import { TEAM_APPS, appFor, membersOf, type LabMember, type TeamApp } from './teams'

function indexOf(team: TeamSlug): number {
  return TEAM_APPS.findIndex((a) => a.team === team)
}

/** The app area, sliding in from the side you moved towards. */
function AppSwap({ app, members, dir }: { app: TeamApp; members: LabMember[]; dir: number }) {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div
          key={app.team}
          custom={dir}
          className="absolute inset-0"
          variants={{
            enter: (d: number) => ({ opacity: 0, x: d * 40 }),
            centre: { opacity: 1, x: 0 },
            exit: (d: number) => ({ opacity: 0, x: d * -40 }),
          }}
          initial="enter"
          animate="centre"
          exit="exit"
          transition={{ duration: 0.32, ease: EASE }}
        >
          <TeamAppView app={app} members={membersOf(members, app.team)} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Title({ app, count }: { app: TeamApp; count: number }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span key={app.team} className="flex min-w-0 items-center gap-2.5" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
        <span className="grid size-[26px] shrink-0 place-items-center rounded-md" style={{ background: app.tile }}>
          <Emoji app={app} size={17} />
        </span>
        <span className="truncate text-sm font-bold text-white">{app.teamName}</span>
        <span className="shrink-0 text-xs text-white/40">{count} people</span>
      </motion.span>
    </AnimatePresence>
  )
}

function TeamPills({ active, onPick, id }: { active: TeamSlug; onPick: (t: TeamSlug) => void; id: string }) {
  const refs = useRef<Partial<Record<TeamSlug, HTMLButtonElement | null>>>({})

  useEffect(() => {
    refs.current[active]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [active])

  return (
    <>
      {TEAM_APPS.map((a) => {
        const on = a.team === active

        return (
          <button
            key={a.team}
            ref={(el) => {
              refs.current[a.team] = el
            }}
            onClick={() => onPick(a.team)}
            aria-current={on}
            className={`relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors ${on ? 'text-accent-foreground' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'}`}
          >
            {on && <motion.span layoutId={`pill-${id}`} className="absolute inset-0 rounded-full bg-accent" transition={{ duration: 0.3, ease: EASE }} />}
            <span className="relative">
              <Emoji app={a} size={16} />
            </span>
            <span className="relative whitespace-nowrap">{a.teamName}</span>
          </button>
        )
      })}
    </>
  )
}

function Viewer({ active, dir, members, origin, onPick, onStep, onClose }: { active: TeamApp; dir: number; members: LabMember[]; origin: Origin; onPick: (t: TeamSlug) => void; onStep: (d: number) => void; onClose: () => void }) {
  const count = membersOf(members, active.team).length

  useEffect(() => {
    const prev = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const swipe = (_event: PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 60) onStep(info.offset.x < 0 ? 1 : -1)
    else if (info.offset.y > 90) onClose()
  }

  return (
    <div className="fixed inset-0 z-[1000]">
      <motion.button aria-label="Close" className="absolute inset-0 hidden bg-black/65 backdrop-blur-[3px] lg:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-label={active.teamName}
        className="absolute inset-0 flex flex-col overflow-hidden bg-[#1E1E1E] lg:inset-x-[max(4vw,calc(50vw-660px))] lg:inset-y-[5vh] lg:rounded-xl lg:border lg:border-white/20 lg:shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
        style={{ transformOrigin: `${origin.x}px ${origin.y}px` }}
        initial={{ opacity: 0, scale: 0.08 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } }}
        exit={{ opacity: 0, scale: 0.08, transition: { duration: 0.3, ease: [0.4, 0, 0.9, 0.4] } }}
      >
        {/* Phone header */}
        <motion.div onPanEnd={swipe} className="flex h-14 shrink-0 touch-none items-center gap-3 border-b border-white/10 bg-[#161616] px-4 lg:hidden">
          <Title app={active} count={count} />
          <button onClick={onClose} className="ml-auto shrink-0 rounded-md bg-accent px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.09em] text-accent-foreground">
            Done
          </button>
        </motion.div>

        {/* Window bar, as in the landing page hero */}
        <div className="hidden h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-[#161616] pl-3 pr-4 lg:flex">
          <nav aria-label="Teams" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
            <TeamPills active={active.team} onPick={onPick} id="desk" />
          </nav>
          <span className="shrink-0 text-xs text-white/40">{count} people</span>
          <div className="flex shrink-0 items-center gap-1">
            <button onClick={() => onStep(-1)} aria-label="Previous team" className="grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white">
              <ChevronLeft className="size-4" />
            </button>
            <button onClick={() => onStep(1)} aria-label="Next team" className="grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white">
              <ChevronRight className="size-4" />
            </button>
            <button onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.08] hover:text-accent">
              <X className="size-4" />
            </button>
          </div>
        </div>

        <AppSwap app={active} members={members} dir={dir} />

        {/* Phone team bar */}
        <nav aria-label="Teams" className="flex shrink-0 gap-1 overflow-x-auto border-t border-white/10 bg-[#161616] px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 [scrollbar-width:none] lg:hidden">
          <TeamPills active={active.team} onPick={onPick} id="phone" />
        </nav>
      </motion.div>
    </div>
  )
}

export function StoreExperience({ members, hero, emoji }: { members: LabMember[]; hero: string | null; emoji: EmojiStyle }) {
  const [active, setActive] = useState<TeamSlug>('management')
  const [dir, setDir] = useState(1)
  const [origin, setOrigin] = useState<Origin | null>(null)

  const open = (team: TeamSlug, el: HTMLElement) => {
    setDir(1)
    setActive(team)
    setOrigin(originOf(el))
  }

  const pick = useCallback(
    (team: TeamSlug) => {
      setDir(indexOf(team) >= indexOf(active) ? 1 : -1)
      setActive(team)
    },
    [active],
  )

  const step = useCallback(
    (d: number) => {
      setDir(d)
      setActive(TEAM_APPS[(indexOf(active) + d + TEAM_APPS.length) % TEAM_APPS.length]!.team)
    },
    [active],
  )

  useEffect(() => {
    if (!origin) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Escape') setOrigin(null)
    }

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [origin, step])

  return (
    <EmojiContext.Provider value={emoji}>
      <main className="mx-auto w-full max-w-[1320px] px-5 pb-28 pt-32 sm:px-8 lg:pt-40">
        <h1 className="text-[clamp(2.75rem,10vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white lg:text-[clamp(3rem,5vw,5.4rem)]">Meet the team</h1>

        {/* Featured, laid out like the Instagram cover */}
        <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="mt-10 rounded-[28px] border border-white/10 bg-[#1a1a1a] p-4 sm:p-6">
          <p className="px-1 text-[13px] font-semibold text-accent">Now available</p>
          <p className="px-1 text-[clamp(1.5rem,3vw,2.25rem)] font-extrabold leading-tight tracking-[-0.03em] text-white">This year&apos;s committee</p>
          <p className="px-1 text-white/60">Meet all the teams</p>
          <div className="relative mt-5 overflow-hidden rounded-2xl bg-[#161616]">
            {hero && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hero} alt="The MAC committee" className="aspect-[4/3] w-full object-cover object-[50%_62%] sm:aspect-[16/9] lg:aspect-[21/8]" />
            )}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-[#FFE330]/95 p-3 text-[#252525] backdrop-blur sm:inset-x-5 sm:bottom-5 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/logo.jpg" alt="" className="size-11 rounded-[11px] border border-black/10" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold">Meet the Committee</p>
                <p className="truncate text-xs font-medium text-[#252525]/70">Monash&apos;s largest computing club</p>
              </div>
              <button
                onClick={(e) => open('management', e.currentTarget)}
                className="shrink-0 rounded-full bg-[#252525] px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.06em] text-accent transition-transform hover:-translate-y-0.5"
              >
                Open
              </button>
            </div>
          </div>
        </motion.article>

        <section className="mt-16">
          <div className="flex items-end justify-between border-b border-white/10 pb-4">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-[-0.03em] text-white">Every team</h2>
            <p className="text-sm text-white/50">{members.length} people</p>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 md:gap-x-10 lg:grid-cols-3">
            {TEAM_APPS.map((a) => {
              const people = membersOf(members, a.team)

              return (
                <li key={a.team} className="min-w-0 border-b border-white/10">
                  <button onClick={(e) => open(a.team, e.currentTarget)} className="group flex w-full min-w-0 items-center gap-4 py-4 text-left">
                    <motion.span whileTap={{ scale: 0.92 }}>
                      <AppIcon app={a} size={64} />
                    </motion.span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-white">{a.teamName}</span>
                      <span className="block truncate text-sm text-white/55">{a.tagline}</span>
                      <span className="mt-1.5 flex -space-x-1.5">
                        {people.slice(0, 5).map((m) => (
                          <Avatar key={m.id} m={m} size={20} ring="#252525" />
                        ))}
                        {people.length > 5 && <span className="pl-3 text-xs text-white/45">+{people.length - 5}</span>}
                      </span>
                    </span>
                    <span className="grid h-[30px] min-w-[70px] shrink-0 place-items-center rounded-full bg-white/10 px-4 text-[13px] font-extrabold uppercase tracking-[0.06em] text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                      Open
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </main>

      <AnimatePresence>
        {origin && <Viewer key="viewer" active={appFor(active)} dir={dir} members={members} origin={origin} onPick={pick} onStep={step} onClose={() => setOrigin(null)} />}
      </AnimatePresence>
    </EmojiContext.Provider>
  )
}
