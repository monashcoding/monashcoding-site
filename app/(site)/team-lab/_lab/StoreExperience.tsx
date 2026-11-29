'use client'

// SPIKE C v5: the MAC App Store, following the Instagram cover slide.
// Open launches a team's app straight away; inside, the pills hop between teams.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { TeamAppView } from './apps'
import { TEAM_APPS, appFor, membersOf, type GroupId, type LabMember, type TeamApp } from './teams'
import { AppIcon, EASE, Emoji, EmojiContext, MacMark, Photo, useToday, type EmojiStyle } from './ui'

const BLUE = '#0A84FF'

interface Origin {
  x: number
  y: number
}

function originOf(el: HTMLElement): Origin {
  const r = el.getBoundingClientRect()

  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function indexOf(g: GroupId): number {
  return TEAM_APPS.findIndex((a) => a.group === g)
}

/** The App Store "GET" button, reading Open. */
function OpenPill({ onClick, light = false }: { onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void; light?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`h-[30px] min-w-[74px] shrink-0 rounded-full px-4 text-[15px] font-bold transition-[filter,transform] hover:brightness-125 active:scale-95 ${light ? 'bg-white/30 text-white backdrop-blur-md' : 'bg-white/[0.1]'}`}
      style={light ? undefined : { color: BLUE }}
    >
      Open
    </button>
  )
}

// ---------------------------------------------------------------------------
// The viewer

function AppSwap({ app, members, dir }: { app: TeamApp; members: LabMember[]; dir: number }) {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div
          key={app.group}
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
          <TeamAppView app={app} members={membersOf(members, app.group)} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function TeamPills({ active, onPick, id }: { active: GroupId; onPick: (g: GroupId) => void; id: string }) {
  const refs = useRef<Partial<Record<GroupId, HTMLButtonElement | null>>>({})

  useEffect(() => {
    refs.current[active]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [active])

  return (
    <>
      {TEAM_APPS.map((a) => {
        const on = a.group === active

        return (
          <button
            key={a.group}
            ref={(el) => {
              refs.current[a.group] = el
            }}
            onClick={() => onPick(a.group)}
            aria-current={on}
            className={`relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors ${on ? 'text-[#252525]' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'}`}
          >
            {on && <motion.span layoutId={`pill-${id}`} className="absolute inset-0 rounded-full bg-[#FFE330]" transition={{ duration: 0.3, ease: EASE }} />}
            <span className="relative">
              <Emoji app={a} size={16} />
            </span>
            <span className="relative whitespace-nowrap">{a.name}</span>
          </button>
        )
      })}
    </>
  )
}

function Viewer({ active, dir, members, origin, onPick, onStep, onClose }: { active: TeamApp; dir: number; members: LabMember[]; origin: Origin; onPick: (g: GroupId) => void; onStep: (d: number) => void; onClose: () => void }) {
  const count = membersOf(members, active.group).length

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
    <div className="fixed inset-0 z-[1000] font-[family-name:var(--font-lab)]">
      <motion.button aria-label="Close" className="absolute inset-0 hidden bg-black/70 backdrop-blur-[4px] lg:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-label={active.name}
        className="absolute inset-0 flex flex-col overflow-hidden bg-[#1E1E1E] lg:inset-x-[max(3vw,calc(50vw-720px))] lg:inset-y-[4vh] lg:rounded-2xl lg:border lg:border-white/15 lg:shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
        style={{ transformOrigin: `${origin.x}px ${origin.y}px` }}
        initial={{ opacity: 0, scale: 0.08 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } }}
        exit={{ opacity: 0, scale: 0.08, transition: { duration: 0.3, ease: [0.4, 0, 0.9, 0.4] } }}
      >
        {/* phone header */}
        <motion.div onPanEnd={swipe} className="flex h-14 shrink-0 touch-none items-center gap-3 border-b border-white/10 bg-[#161616] px-4 lg:hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={active.group} className="flex min-w-0 items-center gap-2.5" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
              <AppIcon app={active} size={28} />
              <span className="truncate text-[15px] font-semibold text-white">{active.name}</span>
              <span className="shrink-0 text-xs text-white/40">{count} people</span>
            </motion.span>
          </AnimatePresence>
          <button onClick={onClose} className="ml-auto shrink-0 text-[17px] font-semibold" style={{ color: BLUE }}>
            Done
          </button>
        </motion.div>

        {/* desktop bar */}
        <div className="hidden h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-[#161616] pl-3 pr-4 lg:flex">
          <nav aria-label="Teams" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
            <TeamPills active={active.group} onPick={onPick} id="desk" />
          </nav>
          <span className="shrink-0 text-xs text-white/40">{count} people</span>
          <div className="flex shrink-0 items-center gap-1">
            <button onClick={() => onStep(-1)} aria-label="Previous team" className="grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white">
              <ChevronLeft className="size-4" />
            </button>
            <button onClick={() => onStep(1)} aria-label="Next team" className="grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white">
              <ChevronRight className="size-4" />
            </button>
            <button onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/[0.08] hover:text-white">
              <X className="size-4" />
            </button>
          </div>
        </div>

        <AppSwap app={active} members={members} dir={dir} />

        {/* phone team bar */}
        <nav aria-label="Teams" className="flex shrink-0 gap-1 overflow-x-auto border-t border-white/10 bg-[#161616] px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 [scrollbar-width:none] lg:hidden">
          <TeamPills active={active.group} onPick={onPick} id="phone" />
        </nav>
      </motion.div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// The store

/** A big featured card: photo or team collage, with the frosted band from the cover. */
function FeatureCard({ title, sub, icon, art, band, onOpen }: { title: string; sub: string; icon: React.ReactNode; art: React.ReactNode; band: string; onOpen: (el: HTMLElement) => void }) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
      className="relative w-[88%] shrink-0 snap-start overflow-hidden rounded-[22px] bg-[#161616] shadow-[0_18px_50px_rgba(0,0,0,0.35)] sm:w-[78%] lg:w-[72%]"
    >
      <button onClick={(e) => onOpen(e.currentTarget)} className="block w-full text-left" aria-label={`Open ${title}`}>
        <div className="relative aspect-[4/3.4] w-full sm:aspect-[16/10] lg:aspect-[2/1]">{art}</div>
      </button>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%]" style={{ background: band }} />
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-4 sm:p-6">
        {icon}
        <div className="min-w-0 flex-1 text-white">
          <p className="truncate text-[19px] font-semibold leading-tight sm:text-[22px]">{title}</p>
          <p className="truncate text-[13px] text-white/80">{sub}</p>
        </div>
        <OpenPill light onClick={(e) => onOpen(e.currentTarget)} />
      </div>
    </motion.article>
  )
}

function Collage({ people }: { people: LabMember[] }) {
  const shown = people.slice(0, 6)

  return (
    <div className="absolute inset-0 grid grid-cols-3 grid-rows-2">
      {shown.map((m) => (
        <Photo key={m.id} m={m} className="size-full" />
      ))}
    </div>
  )
}

export function StoreExperience({ members, hero, emoji }: { members: LabMember[]; hero: string | null; emoji: EmojiStyle }) {
  const today = useToday()
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<GroupId>('management')
  const [dir, setDir] = useState(1)
  const [origin, setOrigin] = useState<Origin | null>(null)

  const open = (g: GroupId, el: HTMLElement) => {
    setDir(1)
    setActive(g)
    setOrigin(originOf(el))
  }

  const pick = useCallback(
    (g: GroupId) => {
      setDir(indexOf(g) >= indexOf(active) ? 1 : -1)
      setActive(g)
    },
    [active],
  )

  const step = useCallback(
    (d: number) => {
      setDir(d)
      setActive(TEAM_APPS[(indexOf(active) + d + TEAM_APPS.length) % TEAM_APPS.length]!.group)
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

  const slide = (d: number) => {
    const el = rail.current

    if (el) el.scrollBy({ left: d * el.clientWidth * 0.72, behavior: 'smooth' })
  }

  return (
    <EmojiContext.Provider value={emoji}>
      <main className="mx-auto w-full max-w-[1240px] px-5 pb-28 pt-32 font-[family-name:var(--font-lab)] sm:px-8 lg:pt-40">
        {/* Today-style header */}
        <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="flex items-end justify-between gap-4">
          <div>
            <p className="h-4 text-[13px] font-semibold uppercase tracking-[0.02em] text-white/45">{today?.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <h1 className="mt-1 text-[clamp(2.4rem,7vw,4rem)] font-bold leading-none tracking-[-0.035em] text-white">Meet MAC</h1>
          </div>
          <MacMark size={52} />
        </motion.header>

        {/* category pills, as on the cover */}
        <nav aria-label="Teams" className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8">
          {TEAM_APPS.map((a) => (
            <button key={a.group} onClick={(e) => open(a.group, e.currentTarget)} className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-white/[0.09] pl-2.5 pr-4 text-[15px] font-medium text-white transition-colors hover:bg-white/[0.15]">
              <Emoji app={a} size={22} />
              {a.name}
            </button>
          ))}
        </nav>

        {/* featured */}
        <section className="mt-10">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[13px] font-semibold uppercase" style={{ color: BLUE }}>
                Now available
              </p>
              <p className="text-[24px] font-semibold leading-tight text-white">{today?.getFullYear() ?? ''} Committee</p>
              <p className="text-[20px] leading-tight text-white/50">Meet all the teams!</p>
            </div>
            <div className="hidden gap-2 lg:flex">
              <button onClick={() => slide(-1)} aria-label="Previous" className="grid size-9 place-items-center rounded-full bg-white/[0.09] text-white hover:bg-white/[0.16]">
                <ChevronLeft className="size-5" />
              </button>
              <button onClick={() => slide(1)} aria-label="Next" className="grid size-9 place-items-center rounded-full bg-white/[0.09] text-white hover:bg-white/[0.16]">
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>

          <div ref={rail} className="-mx-5 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-6 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8">
            <FeatureCard
              title="Meet the Committee"
              sub="Monash's largest computing club"
              icon={
                <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-[#FFE330] sm:size-14">
                  <MacMark size={40} />
                </span>
              }
              band="linear-gradient(to top, rgba(214,180,20,0.95), rgba(214,180,20,0.55) 45%, transparent)"
              art={
                hero ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={hero} alt="The MAC committee" className="absolute inset-0 size-full object-cover object-[50%_60%]" />
                ) : null
              }
              onOpen={(el) => open('management', el)}
            />
            {TEAM_APPS.map((a) => {
              const people = membersOf(members, a.group)

              return (
                <FeatureCard
                  key={a.group}
                  title={a.name}
                  sub={`${people.length} people · ${a.kind}`}
                  icon={<AppIcon app={a} size={52} />}
                  band="linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.4) 45%, transparent)"
                  art={<Collage people={people} />}
                  onOpen={(el) => open(a.group, el)}
                />
              )
            })}
          </div>
        </section>

        {/* every team */}
        <section className="mt-8">
          <h2 className="flex items-center gap-1 text-[22px] font-semibold text-white">
            Every team <ChevronRight className="size-5 text-white/45" />
          </h2>
          <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
            {TEAM_APPS.map((a) => (
              <li key={a.group} className="flex items-center gap-4 py-3">
                <motion.button whileTap={{ scale: 0.92 }} onClick={(e) => open(a.group, e.currentTarget)} aria-label={`Open ${a.name}`}>
                  <AppIcon app={a} size={68} />
                </motion.button>
                <div className="flex min-w-0 flex-1 items-center gap-3 self-stretch border-b border-white/10">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[17px] font-medium text-white">{a.name}</p>
                    <div className="mt-1.5">
                      <OpenPill onClick={(e) => open(a.group, e.currentTarget)} />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <AnimatePresence>
        {origin && <Viewer key="viewer" active={appFor(active)} dir={dir} members={members} origin={origin} onPick={pick} onStep={step} onClose={() => setOrigin(null)} />}
      </AnimatePresence>
    </EmojiContext.Provider>
  )
}
