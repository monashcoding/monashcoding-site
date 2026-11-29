'use client'

// SPIKE C v6: MAC as an App Store product page.
// Open launches a team's app straight away; inside, the pills hop between teams.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, Monitor, Smartphone, X } from 'lucide-react'
import { TeamAppView } from './apps'
import { TEAM_APPS, appFor, membersOf, type GroupId, type LabMember, type TeamApp } from './teams'
import { AppIcon, Avatar, EASE, Emoji, EmojiContext, useToday, type EmojiStyle } from './ui'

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
// The store, laid out like an App Store product page

type Device = 'desktop' | 'phone'

const SCREEN: Record<Device, { w: number; h: number }> = {
  desktop: { w: 1280, h: 800 },
  phone: { w: 390, h: 844 },
}

const FOUNDED = 2019

/** A live, shrunk-down render of a team's app. Mounts only once it scrolls near view. */
function Screenshot({ app, members, device, root }: { app: TeamApp; members: LabMember[]; device: Device; root: React.RefObject<HTMLDivElement | null> }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [seen, setSeen] = useState(false)
  const screen = SCREEN[device]

  useEffect(() => {
    const el = box.current

    if (!el) return

    const size = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width))

    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry!.isIntersecting) {
          setSeen(true)
          near.disconnect()
        }
      },
      { root: root.current, rootMargin: '0px 60% 0px 60%' },
    )

    size.observe(el)
    near.observe(el)

    return () => {
      size.disconnect()
      near.disconnect()
    }
  }, [root])

  return (
    <div ref={box} className="relative w-full overflow-hidden bg-[#1a1a1a]" style={{ aspectRatio: `${screen.w} / ${screen.h}` }}>
      {seen && width > 0 && (
        <div inert aria-hidden className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ width: screen.w, height: screen.h, transform: `scale(${width / screen.w})` }}>
          <TeamAppView app={app} members={membersOf(members, app.group)} preview />
        </div>
      )}
    </div>
  )
}

function Hero({ hero, count, onOpen }: { hero: string | null; count: number; onOpen: (el: HTMLElement) => void }) {
  const today = useToday()

  return (
    <section className="relative isolate flex h-[min(92svh,940px)] min-h-[600px] items-end overflow-hidden">
      {hero && (
        <motion.img
          src={hero}
          alt="The MAC committee"
          className="absolute inset-0 -z-10 size-full object-cover object-[50%_58%]"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
        />
      )}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(37,37,37,0.7),rgba(37,37,37,0)_24%,rgba(37,37,37,0)_42%,rgba(37,37,37,0.85)_78%,#252525)]" />

      <motion.div
        className="mx-auto flex w-full max-w-[1240px] flex-col gap-5 px-5 pb-10 sm:flex-row sm:items-end sm:gap-7 sm:px-8 sm:pb-14"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
      >
        {/* the app icon */}
        <span className="relative size-[92px] shrink-0 overflow-hidden rounded-[22%] bg-black shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_0_0.5px_rgba(255,255,255,0.18)] sm:size-[128px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo.jpg" alt="" className="size-full scale-[1.18] object-cover" draggable={false} />
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.16),transparent_45%)]" />
        </span>

        <div className="min-w-0 flex-1">
          <h1 className="text-[clamp(2.6rem,7.5vw,5.2rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">Meet MAC</h1>
          <p className="mt-2 text-[clamp(1.05rem,2vw,1.35rem)] font-medium text-white/80">The {today?.getFullYear() ?? ''} Committee</p>
          <p className="text-[15px] text-white/50">Monash Association of Coding</p>
        </div>

        <div className="flex items-center gap-3 sm:pb-1">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={(e) => onOpen(e.currentTarget)}
            className="h-11 rounded-full bg-[#FFE330] px-8 text-[17px] font-bold text-[#252525] shadow-[0_8px_30px_rgba(255,227,48,0.25)] transition-[filter] hover:brightness-105"
          >
            Open
          </motion.button>
          <span className="text-[12px] leading-tight text-white/50">
            {count} people
            <br />
            {TEAM_APPS.length} teams
          </span>
        </div>
      </motion.div>
    </section>
  )
}

/** The strip of facts under an App Store header. */
function InfoStrip({ members }: { members: LabMember[] }) {
  const today = useToday()
  const directors = members.filter((m) => m.director)

  const cells = [
    { top: 'Committee', mid: String(members.length), bottom: <span>People</span> },
    { top: 'Teams', mid: String(TEAM_APPS.length), bottom: <span>Management to Outreach</span> },
    {
      top: 'Directors',
      mid: String(directors.length),
      bottom: (
        <span className="flex justify-center -space-x-1.5">
          {directors.slice(0, 5).map((m) => (
            <Avatar key={m.id} m={m} size={18} className="ring-2 ring-[#252525]" />
          ))}
        </span>
      ),
    },
    { top: 'Founded', mid: String(FOUNDED), bottom: <span>{today ? `${today.getFullYear() - FOUNDED} years running` : ''}</span> },
    { top: 'Open to', mid: 'Everyone', bottom: <span>Any degree, any year</span> },
  ]

  return (
    <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8">
      <dl className="flex min-w-max border-y border-white/10 py-4 lg:min-w-0">
        {cells.map((c, i) => (
          <div key={c.top} className={`flex min-w-[132px] flex-1 flex-col items-center gap-1 px-4 text-center ${i > 0 ? 'border-l border-white/10' : ''}`}>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.04em] text-white/40">{c.top}</dt>
            <dd className="text-[22px] font-bold leading-tight text-white/85">{c.mid}</dd>
            <dd className="h-[18px] text-[12px] text-white/40">{c.bottom}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const DEVICES = [
  ['desktop', Monitor, 'Desktop'],
  ['phone', Smartphone, 'Phone'],
] as const

function Preview({ members, onOpen }: { members: LabMember[]; onOpen: (g: GroupId, el: HTMLElement) => void }) {
  const rail = useRef<HTMLDivElement>(null)
  const [device, setDevice] = useState<Device>('desktop')

  // phones start on phone screenshots
  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches) setDevice('phone')
  }, [])

  const slide = (d: number) => {
    const el = rail.current

    if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-[22px] font-bold tracking-[-0.01em] text-white">Preview</h2>
        <div className="hidden gap-2 md:flex">
          <button onClick={() => slide(-1)} aria-label="Scroll back" className="grid size-8 place-items-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.14]">
            <ChevronLeft className="size-4" />
          </button>
          <button onClick={() => slide(1)} aria-label="Scroll forward" className="grid size-8 place-items-center rounded-full bg-white/[0.08] text-white/80 hover:bg-white/[0.14]">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div ref={rail} className="-mx-5 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8">
        {TEAM_APPS.map((a) => (
          <figure key={`${device}-${a.group}`} className={`shrink-0 snap-start ${device === 'desktop' ? 'w-[84%] sm:w-[62%] lg:w-[44%]' : 'w-[58%] sm:w-[34%] lg:w-[21%]'}`}>
            <div className={`relative overflow-hidden border border-white/[0.12] transition-transform duration-300 hover:-translate-y-1 ${device === 'desktop' ? 'rounded-[14px]' : 'rounded-[26px]'}`}>
              <Screenshot app={a} members={members} device={device} root={rail} />
              <button onClick={(e) => onOpen(a.group, e.currentTarget)} aria-label={`Open ${a.name}`} className="absolute inset-0" />
            </div>
            <figcaption className="mt-2.5 flex items-center gap-2 text-[13px] text-white/55">
              <AppIcon app={a} size={20} />
              {a.name}
            </figcaption>
          </figure>
        ))}
      </div>

      {/* the device switch under App Store screenshots */}
      <div className="mt-3 flex gap-5 text-[13px] font-medium">
        {DEVICES.map(([d, Icon, label]) => (
          <button key={d} onClick={() => setDevice(d)} aria-pressed={device === d} className={`flex items-center gap-1.5 transition-colors ${device === d ? 'text-white' : 'text-white/40 hover:text-white/70'}`}>
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

/** App Store chart rows: icon, name and subtitle, the button on the right. */
function Teams({ members, onOpen }: { members: LabMember[]; onOpen: (g: GroupId, el: HTMLElement) => void }) {
  const n = TEAM_APPS.length

  return (
    <section className="mt-12 border-t border-white/10 pt-8">
      <h2 className="text-[22px] font-bold tracking-[-0.01em] text-white">Teams</h2>
      <ul className="mt-3 grid grid-cols-1 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-5 sm:gap-x-10 lg:grid-cols-3 lg:grid-rows-4">
        {TEAM_APPS.map((a, i) => {
          const last = i === n - 1
          const edge = `${last ? 'border-transparent' : 'border-white/10'} ${last || i % 5 === 4 ? 'sm:border-transparent' : 'sm:border-white/10'} ${last || i % 4 === 3 ? 'lg:border-transparent' : 'lg:border-white/10'}`

          return (
            <li key={a.group} className="flex items-center gap-4">
              <motion.button whileTap={{ scale: 0.92 }} onClick={(e) => onOpen(a.group, e.currentTarget)} aria-label={`Open ${a.name}`} className="py-3">
                <AppIcon app={a} size={64} />
              </motion.button>
              <div className={`flex min-w-0 flex-1 items-center gap-3 self-stretch border-b ${edge}`}>
                <button onClick={(e) => onOpen(a.group, e.currentTarget)} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[16px] font-medium text-white">{a.name}</p>
                  <p className="truncate text-[13px] text-white/45">{a.kind}</p>
                  <p className="mt-0.5 text-[12px] text-white/30">{membersOf(members, a.group).length} people</p>
                </button>
                <OpenPill onClick={(e) => onOpen(a.group, e.currentTarget)} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** The Information table at the foot of an App Store page. */
function Information({ members }: { members: LabMember[] }) {
  const today = useToday()

  const rows = [
    ['Provider', 'Monash Association of Coding'],
    ['Category', 'Student club'],
    ['Committee', `${members.length} people across ${TEAM_APPS.length} teams`],
    ['Founded', String(FOUNDED)],
    ['Compatibility', 'Any degree, any year level'],
    ['Copyright', `© ${today?.getFullYear() ?? ''} Monash Association of Coding`],
  ]

  return (
    <section className="mt-12 border-t border-white/10 pt-8">
      <h2 className="text-[22px] font-bold tracking-[-0.01em] text-white">Information</h2>
      <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
        {rows.map(([k, v]) => (
          <div key={k} className="border-b border-white/10 py-3">
            <dt className="text-[12px] text-white/40">{k}</dt>
            <dd className="mt-0.5 text-[15px] text-white/85">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function StoreExperience({ members, hero, emoji }: { members: LabMember[]; hero: string | null; emoji: EmojiStyle }) {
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

  return (
    <EmojiContext.Provider value={emoji}>
      <main className="w-full pb-28 font-[family-name:var(--font-lab)]">
        <Hero hero={hero} count={members.length} onOpen={(el) => open('management', el)} />
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <InfoStrip members={members} />
          <Preview members={members} onOpen={open} />
          <Teams members={members} onOpen={open} />
          <Information members={members} />
        </div>
      </main>

      <AnimatePresence>
        {origin && <Viewer key="viewer" active={appFor(active)} dir={dir} members={members} origin={origin} onPick={pick} onStep={step} onClose={() => setOrigin(null)} />}
      </AnimatePresence>
    </EmojiContext.Provider>
  )
}
