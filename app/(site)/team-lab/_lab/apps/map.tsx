'use client'

// SPIKE: Outreach as Life360, as on the Instagram slide.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { BookOpen, Building2, ChevronDown, CircleCheck, Fingerprint, Heart, Layers, LifeBuoy, Linkedin, Mail, MapPin, MessageCircle, Settings, Shield, Utensils } from 'lucide-react'
import { seed, type LabMember } from '../teams'
import { Avatar, MacMark, Mascot, shortNames } from '../ui'

const PURPLE = '#8A4FFF'
const W = 1100
const H = 760

const PLACES = ['Campus Centre', 'Woodside', 'Library', 'Sports Walk', 'Learning and Teaching', 'Engineering']

/** Fixed spots around the campus art, so pins never land on a label. */
const SPOTS = [
  [560, 300],
  [430, 205],
  [690, 230],
  [500, 420],
  [330, 330],
  [760, 380],
  [610, 520],
  [400, 520],
  [820, 250],
  [260, 220],
]

function Campus() {
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0">
      <rect width={W} height={H} fill="#F1EFEA" />
      <path d="M700 60h300v260H760z" fill="#BFE3B4" />
      <path d="M90 470h220l50 220H120z" fill="#CFE9C6" />
      <rect x="380" y="140" width="150" height="110" rx="12" fill="#CFE9C6" />
      <ellipse cx="930" cy="560" rx="140" ry="110" fill="#BFE3B4" />
      <rect x="470" y="330" width="210" height="140" rx="8" fill="#E7E3DA" />
      <rect x="250" y="270" width="140" height="120" rx="8" fill="#E7E3DA" />
      <rect x="720" y="420" width="150" height="110" rx="8" fill="#E7E3DA" />
      <g stroke="#D9D5CC" strokeLinecap="round" fill="none">
        <path d="M0 120c300 10 600-20 1100 0" strokeWidth="26" />
        <path d="M200 0v760" strokeWidth="22" />
        <path d="M0 640c360-30 700 20 1100-20" strokeWidth="22" />
      </g>
      <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
        <path d="M0 120c300 10 600-20 1100 0" strokeWidth="18" />
        <path d="M200 0v760" strokeWidth="14" />
        <path d="M0 640c360-30 700 20 1100-20" strokeWidth="14" />
        <path d="M200 300h900" strokeWidth="9" />
        <path d="M640 120v640" strokeWidth="9" />
        <path d="M200 470c200 0 300-40 440-40" strokeWidth="7" />
        <path d="M340 120l60 520" strokeWidth="6" />
        <path d="M880 120l-80 520" strokeWidth="6" />
      </g>
      <g fontFamily="inherit" fontSize="15" fill="#5E6A70">
        <text x="360" y="292">Sports Walk</text>
        <text x="650" y="112">College Walk</text>
        <text x="212" y="80" transform="rotate(-90 212 80)" textAnchor="end">
          Innovation Walk
        </text>
      </g>
      <text x="800" y="170" fontSize="24" fontWeight="600" fill="#3E7C8A">
        <tspan x="800">Monash</tspan>
        <tspan x="800" dy="28">University</tspan>
        <tspan x="800" dy="28">Clayton Campus</tspan>
      </text>
      <text x="300" y="440" fontSize="16" fill="#E46A1C">
        Guzman y Gomez
      </text>
      <text x="740" y="585" fontSize="16" fill="#D8343C">
        Victorian Heart Hospital
      </text>
      <text x="470" y="600" fontSize="15" fill="#5E6A70">
        Louis Matheson Library
      </text>
    </svg>
  )
}

function Pin({ m, active, onClick, x, y }: { m: LabMember; active: boolean; onClick: () => void; x: number; y: number }) {
  return (
    <motion.button
      onClick={onClick}
      className="absolute z-[2] -translate-x-1/2 -translate-y-full"
      style={{ left: x, top: y, zIndex: active ? 5 : 2 }}
      animate={{ scale: active ? 1.25 : 1 }}
      whileHover={{ scale: active ? 1.25 : 1.08 }}
      transition={{ type: 'spring', damping: 18, stiffness: 300 }}
    >
      <span className="relative block rounded-[18px] bg-white p-1 shadow-[0_6px_16px_rgba(0,0,0,0.25)]">
        <Avatar m={m} size={52} className="!rounded-[14px]" />
        <span className="absolute -bottom-[7px] left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-sm bg-white" />
      </span>
      {active && <span className="absolute left-1/2 top-[calc(100%+10px)] size-3 -translate-x-1/2 rounded-full border-2 border-white shadow" style={{ background: PURPLE }} />}
    </motion.button>
  )
}

export function MapSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const box = useRef<HTMLDivElement>(null)
  const pan = useAnimationControls()
  const [k, setK] = useState(1)

  // grow the map so it always covers the window, then start centred on campus
  useEffect(() => {
    const el = box.current

    if (!el) return

    const ro = new ResizeObserver(([e]) => {
      const w = e?.contentRect.width ?? 0
      const h = e?.contentRect.height ?? 0
      const next = Math.max(1, (w / W) * 1.15, (h / H) * 1.15)

      setK(next)
      pan.set({ x: (w - W * next) / 2 + (w >= 900 ? 190 : 0), y: (h - H * next) / 2 - (w >= 900 ? 0 : h * 0.22) })
    })

    ro.observe(el)

    return () => ro.disconnect()
  }, [pan])
  const [sel, setSel] = useState<string | null>(null)
  const [liked, setLiked] = useState<Set<string>>(() => new Set(members.filter((m) => m.director).map((m) => m.id)))
  const selected = members.find((m) => m.id === sel)
  const spot = (m: LabMember) => SPOTS[members.indexOf(m) % SPOTS.length]!

  const focus = (m: LabMember) => {
    setSel(m.id)
    const el = box.current

    if (!el) return
    const [sx, sy] = spot(m)
    const x = sx * k
    const y = sy * k
    const r = el.getBoundingClientRect()
    const wide = r.width >= 900
    // aim the pin at the visible part of the map (above the sheet, or right of the panel)
    const cx = wide ? 380 + (r.width - 380) / 2 : r.width / 2
    const cy = wide ? r.height / 2 : r.height * 0.24

    pan.start({ x: cx - x, y: cy - y, transition: { type: 'spring', damping: 30, stiffness: 120 } })
  }

  const like = (id: string) =>
    setLiked((s) => {
      const n = new Set(s)

      if (n.has(id)) n.delete(id)
      else n.add(id)

      return n
    })

  return (
    <div ref={box} className="@container relative h-full overflow-hidden bg-[#F1EFEA] text-[#1C1C1E]">
      {/* map */}
      <motion.div
        className="absolute left-0 top-0 cursor-grab active:cursor-grabbing"
        style={{ width: W * k, height: H * k }}
        drag
        dragMomentum={false}
        dragConstraints={box}
        animate={pan}
      >
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${k})`, width: W, height: H }}>
          <Campus />
        </div>
        <span className="absolute grid size-6 place-items-center rounded-full bg-[#E46A1C] text-white" style={{ left: 432 * k, top: 425 * k }}>
          <Utensils className="size-3.5" />
        </span>
        <span className="absolute grid size-6 place-items-center rounded-full bg-[#D8343C] text-[13px] font-bold text-white" style={{ left: 940 * k, top: 568 * k }}>
          H
        </span>
        <span className="absolute grid size-6 place-items-center rounded-full bg-[#5E6A70] text-white" style={{ left: 440 * k, top: 584 * k }}>
          <BookOpen className="size-3.5" />
        </span>
        {(
          [
            ['max-arms-up', 150, 205],
            ['min-arms-up', 590, 140],
            ['min-max', 900, 455],
          ] as const
        ).map(([pose, x, y]) => (
          <span key={pose} className="absolute -translate-x-1/2 -translate-y-full rounded-[16px] bg-[#6B6B70] p-1.5 shadow-[0_6px_16px_rgba(0,0,0,0.25)]" style={{ left: x * k, top: y * k }}>
            <Mascot pose={pose} size={40} />
          </span>
        ))}
        {members.map((m) => {
          const [x, y] = spot(m)

          return <Pin key={m.id} m={m} x={x * k} y={y * k} active={sel === m.id} onClick={() => focus(m)} />
        })}
      </motion.div>

      {/* top controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start gap-2 p-3 @4xl:left-[380px]">
        <span className="pointer-events-auto grid size-12 shrink-0 place-items-center rounded-full bg-white shadow-md" style={{ color: PURPLE }}>
          <Settings className="size-6 fill-current text-white" strokeWidth={1.4} style={{ fill: PURPLE }} />
        </span>
        <span className="pointer-events-auto flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white text-lg font-bold shadow-md @4xl:max-w-[360px]">
          Outreach <ChevronDown className="size-5" style={{ color: PURPLE }} />
        </span>
        <span className="pointer-events-auto ml-auto flex flex-col gap-2">
          <span className="relative grid size-12 place-items-center rounded-full bg-white shadow-md" style={{ color: PURPLE }}>
            <Mail className="size-6" />
            <span className="absolute -right-0.5 -top-0.5 rounded-full bg-[#E5484D] px-1.5 text-[11px] font-bold text-white">21</span>
          </span>
          <span className="grid size-12 place-items-center rounded-full bg-white shadow-md" style={{ color: PURPLE }}>
            <MessageCircle className="size-6 fill-current" />
          </span>
          <span className="grid size-12 place-items-center rounded-full shadow-md" style={{ background: '#2F3BB8' }}>
            <MacMark size={34} />
          </span>
          <span className="grid size-12 place-items-center rounded-full bg-white shadow-md" style={{ color: PURPLE }}>
            <Layers className="size-6" />
          </span>
        </span>
      </div>

      {/* people sheet (bottom on phones, side panel when wide) */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex h-[58%] flex-col @4xl:inset-y-3 @4xl:left-3 @4xl:h-auto @4xl:w-[360px]">
        <div className="pointer-events-none flex gap-2 px-3 pb-3 @4xl:order-last @4xl:px-0 @4xl:pb-0 @4xl:pt-3">
          <span className="pointer-events-auto flex h-10 items-center gap-2 rounded-full bg-white px-4 font-semibold shadow-md" style={{ color: PURPLE }}>
            <CircleCheck className="size-5 fill-current text-white" style={{ fill: PURPLE }} /> Check in
          </span>
          <span className="pointer-events-auto flex h-10 items-center gap-2 rounded-full bg-white px-4 font-semibold shadow-md" style={{ color: PURPLE }}>
            <LifeBuoy className="size-5" /> SOS
          </span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col rounded-t-[28px] bg-white shadow-[0_-6px_24px_rgba(0,0,0,0.12)] @4xl:rounded-[28px]">
          <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-black/15 @4xl:hidden" />
          <div className="flex items-center justify-between px-6 pb-2 pt-3">
            <p className="text-[26px] font-bold">People</p>
            <span className="flex items-center gap-2 rounded-full px-4 py-2 font-semibold text-white" style={{ background: PURPLE }}>
              <Building2 className="size-5" /> Places
            </span>
          </div>

          <AnimatePresence>
            {selected && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-4">
                <div className="mb-2 flex items-center gap-3 rounded-2xl bg-[#F4F0FF] p-3">
                  <Avatar m={selected} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{selected.name}</p>
                    <p className="flex items-center gap-1 truncate text-xs text-[#6B6B70]">
                      <MapPin className="size-3" /> {PLACES[seed(selected.id, PLACES.length)]} · Now
                    </p>
                  </div>
                  {selected.linkedIn && (
                    <a href={selected.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-white" style={{ background: PURPLE }}>
                      <Linkedin className="size-4" /> LinkedIn
                    </a>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-20 @4xl:pb-4">
            <div className="grid grid-cols-3 gap-y-4">
              {members.map((m) => (
                <div key={m.id} className="flex flex-col items-center text-center">
                  <button onClick={() => focus(m)} className={`rounded-full p-[3px] transition-colors ${sel === m.id ? '' : 'bg-transparent'}`} style={sel === m.id ? { background: PURPLE } : undefined}>
                    <span className="block rounded-full bg-white p-[2px]">
                      <Avatar m={m} size={78} />
                    </span>
                  </button>
                  <span className="mt-1.5 flex items-center gap-1.5">
                    <span className="font-semibold">{names.get(m.id)}</span>
                    <button onClick={() => like(m.id)} aria-label={`Favourite ${m.first}`}>
                      <motion.span animate={{ scale: liked.has(m.id) ? [1, 1.3, 1] : 1 }} className="block">
                        <Heart className="size-[18px]" style={{ color: PURPLE, fill: liked.has(m.id) ? PURPLE : 'transparent' }} />
                      </motion.span>
                    </button>
                  </span>
                  <span className="text-xs leading-tight text-[#3A3A3C]">
                    {m.director ? (
                      <>
                        Director
                        <br />
                        Since 2026
                      </>
                    ) : (
                      'Officer'
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* phone tab bar */}
      <nav className="absolute inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-black/10 bg-white @4xl:hidden" style={{ color: PURPLE }}>
        <MapPin className="size-7 fill-current text-white" style={{ fill: PURPLE }} />
        <Shield className="size-7" />
        <Fingerprint className="size-7" />
      </nav>
    </div>
  )
}
