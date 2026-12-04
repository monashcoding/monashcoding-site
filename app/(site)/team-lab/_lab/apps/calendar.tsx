'use client'

// SPIKE: Events as Google Calendar (dark), as on the Instagram slide.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlignLeft, ChevronDown, Clock, Linkedin, Mail, Menu, Search, Trash2, Pencil, X } from 'lucide-react'
import type { LabMember } from '../teams'
import { MacMark, Photo, shortNames, useEscape, useToday } from '../ui'

const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const HOUR = 118

const CALS = [
  { id: 'events', name: 'Events', colour: '#A142F4' },
  { id: 'comps', name: 'Competitions', colour: '#33B679' },
  { id: 'workshops', name: 'Workshops', colour: '#4285F4' },
  { id: 'socials', name: 'Socials', colour: '#F6BF26' },
] as const

// an hour each, the same size as a person's tile, and never overlapping, even when there's only one spare day
const BLOCKS = [
  { cal: 'events', title: 'Meet Events', place: 'LTB 132', start: 2, len: 1 },
  { cal: 'comps', title: 'Competitions Meeting', place: 'G02', start: 1, len: 1 },
  { cal: 'workshops', title: 'Intro to Git workshop', place: 'Woodside 105', start: 0, len: 1 },
  { cal: 'socials', title: 'Board games night', place: 'Campus Centre', start: 3, len: 1 },
] as const

function GooglePlus({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 36 36" width={size} height={size}>
      <path fill="#34A853" d="M16 16v14h4V20z" />
      <path fill="#4285F4" d="M30 16H20l-4 4h14z" />
      <path fill="#FBBC05" d="M6 16v4h10l4-4z" />
      <path fill="#EA4335" d="M20 16V6h-4v14z" />
    </svg>
  )
}

function MiniMonth({ today }: { today: Date }) {
  const first = new Date(today.getFullYear(), today.getMonth(), 1)
  const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const cells = [...Array<null>(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]

  return (
    <div className="px-3 text-[11px]">
      <p className="mb-2 px-1 text-sm font-medium text-[#E3E3E3]">{today.toLocaleString('en-AU', { month: 'long', year: 'numeric' })}</p>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[#C4C7C5]">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="py-0.5">
            {d}
          </span>
        ))}
        {cells.map((d, i) => (
          <span key={i} className={`mx-auto grid size-6 place-items-center rounded-full ${d === today.getDate() ? 'bg-[#A8C7FA] font-semibold text-[#062E6F]' : ''}`}>
            {d ?? ''}
          </span>
        ))}
      </div>
    </div>
  )
}

function Detail({ m, date, onClose }: { m: LabMember; date: string; onClose: () => void }) {
  useEscape(true, onClose)

  return (
    <motion.div className="absolute inset-0 z-30 grid place-items-end bg-black/40 @2xl:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-[28px] bg-[#2D2F31] p-5 text-[#E3E3E3] shadow-2xl @2xl:w-[440px] @2xl:rounded-[28px]"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 340 }}
      >
        <div className="flex justify-end gap-1 text-[#C4C7C5]">
          <span className="grid size-9 place-items-center rounded-full">
            <Pencil className="size-[18px]" />
          </span>
          <span className="grid size-9 place-items-center rounded-full">
            <Trash2 className="size-[18px]" />
          </span>
          <span className="grid size-9 place-items-center rounded-full">
            <Mail className="size-[18px]" />
          </span>
          <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-white/10">
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-1 flex gap-4">
          <span className={`mt-2 size-4 shrink-0 rounded ${m.director ? 'bg-[#F6BF26]' : 'bg-[#A142F4]'}`} />
          <div className="min-w-0">
            <p className="text-[22px] leading-tight">Coffee with {m.first}</p>
            <p className="mt-1 text-sm text-[#C4C7C5]">{date} · 10:00 – 10:30am</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <Photo m={m} className="size-16 shrink-0 rounded-2xl" />
          <div className="min-w-0 text-sm">
            <p className="font-medium">{m.name}</p>
            <p className={m.director ? 'text-[#FDD663]' : 'text-[#C4C7C5]'}>{m.role}</p>
          </div>
        </div>
        <div className="mt-4 space-y-3 text-sm text-[#C4C7C5]">
          <p className="flex items-center gap-4">
            <Clock className="size-4" /> 30 minutes before
          </p>
          <p className="flex items-center gap-4">
            <AlignLeft className="size-4" /> Say hi at the next MAC event
          </p>
        </div>
        {m.linkedIn ? (
          <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-5 flex h-10 items-center justify-center gap-2 rounded-full bg-[#A8C7FA] text-sm font-medium text-[#062E6F]">
            <Linkedin className="size-4" /> Connect on LinkedIn
          </a>
        ) : (
          <p className="mt-5 text-center text-sm text-[#8E918F]">No LinkedIn shared yet</p>
        )}
      </motion.div>
    </motion.div>
  )
}

export function CalendarSkin({ members }: { members: LabMember[] }) {
  const today = useToday()
  const names = shortNames(members)
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [sel, setSel] = useState<LabMember | null>(null)
  const [shown, setShown] = useState<Set<string>>(() => new Set(CALS.map((c) => c.id)))

  useEffect(() => {
    const el = box.current

    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e?.contentRect.width ?? 0))

    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  const sidebar = width >= 900
  const people = width >= 1100 ? 5 : width >= 720 ? 4 : 3
  const cols = people + (sidebar ? 2 : 1)
  const rows = Math.ceil(members.length / people)
  const start = today ?? new Date(2026, 0, 1)
  const days = Array.from({ length: cols }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  const gutter = 56
  const template = `${gutter}px repeat(${people}, minmax(0,1fr)) repeat(${cols - people}, minmax(0,${sidebar ? '1fr' : '0.55fr'}))`
  const nowTop = HOUR * 2.6

  const toggle = (id: string) =>
    setShown((s) => {
      const n = new Set(s)

      if (n.has(id)) n.delete(id)
      else n.add(id)

      return n
    })

  return (
    <div ref={box} className="@container relative flex h-full flex-col overflow-hidden bg-[#1F1F1F] text-[#E3E3E3]">
      <header className="flex h-16 shrink-0 items-center gap-3 px-3">
        <span className="grid size-10 place-items-center rounded-full text-[#C4C7C5]">
          <Menu className="size-6" />
        </span>
        <span className="flex items-center gap-1.5 text-[26px]">
          Events <ChevronDown className="size-5 text-[#C4C7C5]" />
        </span>
        <span className="ml-auto grid size-10 place-items-center text-[#C4C7C5]">
          <Search className="size-[22px]" />
        </span>
        <span className="relative grid size-10 place-items-center text-[#C4C7C5]">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
            <path d="M3.5 9h17" />
          </svg>
          <span className="absolute top-[15px] text-[9px] font-bold">{start.getDate()}</span>
        </span>
        <MacMark size={34} />
      </header>

      <div className="flex min-h-0 flex-1">
        {sidebar && (
          <aside className="w-[240px] shrink-0 overflow-y-auto pb-6 pt-1">
            <span className="mb-5 ml-3 flex h-14 w-fit items-center gap-3 rounded-2xl bg-[#37393B] pl-4 pr-6 text-sm font-medium shadow-md">
              <GooglePlus size={26} /> Create
            </span>
            {today && <MiniMonth today={today} />}
            <p className="mb-1 mt-6 px-4 text-sm font-medium">My calendars</p>
            {CALS.map((c) => (
              <button key={c.id} onClick={() => toggle(c.id)} className="flex w-full items-center gap-3 px-4 py-1.5 text-sm hover:bg-white/5">
                <span className="grid size-[18px] place-items-center rounded-[3px] border-2" style={{ borderColor: c.colour, background: shown.has(c.id) ? c.colour : 'transparent' }}>
                  {shown.has(c.id) && (
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="#1F1F1F" strokeWidth="4">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  )}
                </span>
                {c.name}
              </button>
            ))}
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-tl-2xl bg-[#131314]">
          {/* day headers */}
          <div className="grid shrink-0 pb-2 pt-3" style={{ gridTemplateColumns: template }}>
            <span />
            {days.map((d, i) => (
              <span key={i} className="flex flex-col items-center gap-1 overflow-hidden">
                <span className={`text-[11px] font-medium ${i === 0 ? 'text-[#A8C7FA]' : 'text-[#C4C7C5]'}`}>{DOW[d.getDay()]}</span>
                <span className={`grid size-11 place-items-center rounded-full text-[22px] ${i === 0 ? 'bg-[#A8C7FA] text-[#062E6F]' : ''}`}>{d.getDate()}</span>
              </span>
            ))}
          </div>

          <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden pt-3">
            <div className="relative grid" style={{ gridTemplateColumns: template, gridTemplateRows: `repeat(${rows + 1}, ${HOUR}px)` }}>
              {/* hour lines and labels */}
              {Array.from({ length: rows + 1 }, (_, r) => (
                <div key={`h${r}`} className="relative border-t border-[#444746]" style={{ gridColumn: `1 / -1`, gridRow: r + 1 }}>
                  <span className="absolute -top-2.5 left-0 w-[50px] bg-[#131314] pr-2 text-right text-[11px] text-[#C4C7C5]">{((8 + r - 1) % 12) + 1} {8 + r < 12 ? 'am' : 'pm'}</span>
                </div>
              ))}
              {days.map((_, c) => (
                <span key={`v${c}`} className="border-l border-[#444746]" style={{ gridColumn: c + 2, gridRow: `1 / -1` }} />
              ))}

              {members.map((m, i) => (
                <motion.button
                  key={m.id}
                  onClick={() => setSel(m)}
                  whileTap={{ scale: 0.97 }}
                  className="z-[1] m-[3px] flex flex-col overflow-hidden rounded-md bg-[#2D2F31] text-left transition-[filter] hover:brightness-110"
                  style={{ gridColumn: (i % people) + 2, gridRow: Math.floor(i / people) + 1 }}
                >
                  <Photo m={m} className="min-h-0 w-full flex-1" />
                  <span className="truncate px-2 pt-1.5 text-[13px] font-medium leading-tight">{names.get(m.id)}</span>
                  <span className={`truncate px-2 pb-1.5 text-[11px] leading-tight ${m.director ? 'text-[#FDD663]' : 'text-[#C4C7C5]'}`}>{m.director ? m.role : 'Officer'}</span>
                </motion.button>
              ))}

              {/* calendar blocks in the spare columns */}
              {BLOCKS.flatMap((b, i) => {
                if (!shown.has(b.cal)) return []
                const cal = CALS.find((c) => c.id === b.cal)!
                const col = people + 2 + (i % (cols - people))

                return (
                  <div
                    key={b.title}
                    className="absolute z-[1] overflow-hidden rounded-md px-2 py-1.5 text-[13px] leading-tight text-[#131314]"
                    style={{ gridColumn: `${col} / span 1`, gridRow: 1, top: b.start * HOUR + 3, height: b.len * HOUR - 6, left: 3, right: 3, background: cal.colour }}
                  >
                    <p className="font-semibold">{b.title}</p>
                    <p>{b.place}</p>
                  </div>
                )
              })}

              {/* the red now line, across today */}
              <div className="pointer-events-none absolute z-[2] flex items-center" style={{ top: nowTop, gridColumn: 2, gridRow: 1, left: 0, right: 0 }}>
                <span className="-ml-1.5 size-3 rounded-full bg-[#EA4335]" />
                <span className="h-0.5 flex-1 bg-[#EA4335]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {!sidebar && (
        <span className="absolute bottom-5 right-5 z-10 grid size-14 place-items-center rounded-2xl bg-[#37393B] shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
          <GooglePlus />
        </span>
      )}

      <AnimatePresence>{sel && <Detail m={sel} date={start.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })} onClose={() => setSel(null)} />}</AnimatePresence>
    </div>
  )
}
