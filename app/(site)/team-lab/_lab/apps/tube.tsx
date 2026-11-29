'use client'

// SPIKE: Long Form as YouTube (dark), as on the Instagram slide.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CircleCheck, Clapperboard, Ellipsis, History, House, Library, Linkedin, Menu, Mic, Search, Share2, ThumbsDown, ThumbsUp, Tv, Video, X } from 'lucide-react'
import { seed, type LabMember } from '../teams'
import { Avatar, MacMark, Mascot, Photo, shortNames, useEscape } from '../ui'

const CHIPS = ['All', 'Subscriptions', 'Posts', 'Design', 'Music', 'Tech', 'Vlogs']

const duration = (m: LabMember) => `${seed(m.id, 14) + 3}:${String(seed(m.id + 'd', 60)).padStart(2, '0')}`
const views = (m: LabMember) => `${seed(m.id, 40) + 3}K views`

function Logo() {
  return (
    <span className="flex items-center gap-1">
      <span className="grid h-[22px] w-[30px] place-items-center rounded-[6px] bg-[#FF0033] text-[13px] font-black leading-none text-white">&lt;&gt;</span>
      <span className="text-[19px] font-bold tracking-[-0.06em]">Long Form</span>
    </span>
  )
}

/** The team thumbnail: cut-out photos with paper name tags, like the slide. */
function TeamThumb({ members, names }: { members: LabMember[]; names: Map<string, string> }) {
  const shown = members.slice(0, 5)

  return (
    <div className="@container relative aspect-video w-full overflow-hidden rounded-xl bg-[linear-gradient(120deg,#E9E4DA,#CFC8BC_45%,#E8B9C2)]">
      <div className="absolute inset-0 flex -rotate-6 flex-col justify-center gap-1 text-[clamp(1.6rem,7cqi,3.6rem)] font-black italic leading-[0.95] tracking-tight text-white/45">
        {['MEDIA LONG FORM MEDIA', 'LONG FORM MEDIA LONG', 'FORM MEDIA LONG FORM'].map((t, i) => (
          <span key={i} className="whitespace-nowrap" style={{ marginLeft: `${-10 - i * 6}%` }}>
            {t}
          </span>
        ))}
      </div>
      <div className="absolute inset-x-[3%] bottom-0 flex items-end justify-center">
        {shown.map((m, i) => (
          <div key={m.id} className="relative flex flex-1 flex-col items-center" style={{ zIndex: m.director ? 5 : i }}>
            <span className={`absolute z-10 rounded-[3px] bg-[#FBF8F1] px-2 py-0.5 text-center font-medium text-[clamp(10px,2.2cqi,17px)] leading-tight text-[#1B1B1B] shadow-[0_2px_4px_rgba(0,0,0,0.25)] ${i % 2 ? 'top-[8%] rotate-2' : 'bottom-[18%] -rotate-3'}`}>
              {names.get(m.id)}
              {m.director && <span className="block text-[0.7em]">(Director)</span>}
            </span>
            <div className={`w-[118%] overflow-hidden rounded-t-[40%] border-[3px] border-b-0 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.05)] ${m.director ? 'aspect-[3/4]' : 'aspect-[3/4.4]'}`}>
              <Photo m={m} className="size-full" />
            </div>
          </div>
        ))}
      </div>
      <span className="absolute left-[30%] top-[6%] -rotate-12">
        <Mascot pose="max-arms-up" size={44} />
      </span>
      <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1 text-xs font-medium text-white">12:07</span>
    </div>
  )
}

function HackThumb({ members }: { members: LabMember[] }) {
  return (
    <div className="@container relative aspect-video w-full overflow-hidden rounded-xl bg-[#202020]">
      <div className="absolute inset-0 grid grid-cols-4 opacity-45">
        {members.slice(0, 8).map((m) => (
          <Photo key={m.id} m={m} className="size-full" />
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center text-center">
        <p className="text-[clamp(2rem,10cqi,4.6rem)] font-black leading-[0.85] tracking-tight text-[#FFE330] [text-shadow:0_4px_0_#000]">
          MACATHON
          <br />
          <span className="text-white">2026</span>
        </p>
      </div>
      <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1 text-xs font-medium text-white">18:42</span>
    </div>
  )
}

function Meta({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mt-3 flex gap-3">
      <MacMark size={36} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 font-semibold leading-snug">{title}</p>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-[#AAAAAA]">
          Monash Association of Coding <CircleCheck className="size-3.5 fill-[#AAAAAA] text-[#0F0F0F]" />
        </p>
        <p className="text-sm text-[#AAAAAA]">{sub}</p>
      </div>
      <Ellipsis className="size-5 rotate-90 text-white" />
    </div>
  )
}

function Watch({ m, names, others, onPick, onClose }: { m: LabMember; names: Map<string, string>; others: LabMember[]; onPick: (m: LabMember) => void; onClose: () => void }) {
  const [subbed, setSubbed] = useState(false)
  const [liked, setLiked] = useState(false)

  useEscape(true, onClose)

  return (
    <motion.div className="absolute inset-0 z-30 overflow-y-auto bg-[#0F0F0F]" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 280 }}>
      <div className="mx-auto grid max-w-[1280px] gap-6 @4xl:grid-cols-[1fr_360px] @4xl:p-6">
        <div>
          <div className="relative aspect-video w-full overflow-hidden bg-black @4xl:rounded-xl">
            <motion.div key={m.id} className="size-full" initial={{ scale: 1 }} animate={{ scale: 1.15 }} transition={{ duration: 14, ease: 'linear' }}>
              <Photo m={m} className="size-full" />
            </motion.div>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
              <motion.div key={m.id} className="h-full bg-[#FF0033]" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 14, ease: 'linear' }} />
            </div>
            <button onClick={onClose} aria-label="Close video" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/60 text-white">
              <X className="size-5" />
            </button>
          </div>
          <div className="px-3 pt-3 @4xl:px-0">
            <p className="text-xl font-bold leading-snug">
              Meet {names.get(m.id)}, {m.role}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Avatar m={m} size={40} />
              <span className="leading-tight">
                <span className="block font-semibold">{m.name}</span>
                <span className="block text-xs text-[#AAAAAA]">Long Form Media</span>
              </span>
              <button onClick={() => setSubbed((s) => !s)} className={`rounded-full px-4 py-2 text-sm font-semibold ${subbed ? 'bg-[#272727] text-white' : 'bg-white text-black'}`}>
                {subbed ? 'Subscribed' : 'Subscribe'}
              </button>
              <span className="ml-auto flex overflow-hidden rounded-full bg-[#272727] text-sm font-semibold">
                <button onClick={() => setLiked((l) => !l)} className="flex items-center gap-2 border-r border-white/15 px-4 py-2">
                  <ThumbsUp className={`size-5 ${liked ? 'fill-white' : ''}`} /> {seed(m.id, 900) + 100 + (liked ? 1 : 0)}
                </button>
                <span className="px-4 py-2">
                  <ThumbsDown className="size-5" />
                </span>
              </span>
              <span className="flex items-center gap-2 rounded-full bg-[#272727] px-4 py-2 text-sm font-semibold">
                <Share2 className="size-5" /> Share
              </span>
            </div>
            <div className="mt-4 rounded-xl bg-[#272727] p-3 text-sm">
              <p className="font-semibold">
                {views(m)} · 1 day ago
              </p>
              <p className="mt-1">
                Say hi to {m.first}, one of the people filming everything at MAC. {m.director ? 'They run the Long Form team.' : ''}
              </p>
              {m.linkedIn && (
                <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#3EA6FF]">
                  <Linkedin className="size-4" /> {m.first} on LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-2 px-3 pb-8 @4xl:px-0">
          {others.map((o) => (
            <button key={o.id} onClick={() => onPick(o)} className="flex w-full gap-2 text-left">
              <span className="relative w-[168px] shrink-0 overflow-hidden rounded-lg">
                <Photo m={o} className="aspect-video w-full" />
                <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[11px]">{duration(o)}</span>
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-semibold leading-snug">
                  Meet {names.get(o.id)}, {o.role}
                </span>
                <span className="block text-xs text-[#AAAAAA]">Monash Association of Coding</span>
                <span className="block text-xs text-[#AAAAAA]">{views(o)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export function TubeSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const [chip, setChip] = useState('All')
  const [playing, setPlaying] = useState<LabMember | null>(null)

  const guide = [
    { I: House, label: 'Home' },
    { I: Clapperboard, label: 'Shorts' },
    { I: Tv, label: 'Subscriptions' },
    { I: Library, label: 'You' },
    { I: History, label: 'History' },
  ]

  return (
    <div className="@container relative flex h-full flex-col bg-[#0F0F0F] text-[#F1F1F1]">
      <header className="flex h-14 shrink-0 items-center gap-4 px-4">
        <Menu className="size-6" />
        <Logo />
        <div className="ml-auto flex flex-1 items-center justify-end gap-3 @2xl:justify-center">
          <span className="hidden h-10 max-w-[540px] flex-1 items-center rounded-full border border-[#303030] bg-[#121212] pl-4 text-[#888] @2xl:flex">
            <span className="flex-1">Search</span>
            <span className="grid h-full w-16 place-items-center rounded-r-full border-l border-[#303030] bg-[#222]">
              <Search className="size-5 text-white" />
            </span>
          </span>
          <Search className="size-6 @2xl:hidden" />
          <span className="hidden size-10 place-items-center rounded-full bg-[#181818] @2xl:grid">
            <Mic className="size-5" />
          </span>
        </div>
        <span className="hidden items-center gap-4 @2xl:flex">
          <Video className="size-6" />
          <span className="relative">
            <Bell className="size-6" />
            <span className="absolute -right-2 -top-1.5 rounded-full bg-[#CC0000] px-1 text-[10px] font-bold">9+</span>
          </span>
          <MacMark size={32} />
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav className="hidden w-[72px] shrink-0 flex-col items-center gap-1 pt-1 @lg:flex">
          {guide.map(({ I, label }, i) => (
            <span key={label} className={`flex w-16 flex-col items-center gap-1.5 rounded-lg py-4 text-[10px] ${i === 0 ? 'bg-[#272727]/0' : ''} hover:bg-[#272727]`}>
              <I className={`size-6 ${i === 0 ? 'fill-white' : ''}`} />
              {label}
            </span>
          ))}
        </nav>

        <div className="min-w-0 flex-1 overflow-y-auto">
          <div className="sticky top-0 z-10 flex gap-3 overflow-x-auto bg-[#0F0F0F] px-4 py-3 [scrollbar-width:none]">
            {CHIPS.map((c) => (
              <button key={c} onClick={() => setChip(c)} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${chip === c ? 'bg-[#F1F1F1] text-[#0F0F0F]' : 'bg-[#272727] hover:bg-[#3F3F3F]'}`}>
                {c}
              </button>
            ))}
          </div>

          <div className="grid gap-x-4 gap-y-8 px-4 pb-10 pt-1 @3xl:grid-cols-2 @6xl:grid-cols-3">
            <button onClick={() => members[0] && setPlaying(members.find((m) => m.director) ?? members[0])} className="text-left @3xl:col-span-2 @6xl:col-span-2 @6xl:row-span-2">
              <TeamThumb members={members} names={names} />
              <Meta title="Meet the Long Form Media Team!" sub="40K views · 1 day ago" />
            </button>
            <div>
              <HackThumb members={members} />
              <Meta title="We ran a 24 hour hackathon (MACATHON 2026)" sub="128K views · 3 weeks ago" />
            </div>
            {members.map((m) => (
              <button key={m.id} onClick={() => setPlaying(m)} className="text-left">
                <div className="relative overflow-hidden rounded-xl">
                  <Photo m={m} className="aspect-video w-full transition-transform duration-500 hover:scale-105" />
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1 text-xs font-medium">{duration(m)}</span>
                  {m.director && <span className="absolute left-2 top-2 rounded bg-[#FFE330] px-1.5 py-0.5 text-[11px] font-bold text-black">Director</span>}
                </div>
                <Meta title={`A day with ${names.get(m.id)}, ${m.role}`} sub={`${views(m)} · ${seed(m.id, 6) + 1} days ago`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {playing && <Watch m={playing} names={names} others={members.filter((o) => o.id !== playing.id)} onPick={setPlaying} onClose={() => setPlaying(null)} />}
      </AnimatePresence>
    </div>
  )
}
