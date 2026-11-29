'use client'

// SPIKE: the per-team "app" interiors. Every shell renders these inside its own frame,
// so the skins size themselves to their container (Tailwind container queries).
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Linkedin, Play, X } from 'lucide-react'
import { DiscordSkin } from './discord'
import { BnbSkin, GramSkin, LinkedInSkin, MapSkin } from './more-skins'
import { appFor, fluentUrl, seed, type LabMember, type TeamApp } from './teams'

// ---------------------------------------------------------------------------
// Shared bits

export type EmojiStyle = 'fluent' | 'native'

export const EmojiContext = createContext<EmojiStyle>('fluent')

export function Emoji({ app, size }: { app: TeamApp; size: number }) {
  const style = useContext(EmojiContext)

  if (style === 'native') {
    return (
      <span aria-hidden style={{ fontSize: size * 0.82, lineHeight: 1 }}>
        {app.emoji.native}
      </span>
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={fluentUrl(app.emoji.fluent)} alt="" width={size} height={size} draggable={false} style={{ width: size, height: size }} />
}

export function AppIcon({ app, size = 60 }: { app: TeamApp; size?: number }) {
  return (
    <div
      className="relative grid place-items-center overflow-hidden shadow-[0_8px_20px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]"
      style={{ width: size, height: size, borderRadius: size * 0.235, background: app.tile }}
    >
      <Emoji app={app} size={size * 0.64} />
    </div>
  )
}

export function Avatar({ m, size = 44, ring }: { m: LabMember; size?: number; ring?: string }) {
  const style = { width: size, height: size, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }

  if (!m.photo) {
    return (
      <div className="grid shrink-0 place-items-center rounded-full bg-[#FFE330] font-bold text-[#252525]" style={{ ...style, fontSize: size * 0.38 }}>
        {m.first.charAt(0)}
      </div>
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.photo} alt={m.name} className="shrink-0 rounded-full object-cover" style={style} draggable={false} />
}

export function Photo({ m, className }: { m: LabMember; className?: string }) {
  if (!m.photo) {
    return <div className={`grid place-items-center bg-[#FFE330] text-4xl font-bold text-[#252525] ${className ?? ''}`}>{m.first.charAt(0)}</div>
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.photo} alt={m.name} className={`object-cover ${className ?? ''}`} draggable={false} />
}

export function PersonSheet({ m, onClose }: { m: LabMember | null; onClose: () => void }) {
  useEffect(() => {
    if (!m) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [m, onClose])

  return (
    <AnimatePresence>
      {m && (
        <motion.div className="absolute inset-0 z-40 flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Close" className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            className="relative w-full rounded-t-2xl border-t border-white/15 bg-[#1E1E1E] p-5 pb-7 text-white"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 80 && onClose()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/25" />
            <div className="flex items-center gap-4">
              <Photo m={m} className="size-24 rounded-3xl" />
              <div className="min-w-0">
                <p className="text-xl font-bold leading-tight">{m.name}</p>
                <p className="text-sm text-white/70">{m.role}</p>
                <p className="mt-1 text-xs text-white/45">{appFor(m.team).teamName}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {m.director && <span className="rounded-full bg-[#FFE330] px-3 py-1 font-semibold text-[#252525]">Leads the team</span>}
            </div>
            {m.linkedIn && (
              <a
                href={m.linkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-2 rounded-md bg-accent py-3 text-sm font-extrabold uppercase tracking-[0.09em] text-accent-foreground"
              >
                <Linkedin className="size-4" /> Connect on LinkedIn
              </a>
            )}
            {!m.linkedIn && <p className="mt-5 text-center text-sm text-white/45">No LinkedIn shared yet</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ---------------------------------------------------------------------------
// Calendar (Events)

function CalendarSkin({ members }: { members: LabMember[] }) {
  const [sel, setSel] = useState<LabMember | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(false)

  useEffect(() => {
    const el = box.current

    if (!el) return
    const ro = new ResizeObserver(([e]) => setWide((e?.contentRect.width ?? 0) > 720))

    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  const days = wide ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : ['Mon', 'Tue', 'Wed']
  const cols = days.length
  const rows = Math.ceil(members.length / cols)
  const template = `44px repeat(${cols}, 1fr)`

  return (
    <div ref={box} className="@container relative flex h-full flex-col bg-[#1C1C1E] text-white">
      <div className="flex items-end justify-between px-4 pb-2 pt-3">
        <p className="text-[28px] font-bold leading-none">
          Events <span className="text-[#E5484D]">week</span>
        </p>
        <span className="text-xs text-white/50">{members.length} people</span>
      </div>
      <div className="grid border-b border-white/10 px-2 pb-2 text-center text-xs" style={{ gridTemplateColumns: template }}>
        <span />
        {days.map((d, i) => (
          <span key={d} className={i === 0 ? 'font-semibold text-[#E5484D]' : 'text-white/60'}>
            {d}
          </span>
        ))}
      </div>
      <div className="relative flex-1 overflow-y-auto px-2 pt-2">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: template, gridTemplateRows: `repeat(${rows}, minmax(120px,auto))` }}>
          {Array.from({ length: rows }, (_, r) => (
            <span key={`t${r}`} className="pt-1 text-[10px] text-white/40" style={{ gridColumn: 1, gridRow: r + 1 }}>
              {((8 + r * 2) % 12) + 1} {8 + r * 2 + 1 < 12 ? 'am' : 'pm'}
            </span>
          ))}
          {members.map((m, i) => (
            <motion.button
              key={m.id}
              onClick={() => setSel(m)}
              whileTap={{ scale: 0.96 }}
              className={`flex flex-col overflow-hidden rounded-lg border-l-4 text-left ${m.director ? 'border-[#FFE330] bg-[#FFE330]/15' : 'border-[#E5484D] bg-[#E5484D]/15'}`}
              style={{ gridColumn: (i % cols) + 2, gridRow: Math.floor(i / cols) + 1 }}
            >
              <Photo m={m} className="aspect-square w-full" />
              <span className="px-1.5 pt-1 text-[11px] font-semibold leading-tight">{m.first}</span>
              <span className="px-1.5 pb-1.5 text-[10px] leading-tight text-white/60">{m.role}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <PersonSheet m={sel} onClose={() => setSel(null)} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Canvas (Design)

const CURSOR_COLOURS = ['#F24E1E', '#0ACF83', '#1ABCFE', '#FF7262', '#A259FF']

function CanvasSkin({ members }: { members: LabMember[] }) {
  const area = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<string | null>(members[0]?.id ?? null)
  const selected = members.find((m) => m.id === sel)

  return (
    <div className="@container flex h-full bg-[#2C2C2C] text-white">
      <aside className="hidden w-44 shrink-0 border-r border-white/10 bg-[#1E1E1E] p-3 text-xs @2xl:block">
        <p className="mb-2 font-semibold">Layers</p>
        {members.map((m) => (
          <button
            key={m.id}
            onClick={() => setSel(m.id)}
            className={`block w-full truncate rounded px-2 py-1 text-left ${sel === m.id ? 'bg-[#A259FF]/30' : 'hover:bg-white/5'}`}
          >
            # {m.first}
          </button>
        ))}
      </aside>
      <div ref={area} className="relative flex-1 overflow-hidden" style={{ backgroundImage: 'radial-gradient(#ffffff14 1px, transparent 1px)', backgroundSize: '16px 16px' }}>
        <p className="absolute left-3 top-2 text-[11px] text-white/40">Drag the frames around</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 p-4 pt-10 @lg:grid-cols-3 @3xl:grid-cols-4">
          {members.map((m) => (
            <motion.div
              key={m.id}
              drag
              dragConstraints={area}
              dragMomentum={false}
              onPointerDown={() => setSel(m.id)}
              whileDrag={{ scale: 1.05, zIndex: 20 }}
              className="relative cursor-grab active:cursor-grabbing"
            >
              <span className="absolute -top-4 left-0 text-[10px] text-white/50">{m.director ? 'Director' : 'Officer'}</span>
              <div className={`relative ${sel === m.id ? 'outline outline-2 outline-[#A259FF]' : ''}`}>
                <Photo m={m} className="pointer-events-none aspect-square w-full" />
                {sel === m.id &&
                  ['-left-1 -top-1', '-right-1 -top-1', '-bottom-1 -left-1', '-bottom-1 -right-1'].map((p) => (
                    <span key={p} className={`absolute size-2 border border-[#A259FF] bg-white ${p}`} />
                  ))}
              </div>
              <span
                className="absolute -bottom-3 right-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                style={{ background: CURSOR_COLOURS[seed(m.id, CURSOR_COLOURS.length)] }}
              >
                {m.first}
              </span>
            </motion.div>
          ))}
        </div>
        {members.slice(0, 3).map((m, i) => (
          <motion.div
            key={`cur-${m.id}`}
            className="pointer-events-none absolute left-0 top-0 z-30 flex items-start"
            animate={{ x: [40 + i * 60, 220 - i * 30, 120 + i * 40, 40 + i * 60], y: [80 + i * 90, 160 + i * 40, 300 - i * 50, 80 + i * 90] }}
            transition={{ duration: 9 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill={CURSOR_COLOURS[i]}>
              <path d="M1 1l5 14 2-6 6-2z" />
            </svg>
            <span className="ml-0.5 mt-3 rounded px-1.5 text-[10px] font-semibold" style={{ background: CURSOR_COLOURS[i] }}>
              {m.first}
            </span>
          </motion.div>
        ))}
      </div>
      <aside className="hidden w-52 shrink-0 border-l border-white/10 bg-[#1E1E1E] p-3 text-xs @xl:block">
        <p className="mb-3 font-semibold">Design</p>
        {selected && (
          <dl className="space-y-2">
            <div>
              <dt className="text-white/40">Name</dt>
              <dd>{selected.name}</dd>
            </div>
            <div>
              <dt className="text-white/40">Role</dt>
              <dd>{selected.role}</dd>
            </div>
            {selected.linkedIn && (
              <a href={selected.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-2 block rounded bg-[#0D99FF] px-2 py-1.5 text-center font-semibold">
                Open LinkedIn
              </a>
            )}
          </dl>
        )}
      </aside>
    </div>
  )
}

// ---------------------------------------------------------------------------
// MACtube (Media)

function TubeSkin({ members }: { members: LabMember[] }) {
  const filters = ['All', 'Directors', 'Short form', 'Long form'] as const
  const [f, setF] = useState<(typeof filters)[number]>('All')
  const [playing, setPlaying] = useState<LabMember | null>(null)

  const list = members.filter((m) =>
    f === 'All' ? true : f === 'Directors' ? m.director : f === 'Short form' ? /short/i.test(m.role) : /long/i.test(m.role),
  )

  return (
    <div className="@container relative h-full overflow-hidden bg-[#0F0F0F] text-white">
      <div className="h-full overflow-y-auto">
        <div className="sticky top-0 z-10 bg-[#0F0F0F] px-3 pb-2 pt-3">
          <div className="flex items-center gap-1.5">
            <span className="grid h-5 w-7 place-items-center rounded-md bg-[#FF0033]">
              <Play className="size-3 fill-white" />
            </span>
            <span className="text-lg font-bold tracking-tighter">Media</span>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {filters.map((x) => (
              <button
                key={x}
                onClick={() => setF(x)}
                className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium ${f === x ? 'bg-white text-black' : 'bg-white/10'}`}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
        <motion.div layout className="grid gap-x-3 gap-y-5 p-3 @lg:grid-cols-2 @3xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((m) => (
              <motion.button
                layout
                key={m.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => setPlaying(m)}
                className="text-left"
              >
                <div className="relative overflow-hidden rounded-xl">
                  <Photo m={m} className="aspect-video w-full" />
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1 text-[11px]">
                    {seed(m.id, 12) + 1}:{String(seed(m.id + 'x', 60)).padStart(2, '0')}
                  </span>
                </div>
                <div className="mt-2 flex gap-2">
                  <Avatar m={m} size={32} />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug">Meet {m.first}, our {m.role}</p>
                    <p className="text-xs text-white/50">MAC Media · {seed(m.id, 90) + 5}K views</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <AnimatePresence>
        {playing && (
          <motion.div
            className="absolute inset-0 z-20 flex flex-col bg-[#0F0F0F]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
          >
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              <motion.div className="size-full" animate={{ scale: [1, 1.12] }} transition={{ duration: 12, ease: 'linear' }}>
                <Photo m={playing} className="size-full" />
              </motion.div>
              <motion.div className="absolute bottom-0 left-0 h-1 bg-[#FF0033]" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 12, ease: 'linear' }} />
              <button onClick={() => setPlaying(null)} aria-label="Close video" className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5">
                <X className="size-4" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-lg font-bold leading-snug">Meet {playing.first}, our {playing.role}</p>
              <p className="mt-1 text-xs text-white/50">{seed(playing.id, 90) + 5}K views · MAC Media</p>
              {playing.linkedIn && (
                <a href={playing.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
                  Subscribe on LinkedIn
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Notion-ish (Projects)

function NotionSkin({ members }: { members: LabMember[] }) {
  const [peek, setPeek] = useState<LabMember | null>(null)

  return (
    <div className="@container relative flex h-full bg-white text-[#37352F]">
      <aside className="hidden w-48 shrink-0 bg-[#F7F7F5] p-3 text-[13px] @2xl:block">
        <p className="mb-3 flex items-center gap-2 font-semibold">
          <span className="grid size-5 place-items-center rounded bg-[#FFE330] text-[10px]">M</span> MAC Projects
        </p>
        <p className="mb-1 text-xs text-[#91918E]">Team</p>
        {members.map((m) => (
          <button key={m.id} onClick={() => setPeek(m)} className="block w-full truncate rounded px-2 py-0.5 text-left hover:bg-black/5">
            📄 {m.first}
          </button>
        ))}
      </aside>
      <div className="flex-1 overflow-y-auto">
        <div className="h-24 bg-[linear-gradient(120deg,#FFE330,#FFB800)]" />
        <div className="px-5 pb-8 @lg:px-10">
          <div className="-mt-7 text-5xl">⚡</div>
          <h2 className="mt-2 text-2xl font-bold">Meet the Projects Team!</h2>
          <p className="mt-1 text-xs text-[#91918E]">MAC · {members.length} members · Active workspace</p>
          <div className="mt-5 grid grid-cols-2 gap-3 @xl:grid-cols-3 @3xl:grid-cols-4">
            {members.map((m) => (
              <motion.button
                key={m.id}
                whileHover={{ y: -2 }}
                onClick={() => setPeek(m)}
                className="overflow-hidden rounded-lg border border-[#E9E9E7] text-left shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              >
                <Photo m={m} className="aspect-[4/3] w-full" />
                <p className="truncate px-2.5 py-2 text-[13px] font-medium">
                  {m.first}
                  {m.director ? ' (Director)' : ''}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {peek && (
          <motion.aside
            className="absolute inset-y-0 right-0 z-20 w-full border-l border-[#E9E9E7] bg-white p-5 shadow-[-8px_0_24px_rgba(0,0,0,0.08)] @xl:w-[55%]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 300 }}
          >
            <button onClick={() => setPeek(null)} className="mb-4 text-sm text-[#91918E]">
              ✕ Close peek
            </button>
            <Photo m={peek} className="aspect-square w-28 rounded-lg" />
            <h3 className="mt-3 text-2xl font-bold">{peek.name}</h3>
            <dl className="mt-4 grid grid-cols-[96px_1fr] gap-y-2 text-sm">
              <dt className="text-[#91918E]">Role</dt>
              <dd>
                <span className="rounded bg-[#FBF3DB] px-1.5 py-0.5">{peek.role}</span>
              </dd>
              <dt className="text-[#91918E]">Team</dt>
              <dd>Projects</dd>
              {peek.linkedIn && (
                <>
                  <dt className="text-[#91918E]">LinkedIn</dt>
                  <dd>
                    <a className="underline" href={peek.linkedIn} target="_blank" rel="noopener noreferrer">
                      Profile
                    </a>
                  </dd>
                </>
              )}
            </dl>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------

export function TeamAppView({ app, members }: { app: TeamApp; members: LabMember[] }) {
  switch (app.skin) {
    case 'discord':
      return <DiscordSkin members={members} />
    case 'calendar':
      return <CalendarSkin members={members} />
    case 'canvas':
      return <CanvasSkin members={members} />
    case 'tube':
      return <TubeSkin members={members} />
    case 'notion':
      return <NotionSkin members={members} />
    case 'gram':
      return <GramSkin members={members} />
    case 'bnb':
      return <BnbSkin members={members} />
    case 'linkedin':
      return <LinkedInSkin members={members} />
    case 'map':
      return <MapSkin members={members} />
  }
}
