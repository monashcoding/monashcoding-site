'use client'

// SPIKE: People & Culture as Airbnb, as on the Instagram slide.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Globe, Heart, Linkedin, Menu, MessageSquare, Search, Star, X } from 'lucide-react'
import { seed, type LabMember } from '../teams'
import { Avatar, Emoji, LeadBubble, MacMark, Photo, shortNames, useEscape } from '../ui'

const PINK = '#FF385C'

const TABS = [
  { id: 'retreats', label: 'Retreats', path: 'Desert%20island/3D/desert_island_3d.png', native: '🏝️' },
  { id: 'experiences', label: 'Experiences', path: 'Tram%20car/3D/tram_car_3d.png', native: '🚋' },
  { id: 'services', label: 'Services', path: 'Bellhop%20bell/3D/bellhop_bell_3d.png', native: '🛎️' },
] as const

type Tab = (typeof TABS)[number]['id']

const rating = (m: LabMember) => `4.${8 + seed(m.id, 2)}${seed(m.id + 'r', 10)}`

function Host({ m, name, onClose }: { m: LabMember; name: string; onClose: () => void }) {
  useEscape(true, onClose)

  return (
    <motion.div className="absolute inset-0 z-30 grid place-items-end bg-black/40 @2xl:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl bg-white p-6 text-[#222] @2xl:w-[420px] @2xl:rounded-3xl"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 320 }}
      >
        <button onClick={onClose} aria-label="Close" className="-ml-2 -mt-2 grid size-9 place-items-center rounded-full hover:bg-black/5">
          <X className="size-5" />
        </button>
        <div className="mt-2 grid grid-cols-[1.1fr_1fr] items-center rounded-3xl p-5 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
          <div className="flex flex-col items-center text-center">
            <span className="relative">
              <Avatar m={m} size={104} />
              <span className="absolute bottom-1 right-0 grid size-8 place-items-center rounded-full text-white" style={{ background: PINK }}>
                <Heart className="size-4 fill-white" />
              </span>
            </span>
            <p className="mt-3 text-[26px] font-bold leading-tight">{name}</p>
            <p className="text-sm font-medium">{m.director ? 'Director' : 'Officer'}</p>
          </div>
          <div className="divide-y divide-black/10 pl-4">
            <p className="pb-3">
              <span className="block text-xl font-bold">{seed(m.id, 40) + 12}</span>
              <span className="text-xs">Events run</span>
            </p>
            <p className="py-3">
              <span className="flex items-center gap-1 text-xl font-bold">
                {rating(m)} <Star className="size-3.5 fill-current" />
              </span>
              <span className="text-xs">Rating</span>
            </p>
            <p className="pt-3">
              <span className="block text-xl font-bold">2026</span>
              <span className="text-xs">Joined MAC</span>
            </p>
          </div>
        </div>
        <p className="mt-5 text-[15px]">{m.role}. Plans the socials, retreats and everything in between.</p>
        {m.linkedIn ? (
          <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-5 flex h-12 items-center justify-center gap-2 rounded-lg bg-[linear-gradient(90deg,#E61E4D,#D70466)] font-semibold text-white">
            <Linkedin className="size-4" /> Connect with {name}
          </a>
        ) : (
          <p className="mt-5 text-center text-sm text-[#717171]">No LinkedIn shared yet</p>
        )}
      </motion.div>
    </motion.div>
  )
}

export function BnbSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const [tab, setTab] = useState<Tab>('retreats')
  const [saved, setSaved] = useState<Set<string>>(() => new Set(members.filter((m) => m.director).map((m) => m.id)))
  const [host, setHost] = useState<LabMember | null>(null)
  const lead = members.find((m) => m.director)
  const crew = members.filter((m) => m !== lead)

  const save = (id: string) =>
    setSaved((s) => {
      const n = new Set(s)

      if (n.has(id)) n.delete(id)
      else n.add(id)

      return n
    })

  const face = (m: LabMember, size: number) => (
    <button key={m.id} onClick={() => setHost(m)} className="relative flex flex-col items-center">
      {m.director && <LeadBubble className="-left-14 top-2 !px-3 !py-1.5 !text-[13px]" />}
      <motion.span whileTap={{ scale: 0.95 }} className="relative">
        <Avatar m={m} size={size} />
        {m.director && <Heart className="absolute bottom-1 right-1 size-6 fill-[#6A6A6A] text-white" />}
      </motion.span>
      <span className="mt-2 text-[17px] font-semibold">{names.get(m.id)}</span>
      {!m.director && <span className="text-[13px] text-[#6A6A6A]">Officer</span>}
    </button>
  )

  return (
    <div className="@container relative flex h-full flex-col bg-white text-[#222]">
      {/* web header */}
      <header className="hidden shrink-0 items-center gap-4 border-b border-black/10 px-8 py-4 @4xl:flex">
        <span className="flex items-center gap-2 text-xl font-extrabold" style={{ color: PINK }}>
          <MacMark size={30} /> People &amp; Culture
        </span>
        <nav className="mx-auto flex gap-6">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 pb-1 ${tab === t.id ? 'border-b-2 border-[#222] font-semibold' : 'text-[#6A6A6A]'}`}>
              <Emoji path={t.path} native={t.native} size={34} /> {t.label}
            </button>
          ))}
        </nav>
        <span className="text-sm font-semibold">Join MAC</span>
        <Globe className="size-[18px]" />
        <span className="flex items-center gap-3 rounded-full border border-black/15 py-1 pl-3 pr-1">
          <Menu className="size-4" />
          <MacMark size={30} />
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto pb-20 @4xl:pb-8">
        {/* search pill */}
        <div className="bg-gradient-to-b from-[#F7F7F7] to-white px-5 pb-1 pt-4">
          <div className="mx-auto flex h-14 max-w-[760px] items-center rounded-full border border-black/5 bg-white shadow-[0_3px_14px_rgba(0,0,0,0.12)]">
            <span className="flex flex-1 items-center justify-center gap-3 @4xl:hidden">
              <Search className="size-[18px]" strokeWidth={2.6} />
              <span className="text-[15px] font-semibold">People &amp; Culture</span>
            </span>
            <span className="hidden flex-1 items-center divide-x divide-black/10 @4xl:flex">
              <span className="flex-1 px-7 leading-tight">
                <span className="block text-xs font-semibold">Team</span>
                <span className="text-sm text-[#6A6A6A]">People &amp; Culture</span>
              </span>
              <span className="flex-1 px-6 leading-tight">
                <span className="block text-xs font-semibold">When</span>
                <span className="text-sm text-[#6A6A6A]">All semester</span>
              </span>
              <span className="flex-1 px-6 leading-tight">
                <span className="block text-xs font-semibold">Who</span>
                <span className="text-sm text-[#6A6A6A]">{members.length} hosts</span>
              </span>
            </span>
            <span className="mr-2 grid size-10 place-items-center rounded-full text-white @4xl:size-11" style={{ background: PINK }}>
              <Search className="size-4" strokeWidth={3} />
            </span>
          </div>

          <div className="mt-4 flex justify-around border-b border-black/10 @4xl:hidden">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`relative flex flex-col items-center gap-1 pb-3 text-[13px] ${tab === t.id ? 'font-semibold text-[#222]' : 'text-[#6A6A6A]'}`}>
                <motion.span animate={{ scale: tab === t.id ? 1.08 : 1 }}>
                  <Emoji path={t.path} native={t.native} size={52} />
                </motion.span>
                {t.label}
                {tab === t.id && <motion.span layoutId="bnb-tab" className="absolute inset-x-1 bottom-0 h-[3px] rounded-full bg-[#222]" />}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.section key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mx-auto max-w-[1120px] px-5 pt-5 @4xl:px-8">
            {tab === 'retreats' && (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-[22px] font-bold">Popular faces in MAC</h3>
                  <span className="grid size-9 place-items-center rounded-full bg-[#EBEBEB]">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
                {lead && <div className="mt-4 flex justify-center">{face(lead, 120)}</div>}
                <div className="mt-6 grid grid-cols-3 gap-x-3 gap-y-6 @2xl:grid-cols-4 @4xl:grid-cols-6">{crew.map((m) => face(m, 96))}</div>
              </>
            )}

            {tab === 'experiences' && (
              <>
                <h3 className="text-[22px] font-bold">Experiences hosted by P&amp;C</h3>
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 @3xl:grid-cols-3 @5xl:grid-cols-4">
                  {members.map((m) => (
                    <div key={m.id} className="relative">
                      <button onClick={() => setHost(m)} className="block w-full text-left">
                        <Photo m={m} className="aspect-square w-full rounded-2xl" />
                        {m.director && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold shadow">Director!</span>}
                        <p className="mt-2 flex items-center justify-between font-semibold">
                          {names.get(m.id)}
                          <span className="flex items-center gap-1 text-sm font-normal">
                            <Star className="size-3 fill-current" /> {rating(m)}
                          </span>
                        </p>
                        <p className="text-sm text-[#6A6A6A]">{['Retreat planning', 'Trivia night', 'Picnic on the lawn', 'Karaoke', 'Board games', 'Beach day'][seed(m.id, 6)]}</p>
                        <p className="text-sm">
                          <b>Free</b> · with {m.director ? 'the director' : 'an officer'}
                        </p>
                      </button>
                      <button onClick={() => save(m.id)} aria-label="Save" className="absolute right-3 top-3">
                        <motion.span animate={{ scale: saved.has(m.id) ? [1, 1.3, 1] : 1 }} className="block">
                          <Heart className={`size-6 drop-shadow ${saved.has(m.id) ? 'fill-[#FF385C] text-white' : 'fill-black/40 text-white'}`} />
                        </motion.span>
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'services' && (
              <>
                <h3 className="text-[22px] font-bold">Book a coffee chat</h3>
                <div className="mt-2 divide-y divide-black/10">
                  {members.map((m) => (
                    <button key={m.id} onClick={() => setHost(m)} className="flex w-full items-center gap-4 py-4 text-left">
                      <Photo m={m} className="size-16 rounded-xl" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">Coffee chat with {names.get(m.id)}</span>
                        <span className="block text-sm text-[#6A6A6A]">{m.role}</span>
                        <span className="text-sm">
                          <b>Free</b> · 30 min
                        </span>
                      </span>
                      <span className="rounded-lg border border-[#222] px-3 py-1.5 text-sm font-semibold">Book</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      {/* phone tab bar */}
      <nav className="absolute inset-x-0 bottom-0 flex h-16 items-center justify-around border-t border-black/10 bg-white text-[10px] text-[#6A6A6A] @4xl:hidden">
        <span className="flex flex-col items-center gap-1 font-semibold" style={{ color: PINK }}>
          <Search className="size-6" strokeWidth={2.6} /> Explore
        </span>
        <span className="flex flex-col items-center gap-1">
          <Heart className="size-6" /> Wishlists
        </span>
        <span className="flex flex-col items-center gap-1">
          <MacMark size={24} className="grayscale" /> Trips
        </span>
        <span className="flex flex-col items-center gap-1">
          <MessageSquare className="size-6" /> Messages
        </span>
        <span className="flex flex-col items-center gap-1">
          <MacMark size={24} /> Profile
        </span>
      </nav>

      <AnimatePresence>{host && <Host m={host} name={names.get(host.id) ?? host.first} onClose={() => setHost(null)} />}</AnimatePresence>
    </div>
  )
}
