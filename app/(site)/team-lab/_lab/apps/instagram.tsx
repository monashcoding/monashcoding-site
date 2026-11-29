'use client'

// SPIKE: Short Form as an Instagram profile on the reels tab, and Marketing as Instagram notes
// and DMs, as on the Instagram slides.
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BadgeCheck,
  Bell,
  Camera,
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
  Mic,
  Music2,
  Phone,
  Pin,
  Repeat2,
  Search,
  Send,
  SquarePen,
  SquarePlus,
  Video,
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

// ---------------------------------------------------------------------------
// Marketing: notes and DMs

function Thread({ m, name, onBack }: { m: LabMember; name: string; onBack?: () => void }) {
  return (
    <div className="flex h-full min-w-0 flex-col bg-black text-white">
      <header className="flex h-[60px] shrink-0 items-center gap-3 border-b border-[#262626] px-3">
        {onBack && (
          <button onClick={onBack} aria-label="Back">
            <ChevronLeft className="size-7" />
          </button>
        )}
        <Avatar m={m} size={36} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate font-semibold">{name}</span>
          <span className="block truncate text-xs text-[#A8A8A8]">{handle(m)}</span>
        </span>
        <Phone className="size-6" />
        <Video className="size-7" />
      </header>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-1 overflow-y-auto px-4 pb-3">
        <div className="mb-6 flex flex-col items-center pt-8 text-center">
          <Avatar m={m} size={88} />
          <p className="mt-3 text-xl font-semibold">{name}</p>
          <p className="text-sm text-[#A8A8A8]">{handle(m)} · Instagram</p>
          <p className="text-sm text-[#A8A8A8]">{m.role} at MAC</p>
          <span className="mt-3 rounded-lg bg-[#363636] px-4 py-1.5 text-sm font-semibold">View profile</span>
        </div>
        <p className="mb-2 text-center text-xs text-[#A8A8A8]">Today 9:41 AM</p>
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="w-fit max-w-[75%] rounded-[22px] bg-[#262626] px-4 py-2.5 text-[15px]">
          heyy I&apos;m {m.first}! 👋
        </motion.p>
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="w-fit max-w-[75%] rounded-[22px] bg-[#262626] px-4 py-2.5 text-[15px]">
          I&apos;m {m.director ? 'the' : 'a'} {m.role} {m.director ? '✨' : 'in marketing ✨'}
        </motion.p>
        {m.linkedIn && (
          <motion.a
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            href={m.linkedIn}
            target="_blank"
            rel="noopener noreferrer"
            className="w-[240px] overflow-hidden rounded-[18px] bg-[#262626]"
          >
            <span className="flex h-20 items-center justify-center bg-[#0A66C2]">
              <Linkedin className="size-9 fill-white text-white" />
            </span>
            <span className="block px-3.5 py-2.5 text-sm">
              <span className="block font-semibold">{m.name}</span>
              <span className="block text-[#A8A8A8]">linkedin.com</span>
            </span>
          </motion.a>
        )}
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="ml-auto mt-2 w-fit max-w-[75%] rounded-[22px] bg-[linear-gradient(135deg,#5B51D8,#833AB4,#C13584)] px-4 py-2.5 text-[15px]">
          nice to meet you!
        </motion.p>
        <p className="text-right text-[11px] text-[#A8A8A8]">Seen</p>
      </div>
      <div className="shrink-0 px-3 pb-3">
        <div className="flex h-11 items-center gap-3 rounded-full bg-[#262626] pl-1.5 pr-4 text-[#A8A8A8]">
          <span className="grid size-8 place-items-center rounded-full bg-[#3797F0] text-white">
            <Camera className="size-[18px]" />
          </span>
          <span className="flex-1 text-[15px]">Message…</span>
          <Mic className="size-5 text-white" />
        </div>
      </div>
    </div>
  )
}

function Note({ m, name, onOpen, size = 84 }: { m: LabMember; name: string; onOpen: () => void; size?: number }) {
  return (
    <button onClick={onOpen} className="relative flex w-full flex-col items-center gap-2 pt-7">
      {m.director && <LeadBubble dark className="left-[calc(50%-48px)] top-0 !rounded-2xl !px-3 !py-1.5 !text-xs" />}
      <motion.span whileTap={{ scale: 0.94 }}>
        <Avatar m={m} size={size} />
      </motion.span>
      <span className="max-w-full truncate text-[13px] text-[#F5F5F5]">{name}</span>
    </button>
  )
}

function DmRow({ m, name, minutes, onOpen, active }: { m: LabMember | null; name: string; minutes: number; onOpen?: () => void; active?: boolean }) {
  return (
    <button onClick={onOpen} className={`flex w-full items-center gap-3 px-4 py-2 text-left ${active ? 'bg-[#262626]' : 'hover:bg-white/5'}`}>
      {m ? (
        <Avatar m={m} size={56} />
      ) : (
        <span className="grid size-[56px] place-items-center rounded-full ring-2 ring-[#363636] ring-offset-2 ring-offset-black">
          <MacMark size={52} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px]">{name}</span>
        <span className="block truncate text-sm text-[#A8A8A8]">
          {m ? (m.director ? 'Director! 💛' : 'Sent a reel') : 'monashcoding: I love marketing!'} · {minutes}m
        </span>
      </span>
      {!m && <span className="size-2 rounded-full bg-[#0095F6]" />}
    </button>
  )
}

export function NotesSkin({ members, lab }: { members: LabMember[]; lab?: ReactNode }) {
  const names = shortNames(members)
  const [open, setOpen] = useState<string | null>(null)
  const [focus, setFocus] = useState<string>(members[0]?.id ?? '')
  const current = members.find((m) => m.id === (open ?? focus))

  const pick = (m: LabMember) => {
    setFocus(m.id)
    setOpen(m.id)
  }

  return (
    <div className="@container relative flex h-full bg-black text-[#F5F5F5]">
      <SideNav active="dm" dark />

      <section className="flex min-w-0 flex-1 flex-col @3xl:max-w-[400px] @3xl:border-r @3xl:border-[#262626]">
        <header className="flex h-14 shrink-0 items-center justify-center px-4 @3xl:justify-start">
          <span className="flex items-center gap-1 text-xl font-bold">
            Marketing <ChevronDown className="size-4" /> <span className="size-2 rounded-full bg-[#FF3040]" />
          </span>
          <SquarePen className="absolute right-4 size-6 @3xl:static @3xl:ml-auto" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto pb-20 @4xl:pb-4">
          <div className="mx-4 flex h-11 items-center gap-3 rounded-full bg-[#262626] px-4 text-[#A8A8A8]">
            <span className="size-5 rounded-full bg-[conic-gradient(#5B51D8,#C13584,#FCAF45,#5B51D8)] p-[3px]">
              <span className="block size-full rounded-full bg-[#262626]" />
            </span>
            Get to know MAC Marketing!
          </div>

          <div className="mt-3 grid grid-cols-3 gap-y-3 px-4 @3xl:flex @3xl:gap-1 @3xl:overflow-x-auto @3xl:[scrollbar-width:none]">
            {members.map((m) => (
              <div key={m.id} className="@3xl:w-[96px] @3xl:shrink-0">
                <Note m={m} name={names.get(m.id) ?? m.first} onOpen={() => pick(m)} />
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between px-4">
            <span className="font-bold">Messages</span>
            <span className="text-sm font-semibold text-[#A8A8A8]">Requests</span>
          </div>
          <div className="mt-1">
            <DmRow m={null} name="monashcoding" minutes={8} />
            {members.map((m, i) => (
              <DmRow key={m.id} m={m} name={names.get(m.id) ?? m.first} minutes={12 + i * 9} onOpen={() => pick(m)} active={current?.id === m.id} />
            ))}
          </div>
        </div>

        {/* phone tab bar */}
        <nav className="absolute inset-x-0 bottom-0 flex h-16 items-center justify-around border-t border-[#262626] bg-black @3xl:hidden">
          <House className="size-7" />
          <Clapperboard className="size-7" />
          <Send className="size-7" strokeWidth={2.6} />
          <Search className="size-7" />
          <span className="relative">
            <MacMark size={28} />
            <span className="absolute -bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[#FF3040]" />
          </span>
        </nav>
      </section>

      <div className="hidden min-w-0 flex-1 @3xl:block">{current ? <Thread key={current.id} m={current} name={names.get(current.id) ?? current.first} /> : null}</div>

      <AnimatePresence>
        {open && current && (
          <motion.div className="absolute inset-0 z-20 @3xl:hidden" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}>
            <Thread m={current} name={names.get(current.id) ?? current.first} onBack={() => setOpen(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      {lab}
    </div>
  )
}
