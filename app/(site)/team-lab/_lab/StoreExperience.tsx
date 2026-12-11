'use client'

// SPIKE C v6: MAC as an App Store product page.
// Open launches a team's app straight away; inside, the pills hop between teams.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, useSpring, useTransform, type MotionValue, type PanInfo } from 'framer-motion'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Monitor, Smartphone } from 'lucide-react'
import { TeamAppView } from './apps'
import { TEAM_APPS, VIEWER_APPS, appFor, membersOf, type AppId, type LabMember, type TeamApp } from './teams'
import { AppIcon, EASE, EmojiContext, MacMark, useEscape, useToday, type EmojiStyle } from './ui'

const BLUE = '#0A84FF'

interface Origin {
  x: number
  y: number
}

function originOf(el: HTMLElement): Origin {
  const r = el.getBoundingClientRect()

  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function indexOf(g: AppId): number {
  return VIEWER_APPS.findIndex((a) => a.group === g)
}

/** Where a team's app is up to: not yet got, downloading, or ready to open. */
export type Install = 'get' | 'loading' | 'open'

/** How long one app takes to "download", and the gap between apps when getting them all. */
const DOWNLOAD_MS = 1500
const STAGGER_MS = 160
const INSTALLED_KEY = 'mac-team-lab-installed'

type Installs = ReadonlyMap<AppId, Install>

function installsFrom(installed: readonly string[]): Installs {
  return new Map(TEAM_APPS.map((a) => [a.group, installed.includes(a.group) ? 'open' : 'get']))
}

/** The App Store download ring: a short wait, then it fills, with the stop square inside. */
function DownloadRing({ size = 30 }: { size?: number }) {
  const r = 13

  return (
    <motion.span
      role="progressbar"
      aria-label="Downloading"
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <svg viewBox="0 0 30 30" className="absolute inset-0 -rotate-90" width={size} height={size}>
        <circle cx="15" cy="15" r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
        <motion.circle
          cx="15"
          cy="15"
          r={r}
          fill="none"
          stroke={BLUE}
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0.04 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.3, duration: (DOWNLOAD_MS - 400) / 1000, ease: [0.45, 0, 0.25, 1] }}
        />
      </svg>
      <span className="size-[9px] rounded-[2px]" style={{ background: BLUE }} />
    </motion.span>
  )
}

/** A row's App Store "GET" button. It opens the app straight away; only the header's Get downloads. */
function GetButton({ status, onOpen }: { status: Install; onOpen: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <span className="grid h-[30px] w-[74px] shrink-0 place-items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {status === 'loading' ? (
          <DownloadRing key="ring" />
        ) : (
          <motion.button
            key={status}
            onClick={onOpen}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.2 }}
            className="h-[30px] w-full rounded-full bg-white/[0.1] text-[15px] font-bold transition-[filter] hover:brightness-125 active:scale-95"
            style={{ color: BLUE }}
          >
            {status === 'open' ? 'Open' : 'Get'}
          </motion.button>
        )}
      </AnimatePresence>
    </span>
  )
}

// ---------------------------------------------------------------------------
// The viewer

function AppSwap({ app, members, dir, onPick }: { app: TeamApp; members: LabMember[]; dir: number; onPick: (g: AppId) => void }) {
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
          <TeamAppView app={app} members={membersOf(members, app.group)} onPick={onPick} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const TRAFFIC = [
  ['close', '#FF5F57', '×'],
  ['minimise', '#FEBC2E', '−'],
  ['zoom', '#28C840', '+'],
] as const

/**
 * Apple's Liquid Glass, as close as CSS gets without SVG refraction (which Safari won't render): a
 * smoky see-through fill that blurs what's under it, so it reads over light and dark apps alike, a
 * bright rim, a specular line along the top edge and a soft shadow.
 */
const GLASS =
  'border border-white/25 bg-[linear-gradient(180deg,rgba(70,70,74,0.42),rgba(40,40,44,0.5))] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-1px_0_rgba(255,255,255,0.08),inset_0_0_16px_rgba(255,255,255,0.06),0_12px_36px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150'

/** The title bar clock, set after mount so server and client markup match. */
function Clock() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const tick = () => setNow(new Date())

    tick()
    const id = window.setInterval(tick, 15_000)

    return () => window.clearInterval(id)
  }, [])

  return <span>{now?.toLocaleString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
}

/** Icons are drawn at DOCK_MAX and scaled, so they stay sharp; they rest at DOCK_MIN and swell to DOCK_PEAK. */
const DOCK_MAX = 84
const DOCK_MIN = 50
const DOCK_PEAK = 64

/** How far the swell reaches either side of the pointer, and the hovered icon's tilt. */
const DOCK_REACH = 110
const DOCK_TILT = -5

/**
 * One dock slot, like the macOS dock: the icon swells as the pointer nears it, rising out of the
 * dock and pushing its neighbours apart, with its name underneath.
 */
function DockItem({ label, title = label, mouseX, active, onClick, children }: { label: string; title?: string; mouseX: MotionValue<number>; active: boolean; onClick: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)

  const distance = useTransform(mouseX, (x) => {
    const b = ref.current?.getBoundingClientRect()

    return b ? x - (b.left + b.width / 2) : Infinity
  })

  const size = useSpring(useTransform(distance, [-DOCK_REACH, 0, DOCK_REACH], [DOCK_MIN, DOCK_PEAK, DOCK_MIN]), { mass: 0.1, stiffness: 200, damping: 18 })
  const scale = useTransform(size, (s) => s / DOCK_MAX)
  const width = useTransform(size, (s) => Math.max(72, s + 14))

  return (
    <motion.button ref={ref} whileHover="hover" onClick={onClick} aria-label={title} title={title} aria-current={active} style={{ width }} className="group flex shrink-0 flex-col items-center focus-visible:outline-none">
      <span className="relative block w-full" style={{ height: DOCK_MIN }}>
        <motion.span
          style={{ scale, width: DOCK_MAX, height: DOCK_MAX }}
          variants={{ hover: { rotate: DOCK_TILT } }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          className="absolute bottom-0 left-1/2 -ml-[42px] block origin-bottom drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]">
          {children}
        </motion.span>
      </span>
      <span className={`mt-1 size-1 rounded-full ${active ? 'bg-white/90' : 'bg-transparent'}`} />
      <span className={`mt-0.5 max-w-full truncate text-center text-[11px] leading-[14px] [text-shadow:0_1px_2px_rgba(0,0,0,0.5)] ${active ? 'font-semibold text-white' : 'text-white/75 group-hover:text-white'}`}>
        {label}
      </span>
    </motion.button>
  )
}

/** The dock: a glass shelf floating over the bottom of the app, MAC first to go back to the store, then every team, each named. */
function Dock({ active, onPick, onClose }: { active: AppId; onPick: (g: AppId) => void; onClose: () => void }) {
  const mouseX = useMotionValue(Infinity)

  return (
    <nav
      aria-label="Teams"
      onMouseMove={(e) => mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={`absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-end rounded-[26px] px-2 pb-1 pt-2 ${GLASS}`}
    >
      <DockItem label="Store" mouseX={mouseX} active={false} onClick={onClose}>
        <MacMark size={DOCK_MAX} className="!rounded-[22.5%]" />
      </DockItem>
      <span className="mx-1 mb-8 h-10 w-px shrink-0 self-end bg-white/25" />
      {VIEWER_APPS.map((a) => (
        <DockItem key={a.group} label={a.short ?? a.name} title={a.name} mouseX={mouseX} active={a.group === active} onClick={() => onPick(a.group)}>
          <AppIcon app={a} size={DOCK_MAX} />
        </DockItem>
      ))}
    </nav>
  )
}

/** Large screens: the team opens in one macOS window over the store, dragged by its title bar, with every team in its dock. */
function Desktop({ active, dir, members, onPick, onClose }: { active: TeamApp; dir: number; members: LabMember[]; onPick: (g: AppId) => void; onClose: () => void }) {
  const bounds = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const drag = useDragControls()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [zoomed, setZoomed] = useState(false)
  const count = membersOf(members, active.group).length

  const zoom = () => {
    // a filled screen sits square in the viewport, so drop wherever it was dragged
    void animate(x, 0, { duration: 0.35, ease: EASE })
    void animate(y, 0, { duration: 0.35, ease: EASE })
    setZoomed((z) => !z)
  }

  const traffic = { close: onClose, minimise: onClose, zoom }

  const startDrag = (e: React.PointerEvent) => {
    if (!zoomed) drag.start(e)
  }

  /** Lets the window go anywhere, then eases it back if its title bar ends up out of reach. */
  const keepOnScreen = () => {
    const screen = screenRef.current
    const area = bounds.current

    if (!screen || !area) return

    const r = screen.getBoundingClientRect()
    const b = area.getBoundingClientRect()
    const keep = 120
    const dx = Math.min(0, b.right - keep - r.left) + Math.max(0, b.left + keep - r.right)
    const dy = Math.max(0, b.top - r.top) + Math.min(0, b.bottom - 40 - r.top)

    if (dx) void animate(x, x.get() + dx, { type: 'spring', stiffness: 400, damping: 34 })

    if (dy) void animate(y, y.get() + dy, { type: 'spring', stiffness: 400, damping: 34 })
  }

  return (
    <div ref={bounds} className="pointer-events-none absolute inset-0 hidden lg:block">
      {/* dim the store so the window reads as the thing in front */}
      <div className="absolute inset-0 bg-black/55" />
      <motion.div
        ref={screenRef}
        layout
        data-window
        drag={!zoomed}
        dragListener={false}
        dragControls={drag}
        dragMomentum={false}
        onDragEnd={keepOnScreen}
        style={{ x, y }}
        transition={{ duration: 0.35, ease: EASE }}
        className={`pointer-events-auto absolute flex flex-col overflow-hidden border border-white/30 bg-[#1E1E1E] shadow-[0_40px_120px_rgba(0,0,0,0.8),0_0_0_1px_rgba(0,0,0,0.85)] ${
          zoomed ? 'inset-0' : 'inset-x-[max(3vw,calc(50%-640px))] bottom-[max(16px,calc(50%-420px))] top-[max(16px,calc(50%-420px))] rounded-xl'
        }`}
      >
        {/* title bar: the handle for dragging the window */}
        <div onPointerDown={startDrag} onDoubleClick={zoom} className="relative flex h-10 shrink-0 touch-none select-none items-center border-b border-white/10 bg-[#2A2A2A] px-3.5">
          <div className="group relative z-10 flex gap-2" onPointerDown={(e) => e.stopPropagation()}>
            {TRAFFIC.map(([kind, colour, glyph]) => (
              <button
                key={kind}
                onClick={traffic[kind]}
                aria-label={kind === 'zoom' ? (zoomed ? 'Restore window' : 'Fill the screen') : 'Close'}
                className="grid size-3 place-items-center rounded-full text-[10px] font-bold leading-none text-black/60"
                style={{ background: colour }}
              >
                <span className="opacity-0 group-hover:opacity-100">{glyph}</span>
              </button>
            ))}
          </div>
          {/* keyed so it fades in on each switch; no exit, so quick switching can't leave an old name up */}
          <motion.span
            key={active.group}
            className="pointer-events-none absolute inset-x-0 flex items-center justify-center gap-2 text-[13px] font-semibold text-white/85"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            <AppIcon app={active} size={16} />
            {active.name}
          </motion.span>
          <span className="pointer-events-none relative ml-auto flex gap-4 text-[12px] text-white/45">
            <span>{count} people</span>
            <Clock />
          </span>
        </div>

        {/* the team's app, with the dock floating over its foot; scrolling stays inside the app,
            only repaints itself, and leaves room at the end so nothing stays stuck under the dock */}
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col [contain:layout_paint] [&_.overflow-y-auto]:overscroll-contain [&_.overflow-y-auto]:pb-28 [&_.overflow-y-auto]:[will-change:scroll-position]">
            <AppSwap app={active} members={members} dir={dir} onPick={onPick} />
          </div>
          <Dock active={active.group} onPick={onPick} onClose={onClose} />
        </div>
      </motion.div>
    </div>
  )
}

/** Phones: every team in a list, opened from the title, like a picker. */
function TeamSheet({ active, members, onPick, onClose }: { active: AppId; members: LabMember[]; onPick: (g: AppId) => void; onClose: () => void }) {
  useEscape(true, onClose)

  const swipe = (_event: PointerEvent, info: PanInfo) => {
    if (info.offset.y > 60) onClose()
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <motion.button aria-label="Close teams" onClick={onClose} className="absolute inset-0 bg-black/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        role="dialog"
        aria-label="Teams"
        className="relative flex max-h-[85%] flex-col rounded-t-[14px] bg-[#2C2C2E] pb-[env(safe-area-inset-bottom)]"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 34, stiffness: 360 }}
      >
        <motion.div onPanEnd={swipe} className="shrink-0 touch-none px-4 pb-2 pt-2">
          <span className="mx-auto block h-1.5 w-9 rounded-full bg-white/25" />
          <div className="mt-2 flex items-center">
            <h2 className="text-[20px] font-bold text-white">Teams</h2>
            <button onClick={onClose} className="ml-auto text-[17px] font-semibold" style={{ color: BLUE }}>
              Done
            </button>
          </div>
        </motion.div>
        <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
          {VIEWER_APPS.map((a) => {
            const on = a.group === active

            return (
              <li key={a.group}>
                <button
                  onClick={() => {
                    onPick(a.group)
                    onClose()
                  }}
                  aria-current={on}
                  className="flex w-full items-center gap-3 text-left"
                >
                  <span className="py-2">
                    <AppIcon app={a} size={44} />
                  </span>
                  <span className="flex min-w-0 flex-1 items-center gap-3 self-stretch border-b border-white/10">
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[16px] text-white ${on ? 'font-semibold' : 'font-medium'}`}>{a.name}</span>
                      <span className="block truncate text-[13px] text-white/45">
                        {a.kind} · {membersOf(members, a.group).length} people
                      </span>
                    </span>
                    {on && <Check className="size-5 shrink-0" style={{ color: BLUE }} strokeWidth={2.5} />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </motion.div>
    </div>
  )
}

/** Phones: the app full screen, the title opening the team list, and every team named in a dock along the bottom. */
function Phone({ active, dir, members, onPick, onStep, onClose }: { active: TeamApp; dir: number; members: LabMember[]; onPick: (g: AppId) => void; onStep: (d: number) => void; onClose: () => void }) {
  const refs = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({})
  const [sheet, setSheet] = useState(false)
  const count = membersOf(members, active.group).length

  useEffect(() => {
    refs.current[active.group]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [active.group])

  const swipe = (_event: PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 60) onStep(info.offset.x < 0 ? 1 : -1)
    else if (info.offset.y > 90) onClose()
  }

  return (
    <div className="pointer-events-auto absolute inset-0 flex flex-col bg-[#1E1E1E] lg:hidden">
      <motion.div onPanEnd={swipe} className="flex h-14 shrink-0 touch-none items-center gap-3 border-b border-white/10 bg-[#161616] px-4">
        <button onClick={() => setSheet(true)} aria-haspopup="dialog" aria-expanded={sheet} className="-ml-1.5 flex min-w-0 items-center rounded-lg px-1.5 py-1 active:bg-white/10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={active.group} className="flex min-w-0 items-center gap-2.5" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
              <AppIcon app={active} size={28} />
              <span className="min-w-0 text-left leading-tight">
                <span className="block truncate text-[15px] font-semibold text-white">{active.name}</span>
                <span className="block text-[11px] text-white/45">{count} people</span>
              </span>
            </motion.span>
          </AnimatePresence>
          <ChevronDown className="ml-1.5 size-4 shrink-0 text-white/60" strokeWidth={2.5} />
        </button>
        <button onClick={onClose} className="ml-auto shrink-0 text-[17px] font-semibold" style={{ color: BLUE }}>
          Done
        </button>
      </motion.div>

      <AppSwap app={active} members={members} dir={dir} onPick={onPick} />

      {/* fades at both ends so it reads as a row that scrolls */}
      <nav
        aria-label="Teams"
        className="flex shrink-0 overflow-x-auto border-t border-white/10 bg-[#161616] px-2 pb-[max(6px,env(safe-area-inset-bottom))] pt-2 [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-28px),transparent)] [scrollbar-width:none]"
      >
        {VIEWER_APPS.map((a) => {
          const on = a.group === active.group

          return (
            <button
              key={a.group}
              ref={(el) => {
                refs.current[a.group] = el
              }}
              onClick={() => onPick(a.group)}
              aria-label={a.name}
              aria-current={on}
              className="flex w-[72px] shrink-0 flex-col items-center gap-1"
            >
              <span className={`transition-[transform,opacity] ${on ? '' : 'scale-90 opacity-60'}`}>
                <AppIcon app={a} size={40} />
              </span>
              <span className={`max-w-full truncate text-[11px] leading-[14px] ${on ? 'font-semibold text-white' : 'text-white/55'}`}>{a.short ?? a.name}</span>
            </button>
          )
        })}
      </nav>

      <AnimatePresence>{sheet && <TeamSheet active={active.group} members={members} onPick={onPick} onClose={() => setSheet(false)} />}</AnimatePresence>
    </div>
  )
}

function Viewer({ active, dir, members, origin, onPick, onStep, onClose }: { active: TeamApp; dir: number; members: LabMember[]; origin: Origin; onPick: (g: AppId) => void; onStep: (d: number) => void; onClose: () => void }) {
  // only phones cover the page, so only they stop it scrolling behind; html is the page's scroller
  useEffect(() => {
    if (!window.matchMedia('(max-width: 1023px)').matches) return

    const html = document.documentElement
    const prev = html.style.overflow

    html.style.overflow = 'hidden'

    return () => {
      html.style.overflow = prev
    }
  }, [])

  return (
    <motion.div
      role="dialog"
      aria-label={active.name}
      className="pointer-events-none fixed inset-0 z-[1000] font-[family-name:var(--font-lab)]"
      style={{ transformOrigin: `${origin.x}px ${origin.y}px` }}
      initial={{ opacity: 0, scale: 0.08 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } }}
      exit={{ opacity: 0, scale: 0.08, transition: { duration: 0.3, ease: [0.4, 0, 0.9, 0.4] } }}
    >
      <Desktop active={active} dir={dir} members={members} onPick={onPick} onClose={onClose} />
      <Phone active={active} dir={dir} members={members} onPick={onPick} onStep={onStep} onClose={onClose} />
    </motion.div>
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
          <TeamAppView app={app} members={membersOf(members, app.group)} />
        </div>
      )}
    </div>
  )
}

/** The big header button: Get downloads every team at once, a ring tracks them all, then Open. */
function HeroButton({ status, progress, onGet, onOpen }: { status: Install; progress: number; onGet: () => void; onOpen: (el: HTMLElement) => void }) {
  const pill = 'h-11 rounded-full bg-[#FFE330] px-8 text-[17px] font-bold text-[#252525] shadow-[0_8px_30px_rgba(255,227,48,0.25)] transition-[filter] hover:brightness-105'

  return (
    <span className="grid h-11 min-w-[124px] place-items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {status === 'loading' ? (
          <motion.span
            key="ring"
            role="progressbar"
            aria-label="Getting every team"
            aria-valuenow={Math.round(progress * 100)}
            className="relative grid size-11 place-items-center"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
              <circle cx="22" cy="22" r="19" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3.5" />
              <motion.circle cx="22" cy="22" r="19" fill="none" stroke="#FFE330" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: 0.03 }} animate={{ pathLength: Math.max(0.03, progress) }} transition={{ duration: 0.5, ease: EASE }} />
            </svg>
            <span className="size-3 rounded-[3px] bg-[#FFE330]" />
          </motion.span>
        ) : (
          <motion.button
            key={status}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => (status === 'open' ? onOpen(e.currentTarget) : onGet())}
            className={pill}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {status === 'open' ? 'Open' : 'Get'}
          </motion.button>
        )}
      </AnimatePresence>
    </span>
  )
}

function Hero({ hero, status, progress, onGet, onOpen }: { hero: string | null; status: Install; progress: number; onGet: () => void; onOpen: (el: HTMLElement) => void }) {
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

        <div className="flex items-center sm:pb-1">
          <HeroButton status={status} progress={progress} onGet={onGet} onOpen={onOpen} />
        </div>
      </motion.div>
    </section>
  )
}

/** The strip of facts under an App Store header. */
function InfoStrip({ members }: { members: LabMember[] }) {
  const cells = [
    { top: 'Committee', mid: String(members.length) },
    { top: 'Teams', mid: String(TEAM_APPS.length) },
    { top: 'Directors', mid: String(members.filter((m) => m.director).length) },
    { top: 'Founded', mid: String(FOUNDED) },
  ]

  return (
    <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8">
      <dl className="flex min-w-max border-y border-white/10 py-4 lg:min-w-0">
        {cells.map((c, i) => (
          <div key={c.top} className={`flex min-w-[132px] flex-1 flex-col items-center gap-1 px-4 text-center ${i > 0 ? 'border-l border-white/10' : ''}`}>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.04em] text-white/40">{c.top}</dt>
            <dd className="text-[22px] font-bold leading-tight text-white/85">{c.mid}</dd>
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

function Preview({ members, onOpen }: { members: LabMember[]; onOpen: (g: AppId, el: HTMLElement) => void }) {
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

/** Rows per column in the Teams list: two columns on tablets, three on desktops. Keep sm:grid-rows-6 and lg:grid-rows-4 below in step. */
const SM_ROWS = Math.ceil(VIEWER_APPS.length / 2)
const LG_ROWS = Math.ceil(VIEWER_APPS.length / 3)

/** App Store chart rows: icon, name and subtitle, the button on the right. Everyone comes first and is always ready to open. */
function Teams({ members, installs, onOpen }: { members: LabMember[]; installs: Installs; onOpen: (g: AppId, el: HTMLElement) => void }) {
  const n = VIEWER_APPS.length

  return (
    <section id="teams" className="mt-12 scroll-mt-24 border-t border-white/10 pt-8">
      <h2 className="text-[22px] font-bold tracking-[-0.01em] text-white">Teams</h2>
      <ul className="mt-3 grid grid-cols-1 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-6 sm:gap-x-10 lg:grid-cols-3 lg:grid-rows-4">
        {VIEWER_APPS.map((a, i) => {
          const last = i === n - 1
          const edge = `${last ? 'border-transparent' : 'border-white/10'} ${last || i % SM_ROWS === SM_ROWS - 1 ? 'sm:border-transparent' : 'sm:border-white/10'} ${last || i % LG_ROWS === LG_ROWS - 1 ? 'lg:border-transparent' : 'lg:border-white/10'}`
          const status = a.group === 'everyone' ? 'open' : (installs.get(a.group) ?? 'get')
          // tapping the app itself never waits on a download: it opens straight away
          const tap = (e: React.MouseEvent<HTMLButtonElement>) => onOpen(a.group, e.currentTarget)

          return (
            <li key={a.group} className="flex items-center gap-4">
              <motion.button whileTap={{ scale: 0.92 }} onClick={tap} aria-label={`Open ${a.name}`} className="py-3">
                <AppIcon app={a} size={64} />
              </motion.button>
              <div className={`flex min-w-0 flex-1 items-center gap-3 self-stretch border-b ${edge}`}>
                <button onClick={tap} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[16px] font-medium text-white">{a.name}</p>
                  <p className="truncate text-[13px] text-white/45">{a.kind}</p>
                  <p className="mt-0.5 text-[12px] text-white/30">{membersOf(members, a.group).length} people</p>
                </button>
                <GetButton status={status} onOpen={(e) => onOpen(a.group, e.currentTarget)} />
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
  const [active, setActive] = useState<AppId>('management')
  const [dir, setDir] = useState(1)
  const [origin, setOrigin] = useState<Origin | null>(null)
  const [installs, setInstalls] = useState(() => installsFrom([]))
  const timers = useRef<number[]>([])

  // remember what was installed last visit, read after mount so server and client markup match
  useEffect(() => {
    const saved = window.localStorage.getItem(INSTALLED_KEY)?.split(',') ?? []

    setInstalls(installsFrom(saved))

    const pending = timers.current

    return () => pending.forEach((t) => window.clearTimeout(t))
  }, [])

  const setInstall = (g: AppId, status: Install) => {
    setInstalls((prev) => {
      const next = new Map(prev).set(g, status)

      window.localStorage.setItem(INSTALLED_KEY, TEAM_APPS.flatMap((a) => (next.get(a.group) === 'open' ? [a.group] : [])).join(','))

      return next
    })
  }

  /** Downloads the given teams one after another, each ring starting a beat after the last. */
  const get = (groups: AppId[]) => {
    groups.forEach((g, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setInstall(g, 'loading')
          timers.current.push(window.setTimeout(() => setInstall(g, 'open'), DOWNLOAD_MS))
        }, i * STAGGER_MS),
      )
    })
  }

  const getAll = () => {
    const todo = TEAM_APPS.flatMap((a) => (installs.get(a.group) === 'get' ? [a.group] : []))

    get(todo)
    // bring the Teams list into view so the downloads can be seen
    document.getElementById('teams')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const statuses = [...installs.values()]
  const done = statuses.filter((st) => st === 'open').length
  const heroStatus: Install = done === statuses.length ? 'open' : statuses.includes('loading') ? 'loading' : 'get'

  const open = (g: AppId, el: HTMLElement) => {
    // opening an app counts as having it, so its button reads Open from then on
    if (installs.get(g) === 'get') setInstall(g, 'open')
    setDir(1)
    setActive(g)
    setOrigin(originOf(el))
  }

  const pick = useCallback(
    (g: AppId) => {
      setDir(indexOf(g) >= indexOf(active) ? 1 : -1)
      setActive(g)
    },
    [active],
  )

  const step = useCallback(
    (d: number) => {
      setDir(d)
      setActive(VIEWER_APPS[(indexOf(active) + d + VIEWER_APPS.length) % VIEWER_APPS.length]!.group)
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
        <Hero hero={hero} status={heroStatus} progress={done / statuses.length} onGet={getAll} onOpen={(el) => open('management', el)} />
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <InfoStrip members={members} />
          <Preview members={members} onOpen={open} />
          <Teams members={members} installs={installs} onOpen={open} />
          <Information members={members} />
        </div>
      </main>

      <AnimatePresence>
        {origin && <Viewer key="viewer" active={appFor(active)} dir={dir} members={members} origin={origin} onPick={pick} onStep={step} onClose={() => setOrigin(null)} />}
      </AnimatePresence>
    </EmojiContext.Provider>
  )
}
