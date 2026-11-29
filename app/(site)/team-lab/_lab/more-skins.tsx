'use client'

// SPIKE: Marketing (MACgram), People & Culture (MACbnb), Sponsorship (MACedIn), Outreach (MAC Map).
// Each shows only a photo, name, role and LinkedIn.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Grid3x3, Heart, Linkedin, Lock, MapPin, Plus, Search, Star, X } from 'lucide-react'
import { Avatar, Photo } from './skins'
import { seed, type LabMember } from './teams'

function LinkedInLink({ m, className, children }: { m: LabMember; className: string; children: React.ReactNode }) {
  if (!m.linkedIn) return <span className={`${className} pointer-events-none opacity-40`}>No LinkedIn yet</span>

  return (
    <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}

const leadsFirst = (ms: LabMember[]) => [...ms.filter((m) => m.director), ...ms.filter((m) => !m.director)]

// ---------------------------------------------------------------------------
// MACgram (Marketing)

function Story({ people, start, onClose }: { people: LabMember[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start)
  const m = people[i]

  useEffect(() => {
    const t = setTimeout(() => (i < people.length - 1 ? setI(i + 1) : onClose()), 3500)

    return () => clearTimeout(t)
  }, [i, people.length, onClose])

  if (!m) return null

  return (
    <motion.div className="absolute inset-0 z-30 bg-black" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
      <AnimatePresence mode="wait">
        <motion.div key={m.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <Photo m={m} className="size-full" />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-3 pb-10">
        <div className="flex gap-1">
          {people.map((p, k) => (
            <span key={p.id} className="h-0.5 flex-1 overflow-hidden rounded bg-white/30">
              {k < i && <span className="block h-full w-full bg-white" />}
              {k === i && <motion.span key={m.id} className="block h-full bg-white" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 3.5, ease: 'linear' }} />}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-white">
          <Avatar m={m} size={32} />
          <span className="text-sm font-semibold">{m.first}</span>
          <button onClick={onClose} aria-label="Close story" className="ml-auto">
            <X className="size-6" />
          </button>
        </div>
      </div>
      <button aria-label="Previous" className="absolute inset-y-0 left-0 w-1/3" onClick={() => setI((k) => Math.max(0, k - 1))} />
      <button aria-label="Next" className="absolute inset-y-0 right-0 w-1/3" onClick={() => (i < people.length - 1 ? setI(i + 1) : onClose())} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-white">
        <p className="text-2xl font-bold">{m.name}</p>
        <p className="text-white/80">{m.role}</p>
        <LinkedInLink m={m} className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
          <Linkedin className="size-4" /> See LinkedIn
        </LinkedInLink>
      </div>
    </motion.div>
  )
}

function Post({ m, onClose }: { m: LabMember; onClose: () => void }) {
  const [liked, setLiked] = useState(false)
  const [burst, setBurst] = useState(0)

  return (
    <motion.div className="absolute inset-0 z-30 flex flex-col bg-black text-white" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 300 }}>
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
        <button onClick={onClose} aria-label="Back">
          <X className="size-6" />
        </button>
        <span className="font-semibold">Posts</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <Avatar m={m} size={32} />
          <span className="text-sm font-semibold">{m.first.toLowerCase()}.mac</span>
        </div>
        <div
          className="relative mx-auto max-w-[560px]"
          onDoubleClick={() => {
            setLiked(true)
            setBurst((b) => b + 1)
          }}
        >
          <Photo m={m} className="aspect-square w-full" />
          <AnimatePresence>
            {burst > 0 && (
              <motion.span key={burst} className="absolute inset-0 grid place-items-center" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.15, 1, 1] }} transition={{ duration: 0.9 }}>
                <Heart className="size-24 fill-white text-white drop-shadow-lg" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="mx-auto max-w-[560px] px-3 py-3">
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => setLiked((l) => !l)} aria-label="Like">
            <Heart className={`size-7 ${liked ? 'fill-[#FF3040] text-[#FF3040]' : ''}`} />
          </motion.button>
          <p className="mt-1 text-sm">
            <span className="font-semibold">{m.first.toLowerCase()}.mac</span> {m.role} at MAC 💛
          </p>
          <LinkedInLink m={m} className="mt-2 inline-block text-sm font-semibold text-[#0095F6]">
            Link in bio: LinkedIn
          </LinkedInLink>
        </div>
      </div>
    </motion.div>
  )
}

export function GramSkin({ members }: { members: LabMember[] }) {
  const people = leadsFirst(members)
  const [story, setStory] = useState<number | null>(null)
  const [post, setPost] = useState<LabMember | null>(null)

  return (
    <div className="@container relative h-full overflow-hidden bg-black text-white">
      <div className="h-full overflow-y-auto">
        <div className="flex items-center gap-1 px-4 py-3 text-lg font-bold">
          <Lock className="size-4" /> mac.marketing <ChevronDown className="size-4" />
        </div>
        <div className="flex items-center gap-6 px-4">
          <div className="rounded-full bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF)] p-[3px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo.jpg" alt="" className="size-20 rounded-full border-[3px] border-black" />
          </div>
          <div className="flex flex-1 justify-around text-center text-sm">
            {[
              [String(people.length), 'members'],
              ['4,812', 'followers'],
              ['9', 'teams'],
            ].map(([n, l]) => (
              <p key={l}>
                <span className="block text-lg font-bold">{n}</span>
                {l}
              </p>
            ))}
          </div>
        </div>
        <div className="px-4 pt-3 text-sm">
          <p className="font-semibold">MAC Marketing</p>
          <p className="text-white/80">How you heard about us 📣 Tap a face to watch their story.</p>
        </div>
        <div className="flex gap-4 overflow-x-auto px-4 py-4">
          {people.map((m, i) => (
            <button key={m.id} onClick={() => setStory(i)} className="flex w-[68px] shrink-0 flex-col items-center gap-1">
              <span className="rounded-full bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF)] p-[2.5px]">
                <span className="block rounded-full border-[3px] border-black">
                  <Avatar m={m} size={58} />
                </span>
              </span>
              <span className="w-full truncate text-center text-xs">{m.first}</span>
            </button>
          ))}
        </div>
        <div className="flex justify-center border-t border-white/15 py-2.5">
          <Grid3x3 className="size-6" />
        </div>
        <div className="grid grid-cols-3 gap-0.5">
          {people.map((m) => (
            <button key={m.id} onClick={() => setPost(m)} className="relative" aria-label={`Open ${m.name}'s post`}>
              <Photo m={m} className="aspect-square w-full" />
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {story !== null && <Story key="story" people={people} start={story} onClose={() => setStory(null)} />}
        {post && <Post key={post.id} m={post} onClose={() => setPost(null)} />}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------
// MACbnb (People & Culture)

const BNB_TABS = [
  { emoji: '🏝️', label: 'Retreats' },
  { emoji: '🚃', label: 'Experiences' },
  { emoji: '🛎️', label: 'Services' },
]

export function BnbSkin({ members }: { members: LabMember[] }) {
  const people = leadsFirst(members)
  const [tab, setTab] = useState(0)
  const [saved, setSaved] = useState<Record<string, boolean>>({})
  const [open, setOpen] = useState<LabMember | null>(null)

  return (
    <div className="@container relative h-full overflow-hidden bg-white text-[#222]">
      <div className="h-full overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white px-4 pb-2 pt-4 shadow-[0_1px_0_#ebebeb]">
          <div className="mx-auto flex max-w-md items-center gap-3 rounded-full px-5 py-3 shadow-[0_3px_12px_rgba(0,0,0,0.12)]">
            <Search className="size-5 text-[#FF385C]" />
            <span className="font-semibold">People &amp; Culture</span>
          </div>
          <div className="mt-3 flex justify-center gap-8">
            {BNB_TABS.map((t, i) => (
              <button key={t.label} onClick={() => setTab(i)} className={`flex flex-col items-center gap-1 border-b-2 pb-2 text-xs font-semibold transition-colors ${tab === i ? 'border-[#222] text-[#222]' : 'border-transparent text-[#717171]'}`}>
                <span className="text-2xl">{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 pb-8 pt-5">
          <p className="text-[22px] font-semibold">Popular faces in MAC</p>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 @2xl:grid-cols-3 @4xl:grid-cols-4">
            {people.map((m) => (
              <button key={m.id} onClick={() => setOpen(m)} className="text-left">
                <div className="relative overflow-hidden rounded-xl">
                  <Photo m={m} className="aspect-square w-full" />
                  {m.director && <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold shadow">Guest favourite</span>}
                  <motion.span
                    role="button"
                    aria-label="Save"
                    whileTap={{ scale: 0.8 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSaved((s) => ({ ...s, [m.id]: !s[m.id] }))
                    }}
                    className="absolute right-2.5 top-2.5"
                  >
                    <Heart className={`size-6 stroke-white stroke-2 ${saved[m.id] ? 'fill-[#FF385C]' : 'fill-black/40'}`} />
                  </motion.span>
                </div>
                <p className="mt-2 flex items-center justify-between text-[15px] font-semibold">
                  {m.first}
                  <span className="flex items-center gap-1 text-sm font-normal">
                    <Star className="size-3.5 fill-current" /> 5.0
                  </span>
                </p>
                <p className="text-sm text-[#717171]">{m.role}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="absolute inset-0 z-20 flex flex-col bg-white" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 300 }}>
            <div className="relative">
              <Photo m={open} className="aspect-[4/3] w-full @2xl:aspect-[16/7]" />
              <button onClick={() => setOpen(null)} aria-label="Close" className="absolute left-4 top-4 grid size-9 place-items-center rounded-full bg-white shadow">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 px-5 py-5">
              <p className="text-2xl font-semibold">{open.name}</p>
              <p className="text-[#717171]">{open.role}</p>
              {open.director && (
                <p className="mt-4 flex items-center gap-3 border-y border-[#ebebeb] py-4 text-sm">
                  <span className="text-2xl">🏅</span>
                  <span>
                    <span className="block font-semibold">Superhost</span>Leads the People &amp; Culture team
                  </span>
                </p>
              )}
            </div>
            <div className="border-t border-[#ebebeb] p-4">
              <LinkedInLink m={open} className="flex items-center justify-center gap-2 rounded-lg bg-[linear-gradient(90deg,#E61E4D,#D70466)] py-3.5 font-semibold text-white">
                <Linkedin className="size-4" /> Connect on LinkedIn
              </LinkedInLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------
// MACedIn (Sponsorship)

export function LinkedInSkin({ members }: { members: LabMember[] }) {
  const people = leadsFirst(members)
  const [following, setFollowing] = useState(false)

  return (
    <div className="@container h-full overflow-y-auto bg-[#F4F2EE] text-[#191919]">
      <div className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-2 shadow-[0_1px_0_#e0dfdc]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/logo.jpg" alt="" className="size-8 rounded" />
        <div className="flex flex-1 items-center gap-2 rounded bg-[#EDF3F8] px-3 py-1.5 text-sm text-[#666]">
          <Search className="size-4" /> Search
        </div>
      </div>
      <div className="mx-auto max-w-3xl p-3">
        <div className="overflow-hidden rounded-lg bg-white shadow-[0_0_0_1px_#e0dfdc]">
          <div className="h-24 bg-[linear-gradient(120deg,#0A66C2,#5757D3)]" />
          <div className="px-4 pb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo.jpg" alt="" className="-mt-10 size-20 rounded-lg border-4 border-white" />
            <p className="mt-2 text-xl font-semibold">MAC Sponsorship</p>
            <p className="text-sm">Our industry partners and the people who look after them</p>
            <p className="mt-1 text-sm text-[#666]">Monash University · {people.length} team members</p>
            <motion.button
              layout
              whileTap={{ scale: 0.95 }}
              onClick={() => setFollowing((f) => !f)}
              className={`mt-3 flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-semibold ${following ? 'border border-[#666] text-[#666]' : 'bg-[#0A66C2] text-white'}`}
            >
              {following ? <Check className="size-4" /> : <Plus className="size-4" />}
              {following ? 'Following' : 'Follow'}
            </motion.button>
          </div>
        </div>
        <div className="mt-3 rounded-lg bg-white p-4 shadow-[0_0_0_1px_#e0dfdc]">
          <p className="text-lg font-semibold">People</p>
          <div className="mt-3 grid grid-cols-2 gap-3 @2xl:grid-cols-3">
            {people.map((m) => (
              <div key={m.id} className="flex flex-col items-center rounded-lg p-3 text-center shadow-[0_0_0_1px_#e0dfdc]">
                <Avatar m={m} size={72} />
                <p className="mt-2 font-semibold">{m.name}</p>
                <p className="min-h-[2.5em] text-xs text-[#666]">{m.role}</p>
                <LinkedInLink m={m} className="mt-3 flex w-full items-center justify-center gap-1 rounded-full border border-[#0A66C2] py-1 text-sm font-semibold text-[#0A66C2] hover:bg-[#0A66C2]/10">
                  <Plus className="size-4" /> Connect
                </LinkedInLink>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// MAC Map (Outreach)

function MapArt() {
  return (
    <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#ECEFE7" />
      <path d="M520 40h230v200H560z" fill="#CDE8C4" />
      <path d="M60 360h180l40 160H90z" fill="#CDE8C4" />
      <rect x="300" y="150" width="190" height="140" rx="10" fill="#E3DDF5" />
      <g stroke="#fff" strokeLinecap="round" fill="none">
        <path d="M0 110h800" strokeWidth="18" />
        <path d="M0 330h800" strokeWidth="14" />
        <path d="M260 0v600" strokeWidth="14" />
        <path d="M520 0l-60 600" strokeWidth="10" />
        <path d="M0 470c200-40 400 40 800-30" strokeWidth="10" />
      </g>
      <g fill="#8A8F84" fontFamily="inherit" fontSize="13" fontWeight="600">
        <text x="20" y="100">Wellington Rd</text>
        <text x="320" y="225">Clayton campus</text>
        <text x="580" y="140">Sports fields</text>
        <text x="280" y="320">College Walk</text>
      </g>
    </svg>
  )
}

export function MapSkin({ members }: { members: LabMember[] }) {
  const people = leadsFirst(members)
  const [sel, setSel] = useState<string | null>(null)

  return (
    <div className="@container h-full">
    <div className="relative flex h-full flex-col overflow-hidden bg-white text-[#1d1d1f] @3xl:flex-row">
      <div className="relative min-h-[46%] flex-1 overflow-hidden">
        <MapArt />
        <div className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 py-2 font-semibold shadow-lg">
          Outreach <ChevronDown className="size-4 text-[#7C4DFF]" />
        </div>
        {people.map((m, i) => {
          const x = 12 + seed(m.id, 70) + (i % 2) * 6
          const y = 22 + seed(m.id + 'y', 55)
          const on = sel === m.id

          return (
            <motion.button
              key={m.id}
              onClick={() => setSel(on ? null : m.id)}
              className="absolute z-[5] -translate-x-1/2 -translate-y-full"
              style={{ left: `${x}%`, top: `${y}%`, zIndex: on ? 20 : 5 }}
              initial={{ scale: 0, y: -20 }}
              animate={{ scale: on ? 1.25 : 1, y: 0 }}
              transition={{ type: 'spring', damping: 14, stiffness: 260, delay: i * 0.06 }}
              aria-label={m.name}
            >
              {m.director && <motion.span className="absolute left-1/2 top-[22px] size-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7C4DFF]/30" animate={{ scale: [1, 1.8], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} />}
              <span className={`relative block rounded-full p-[3px] shadow-lg ${on ? 'bg-[#7C4DFF]' : 'bg-white'}`}>
                <Avatar m={m} size={40} />
              </span>
              <span className={`mx-auto block size-0 border-x-[7px] border-t-[9px] border-x-transparent ${on ? 'border-t-[#7C4DFF]' : 'border-t-white'}`} />
            </motion.button>
          )
        })}
      </div>
      <div className="max-h-[54%] overflow-y-auto rounded-t-3xl bg-white px-4 pb-4 pt-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] @3xl:max-h-none @3xl:w-80 @3xl:rounded-none">
        <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-black/15 @3xl:hidden" />
        <p className="flex items-center gap-2 text-xl font-bold">
          <MapPin className="size-5 text-[#7C4DFF]" /> People
        </p>
        <ul className="mt-2">
          {people.map((m) => {
            const on = sel === m.id

            return (
              <li key={m.id} className="border-b border-black/5">
                <button onClick={() => setSel(on ? null : m.id)} className={`flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors ${on ? 'bg-[#7C4DFF]/10' : ''}`}>
                  <Avatar m={m} size={44} ring={on ? '#7C4DFF' : undefined} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{m.first}</span>
                    <span className="block truncate text-sm text-black/55">{m.role}</span>
                  </span>
                </button>
                <AnimatePresence>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <LinkedInLink m={m} className="mx-2 mb-3 flex items-center justify-center gap-2 rounded-xl bg-[#7C4DFF] py-2.5 text-sm font-semibold text-white">
                        <Linkedin className="size-4" /> Check in on LinkedIn
                      </LinkedInLink>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
    </div>
  )
}
