'use client'

// SPIKE: Short Form as an Instagram profile on the reels tab, as on the Instagram slides.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BadgeCheck,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Clapperboard,
  Compass,
  Contact,
  Ellipsis,
  Eye,
  Grid3x3,
  Heart,
  House,
  Instagram,
  Linkedin,
  MessageCircle,
  Music2,
  Pin,
  Repeat2,
  Search,
  Send,
  SquarePlus,
  X,
} from 'lucide-react'
import type { LabMember } from '../teams'
import { Avatar, Emoji, LeadBubble, MacMark, Mascot, Photo, shortNames, useEscape } from '../ui'

const handle = (m: LabMember) => m.name.toLowerCase().replace(/[^a-z]+/g, '.')

function SideNav({ active, dark }: { active: 'reels' | 'dm'; dark: boolean }) {
  const icons = [
    { I: House, k: 'home' },
    { I: Search, k: 'search' },
    { I: Compass, k: 'explore' },
    { I: Clapperboard, k: 'reels' },
    { I: Send, k: 'dm' },
    { I: Heart, k: 'likes' },
    { I: SquarePlus, k: 'new' },
  ]

  return (
    <nav className={`hidden w-[72px] shrink-0 flex-col items-center gap-2 border-r py-6 @4xl:flex ${dark ? 'border-[#262626]' : 'border-[#DBDBDB]'}`}>
      <Instagram className="mb-6 size-6" />
      {icons.map(({ I, k }) => (
        <span key={k} className={`grid size-12 place-items-center rounded-lg ${dark ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}>
          <I className="size-6" strokeWidth={k === active ? 2.6 : 1.8} />
        </span>
      ))}
      <span className="mt-2">
        <MacMark size={26} />
      </span>
    </nav>
  )
}

// ---------------------------------------------------------------------------
// Short Form: profile on the reels tab

const HIGHLIGHTS = [
  { label: '2026', path: 'Sparkles/3D/sparkles_3d.png', native: '✨', ring: '#7C6CF2' },
  { label: 'Promo', path: 'Megaphone/3D/megaphone_3d.png', native: '📣', ring: '#2F6FED' },
  { label: 'BTS', path: 'Movie%20camera/3D/movie_camera_3d.png', native: '🎥', ring: '#F28C28' },
  { label: 'Events', path: 'Party%20popper/3D/party_popper_3d.png', native: '🎉', ring: '#E5484D' },
  { label: 'Hacks', path: 'Trophy/3D/trophy_3d.png', native: '🏆', ring: '#2EA44F' },
]

function Reel({ people, index, names, onStep, onClose }: { people: LabMember[]; index: number; names: Map<string, string>; onStep: (d: number) => void; onClose: () => void }) {
  const m = people[index]!
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const on = liked.has(m.id)

  useEscape(true, onClose)

  const like = () =>
    setLiked((s) => {
      const n = new Set(s)

      if (n.has(m.id)) n.delete(m.id)
      else n.add(m.id)

      return n
    })

  return (
    <motion.div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button onClick={onClose} aria-label="Close reel" className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full text-white hover:bg-white/10">
        <X className="size-6" />
      </button>
      <div className="relative flex h-full items-center gap-4 @2xl:h-[94%]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={m.id}
            className="relative h-full overflow-hidden bg-black w-full @2xl:aspect-[9/16] @2xl:w-auto @2xl:rounded-lg"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ duration: 0.3 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            onDragEnd={(_, i) => (i.offset.y < -60 ? onStep(1) : i.offset.y > 60 ? onStep(-1) : undefined)}
            onDoubleClick={like}
          >
            <Photo m={m} className="pointer-events-none size-full" />
            <div className="absolute inset-x-0 top-0 h-1 bg-white/25">
              <motion.div key={m.id} className="h-full bg-white" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 8, ease: 'linear' }} onAnimationComplete={() => onStep(1)} />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pb-5 pt-24 text-white">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Avatar m={m} size={32} /> {handle(m)}
                <span className="rounded-lg border border-white/70 px-2.5 py-0.5 text-[13px]">Follow</span>
              </p>
              <p className="mt-2 text-sm">
                Meet {names.get(m.id)}, {m.director ? 'our director' : 'one of our officers'} 🎬
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/85">
                <Music2 className="size-3" /> Original audio · monashcoding
              </p>
              {m.linkedIn && (
                <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-1.5 text-[13px] font-semibold backdrop-blur hover:bg-white/30">
                  <Linkedin className="size-3.5" /> LinkedIn
                </a>
              )}
            </div>
            <div className="absolute bottom-24 right-3 flex flex-col items-center gap-5 text-xs font-semibold text-white">
              <button onClick={like} className="flex flex-col items-center gap-1" aria-label="Like">
                <motion.span animate={{ scale: on ? [1, 1.35, 1] : 1 }}>
                  <Heart className={`size-7 ${on ? 'fill-[#FF3040] text-[#FF3040]' : ''}`} />
                </motion.span>
                {(120 + (on ? 1 : 0) + m.first.length * 37).toLocaleString()}
              </button>
              <span className="flex flex-col items-center gap-1">
                <MessageCircle className="size-7 -scale-x-100" /> {m.first.length * 3}
              </span>
              <Send className="size-7" />
              <Ellipsis className="size-6" />
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="hidden flex-col gap-3 @2xl:flex">
          <button onClick={() => onStep(-1)} aria-label="Previous reel" className="grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
            <ChevronUp className="size-5" />
          </button>
          <button onClick={() => onStep(1)} aria-label="Next reel" className="grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
            <ChevronDown className="size-5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export function ReelsSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const [open, setOpen] = useState<number | null>(null)
  const [tab, setTab] = useState(1)
  const step = (d: number) => setOpen((i) => (i === null ? null : (i + d + members.length) % members.length))

  const tabs = [Grid3x3, Clapperboard, Repeat2, Contact]

  return (
    <div className="@container relative flex h-full bg-white text-[#000]">
      <SideNav active="reels" dark={false} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        {/* phone top bar */}
        <header className="sticky top-0 z-10 flex h-12 items-center gap-2 bg-white px-3 @4xl:hidden">
          <ChevronLeft className="size-7" />
          <span className="flex items-center gap-1 text-lg font-bold">
            Short Form Media Team <BadgeCheck className="size-[18px] fill-[#0095F6] text-white" />
          </span>
          <Bell className="ml-auto size-6" />
          <Ellipsis className="size-6" />
        </header>

        {/* web profile header */}
        <section className="mx-auto hidden max-w-[935px] items-center gap-16 px-10 pb-8 pt-10 @4xl:flex">
          <span className="rounded-full bg-[conic-gradient(from_200deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5,#FEDA75)] p-[3px]">
            <span className="block rounded-full border-4 border-white">
              <MacMark size={140} />
            </span>
          </span>
          <div>
            <p className="flex items-center gap-3 text-xl">
              shortform.mac <BadgeCheck className="size-5 fill-[#0095F6] text-white" />
              <span className="rounded-lg bg-[#EFEFEF] px-4 py-1.5 text-sm font-semibold">Following</span>
              <span className="rounded-lg bg-[#EFEFEF] px-4 py-1.5 text-sm font-semibold">Message</span>
            </p>
            <p className="mt-5 flex gap-10">
              <span>
                <b>{members.length}</b> reels
              </span>
              <span>
                <b>2,417</b> followers
              </span>
              <span>
                <b>180</b> following
              </span>
            </p>
            <p className="mt-4 text-sm font-semibold">Short Form Media Team</p>
            <p className="text-sm">Reels, TikToks and everything vertical at MAC 📱</p>
          </div>
        </section>

        <div className="mx-auto max-w-[935px]">
          <div className="flex justify-center gap-5 px-4 py-3 @4xl:justify-start @4xl:gap-10 @4xl:px-10">
            {HIGHLIGHTS.map((h) => (
              <span key={h.label} className="flex flex-col items-center gap-1.5 text-xs">
                <span className="rounded-full border border-[#DBDBDB] p-[3px]">
                  <span className="relative grid size-[62px] place-items-center rounded-full @4xl:size-[77px]" style={{ background: h.ring }}>
                    <Mascot pose={h.label === 'BTS' || h.label === 'Hacks' ? 'min-arms-up' : 'max-arms-up'} size={40} />
                    <span className="absolute -bottom-1 -right-1">
                      <Emoji path={h.path} native={h.native} size={24} />
                    </span>
                  </span>
                </span>
                <span className="font-medium">{h.label}</span>
              </span>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-4 border-b border-[#DBDBDB]">
            {tabs.map((I, i) => (
              <button key={i} onClick={() => setTab(i)} className={`grid h-11 place-items-center ${tab === i ? 'border-b-[1.5px] border-black text-black' : 'text-[#737373]'}`} aria-label={['Posts', 'Reels', 'Reposts', 'Tagged'][i]}>
                <I className="size-6" strokeWidth={tab === i ? 2.2 : 1.6} />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-[2px] @md:grid-cols-4">
            {members.map((m, i) => (
              <motion.button key={m.id} onClick={() => setOpen(i)} whileTap={{ scale: 0.97 }} className="group relative aspect-[3/4] overflow-hidden bg-[#EFEFEF]">
                <Photo m={m} className="size-full transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" />
                {m.director && <Pin className="absolute right-2 top-2 size-5 rotate-45 fill-white text-white drop-shadow" />}
                {m.director && <LeadBubble className="left-2 top-2" />}
                <span className="absolute bottom-2 left-2 flex items-center gap-1 text-[13px] font-semibold text-white drop-shadow">
                  <Eye className="size-3.5" /> {names.get(m.id)}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>{open !== null && <Reel people={members} index={open} names={names} onStep={step} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  )
}
