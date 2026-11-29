'use client'

// SPIKE: Design as a Figma file, as on the Instagram slide.
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, Eye, Frame, Hand, Hash, LayoutGrid, Linkedin, MessageCircle, MousePointer2, PenTool, Play, Plus, Search, Square, Type } from 'lucide-react'
import { seed, type LabMember } from '../teams'
import { MacMark, Photo, roleLabel, shortNames } from '../ui'

const CURSORS = ['#F24E1E', '#9747FF', '#E5399F', '#18A0FB', '#0FA958', '#FFC700', '#F05A28']

function Cursor({ colour, label }: { colour: string; label: string }) {
  return (
    <span className="pointer-events-none flex items-start">
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path d="M2 1.5l13 5.6-5.6 1.7-2.2 5.6z" fill={colour} stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span className="ml-0.5 mt-3.5 whitespace-nowrap rounded-[4px] px-1.5 py-0.5 text-[11px] font-medium text-white" style={{ background: colour }}>
        {label}
      </span>
    </span>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex h-7 items-center gap-2 rounded px-1.5 hover:ring-1 hover:ring-white/10">
      <span className="text-[#8C8C8C]">{label}</span>
      <span className="truncate">{value}</span>
    </span>
  )
}

export function FigmaSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const area = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<string>(members[0]?.id ?? '')
  const selected = members.find((m) => m.id === sel)
  const lead = members.find((m) => m.director)
  const crew = members.filter((m) => m !== lead)

  const frame = (m: LabMember, big = false) => {
    const on = sel === m.id
    const colour = CURSORS[seed(m.id, CURSORS.length)]!

    return (
      <motion.div
        key={m.id}
        drag
        dragConstraints={area}
        dragMomentum={false}
        dragElastic={0.1}
        onPointerDown={() => setSel(m.id)}
        whileDrag={{ zIndex: 20 }}
        className={`relative cursor-default ${big ? 'w-[46%] @xl:w-[200px]' : ''}`}
      >
        <span className={`mb-1 flex items-center gap-1 text-[11px] ${on ? 'text-[#9747FF]' : 'text-[#8C8C8C]'}`}>
          {m.director && <LayoutGrid className="size-3" />}
          {roleLabel(m)}
        </span>
        <div className={`relative ${on ? 'outline outline-[1.5px] outline-[#9747FF]' : 'hover:outline hover:outline-1 hover:outline-[#9747FF]/60'}`}>
          <Photo m={m} className="pointer-events-none aspect-square w-full" />
          {on && (
            <>
              {['-left-[4px] -top-[4px]', '-right-[4px] -top-[4px]', '-bottom-[4px] -left-[4px]', '-bottom-[4px] -right-[4px]'].map((p) => (
                <span key={p} className={`absolute size-[7px] border border-[#9747FF] bg-white ${p}`} />
              ))}
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-[3px] bg-[#9747FF] px-1.5 py-[1px] text-[10px] text-white">200 × 200</span>
            </>
          )}
        </div>
        {!on && (
          <span className="absolute -bottom-4 right-2 z-10">
            <Cursor colour={colour} label={names.get(m.id) ?? m.first} />
          </span>
        )}
      </motion.div>
    )
  }

  return (
    <div className="@container relative flex h-full flex-col bg-[#2C2C2C] text-[12px] text-[#E6E6E6]">
      <div className="flex min-h-0 flex-1">
        {/* layers */}
        <aside className="hidden w-[240px] shrink-0 flex-col border-r border-[#444] bg-[#2C2C2C] @3xl:flex">
          <div className="flex items-center justify-between px-4 pt-4">
            <svg viewBox="0 0 38 57" className="h-5 w-auto">
              <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
              <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
              <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
              <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
              <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
            </svg>
            <span className="h-4 w-5 rounded-[3px] border-[1.5px] border-[#B3B3B3]" />
          </div>
          <p className="flex items-center justify-between px-4 pt-3 text-[26px] font-bold text-white">
            Design <ChevronDown className="size-4 text-[#B3B3B3]" />
          </p>
          <div className="mt-3 flex items-center gap-1 border-y border-[#444] px-3 py-2">
            <span className="rounded bg-[#383838] px-2 py-1 font-medium">File</span>
            <span className="px-2 py-1 text-[#B3B3B3]">Assets</span>
            <Search className="ml-auto size-4 text-[#B3B3B3]" />
          </div>
          <p className="flex items-center justify-between px-4 pt-3 font-semibold">
            Pages <Plus className="size-4 text-[#B3B3B3]" />
          </p>
          <p className="mx-2 mt-1 rounded bg-[#383838] px-2 py-1.5">Meet the Design Team!</p>
          <p className="mt-3 border-t border-[#444] px-4 pt-3 font-semibold">Layers</p>
          <div className="min-h-0 flex-1 overflow-y-auto pb-3 pt-1">
            {members.map((m) => (
              <button
                key={m.id}
                onClick={() => setSel(m.id)}
                className={`flex h-7 w-full items-center gap-2 px-4 text-left ${sel === m.id ? 'bg-[#4A3A6B] text-white' : 'hover:bg-white/5'} ${m.director ? 'text-[#B78CFF]' : ''}`}
              >
                {m.director ? <LayoutGrid className="size-3.5" /> : <Hash className="size-3.5 text-[#B3B3B3]" />}
                <span className="truncate">
                  {roleLabel(m)} · {names.get(m.id)}
                </span>
              </button>
            ))}
          </div>
        </aside>

        {/* canvas */}
        <div ref={area} className="relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#1E1E1E]">
          <div className="mx-auto max-w-[620px] px-6 pb-28 pt-8">
            {lead && <div className="mb-10 flex">{frame(lead, true)}</div>}
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 @2xl:grid-cols-3">{crew.map((m) => frame(m))}</div>
          </div>
          <motion.span
            className="pointer-events-none absolute left-0 top-0 z-30"
            animate={{ x: [260, 120, 340, 260], y: [140, 320, 420, 140] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Cursor colour="#E5399F" label={lead ? (names.get(lead.id) ?? lead.first) : 'Design'} />
          </motion.span>
        </div>

        {/* properties */}
        <aside className="hidden w-[250px] shrink-0 overflow-y-auto border-l border-[#444] bg-[#2C2C2C] @xl:block">
          <div className="flex items-center gap-2 border-b border-[#444] px-3 py-2.5">
            <MacMark size={26} />
            <ChevronDown className="size-3.5 text-[#B3B3B3]" />
            <Play className="ml-auto size-4" />
            <span className="rounded-md bg-[#0D99FF] px-3 py-1.5 font-semibold text-white">Share</span>
          </div>
          <div className="flex gap-3 border-b border-[#444] px-3 py-2 font-medium">
            <span className="rounded bg-[#383838] px-2 py-1 text-white">Design</span>
            <span className="py-1 text-[#8C8C8C]">Prototype</span>
            <span className="py-1 text-[#8C8C8C]">Inspect</span>
          </div>
          {selected && (
            <div className="divide-y divide-[#444]">
              <div className="px-3 py-3">
                <p className="mb-2 flex items-center gap-1.5 font-semibold">
                  <Frame className="size-3.5" /> {selected.name}
                </p>
                <div className="grid grid-cols-2 gap-1">
                  <Field label="X" value={String(3200 + seed(selected.id, 400))} />
                  <Field label="Y" value={String(184 + seed(selected.id + 'y', 300))} />
                  <Field label="W" value="200" />
                  <Field label="H" value="200" />
                </div>
              </div>
              <div className="px-3 py-3">
                <p className="mb-2 font-semibold">Layer</p>
                <p className="flex items-center justify-between text-[#B3B3B3]">
                  Pass through <span className="flex items-center gap-2">100% <Eye className="size-3.5" /></span>
                </p>
              </div>
              <div className="px-3 py-3">
                <p className="mb-2 font-semibold">Text</p>
                <p className="text-[#B3B3B3]">Inter · Regular · 16</p>
                <p className="mt-2 rounded bg-[#383838] px-2 py-1.5 text-white">{selected.role}</p>
              </div>
              <div className="px-3 py-3">
                <p className="mb-2 font-semibold">Fill</p>
                <p className="flex items-center gap-2">
                  <span className="size-4 rounded-sm bg-[#FFE330]" /> MAC Yellow <span className="ml-auto text-[#B3B3B3]">100%</span>
                </p>
              </div>
              <div className="px-3 py-3">
                <p className="mb-2 flex items-center justify-between font-semibold">
                  Export <Plus className="size-3.5 text-[#B3B3B3]" />
                </p>
                {selected.linkedIn ? (
                  <a href={selected.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-md border border-[#555] py-1.5 font-medium hover:bg-white/5">
                    <Linkedin className="size-3.5" /> Open LinkedIn
                  </a>
                ) : (
                  <p className="text-[#8C8C8C]">No LinkedIn shared yet</p>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* floating toolbar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center">
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[#444] bg-[#2C2C2C] p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          <span className="grid size-8 place-items-center rounded-md bg-[#0D99FF] text-white">
            <MousePointer2 className="size-4" />
          </span>
          {[PenTool, Hash, Square, Type, Hand, MessageCircle].map((I, i) => (
            <span key={i} className="grid size-8 place-items-center rounded-md text-[#E6E6E6] hover:bg-white/10">
              <I className="size-4" />
            </span>
          ))}
        </div>
      </div>

      {/* phone: selected person */}
      {selected && (
        <div className="absolute inset-x-3 bottom-[72px] z-20 flex items-center gap-3 rounded-xl border border-[#444] bg-[#2C2C2C]/95 p-2.5 backdrop-blur @xl:hidden">
          <Photo m={selected} className="size-10 rounded" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-white">{selected.name}</p>
            <p className="truncate text-[#B3B3B3]">{selected.role}</p>
          </div>
          {selected.linkedIn && (
            <a href={selected.linkedIn} target="_blank" rel="noopener noreferrer" className="rounded-md bg-[#0D99FF] px-3 py-1.5 font-semibold text-white">
              LinkedIn
            </a>
          )}
        </div>
      )}
    </div>
  )
}
