'use client'

// SPIKE: Sponsorship as a LinkedIn company page, as on the Instagram slide.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, BriefcaseBusiness, Ellipsis, Globe, House, MessageSquareMore, Plus, Search, Send, ThumbsUp, MessageCircle, Repeat2, Users, X, Check } from 'lucide-react'
import { appFor, type LabMember } from '../teams'
import { AppIcon, Avatar, LeadBubble, MacMark, Mascot, Photo, shortNames, useEscape } from '../ui'

const BLUE = '#0A66C2'

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`overflow-hidden rounded-lg border border-black/[0.08] bg-white ${className}`}>{children}</section>
}

function Profile({ m, name, onClose }: { m: LabMember; name: string; onClose: () => void }) {
  useEscape(true, onClose)

  return (
    <motion.div className="absolute inset-0 z-30 grid place-items-end bg-black/50 @2xl:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full overflow-hidden rounded-t-2xl bg-white @2xl:w-[520px] @2xl:rounded-lg"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 320 }}
      >
        <div className="h-28 bg-[linear-gradient(110deg,#A0B4B7,#D6CFC4)]" />
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/80">
          <X className="size-5" />
        </button>
        <div className="px-6 pb-6">
          <span className="-mt-16 block w-fit rounded-full border-4 border-white">
            <Avatar m={m} size={128} />
          </span>
          <p className="mt-3 text-2xl font-semibold">{m.name}</p>
          <p className="text-[15px]">{m.role} at Monash Association of Coding</p>
          <p className="mt-1 text-sm text-[#666]">
            Clayton, Victoria, Australia · <span className="font-semibold" style={{ color: BLUE }}>Contact info</span>
          </p>
          <p className="mt-1 text-sm font-semibold" style={{ color: BLUE }}>
            500+ connections
          </p>
          <div className="mt-4 flex gap-2">
            {m.linkedIn ? (
              <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full px-5 py-1.5 font-semibold text-white" style={{ background: BLUE }}>
                <Plus className="size-4" strokeWidth={3} /> Connect
              </a>
            ) : (
              <span className="rounded-full bg-[#EBEBEB] px-5 py-1.5 font-semibold text-[#666]">No LinkedIn yet</span>
            )}
            <span className="rounded-full border px-5 py-1.5 font-semibold" style={{ borderColor: BLUE, color: BLUE }}>
              Message
            </span>
            <span className="grid size-9 place-items-center rounded-full border border-[#666] text-[#666]">
              <Ellipsis className="size-4" />
            </span>
          </div>
          <p className="mt-2 text-xs text-[#666]">{name} is one of the people you&apos;d talk to about sponsoring MAC.</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function LinkedInSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const [follow, setFollow] = useState(false)
  const [open, setOpen] = useState<LabMember | null>(null)
  const lead = members.find((m) => m.director)
  const crew = members.filter((m) => m !== lead)

  const nav = [
    { I: House, label: 'Home', dot: true },
    { I: Users, label: 'My Network' },
    { I: BriefcaseBusiness, label: 'Jobs' },
    { I: MessageSquareMore, label: 'Messaging' },
    { I: Bell, label: 'Notifications' },
  ]

  return (
    <div className="@container relative flex h-full flex-col bg-[#F4F2EE] text-[rgba(0,0,0,0.9)]">
      <header className="shrink-0 border-b border-black/10 bg-white">
        <div className="mx-auto flex h-[60px] max-w-[1128px] items-center gap-3 px-4">
          <span className="grid size-10 place-items-center rounded-md" style={{ background: BLUE }}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 9l4-5 4 5M8 15l4 5 4-5" />
            </svg>
          </span>
          <span className="flex h-10 flex-1 items-center gap-2 rounded-md bg-[#EDF3F8] px-3 text-[#666] @3xl:max-w-[280px] @3xl:flex-none @3xl:w-[280px]">
            <Search className="size-5 text-[#191919]" /> Search
          </span>
          <nav className="ml-auto flex items-center gap-4 text-[#666] @3xl:gap-7">
            {nav.map(({ I, label, dot }, i) => (
              <span key={label} className={`relative flex-col items-center text-xs ${i > 2 ? 'hidden @md:flex' : 'flex'}`}>
                <I className="size-6 fill-current" strokeWidth={1.2} />
                {dot && <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-white bg-[#CB112D]" />}
                <span className="hidden @3xl:block">{label}</span>
              </span>
            ))}
            <span className="flex flex-col items-center text-xs">
              <MacMark size={26} />
              <span className="hidden @3xl:block">Me</span>
            </span>
          </nav>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-[1128px] gap-3 p-3 @4xl:grid-cols-[225px_1fr_300px] @4xl:gap-6 @4xl:py-6">
          {/* left */}
          <div className="hidden space-y-3 @4xl:block">
            <Card>
              <div className="h-14" style={{ background: BLUE }} />
              <div className="px-4 pb-4">
                <span className="-mt-8 block w-fit rounded-md border-2 border-white bg-white p-1">
                  <Mascot pose="max-arms-up" size={48} />
                </span>
                <p className="mt-2 font-semibold">Monash Association of Coding</p>
                <p className="text-xs text-[#666]">Sponsorship team · {members.length} people</p>
              </div>
              <div className="border-t border-black/10 px-4 py-3 text-xs">
                <p className="flex justify-between text-[#666]">
                  Page visitors <b style={{ color: BLUE }}>1,204</b>
                </p>
                <p className="mt-1 flex justify-between text-[#666]">
                  Partners <b style={{ color: BLUE }}>24</b>
                </p>
              </div>
            </Card>
          </div>

          {/* centre */}
          <div className="min-w-0 space-y-3">
            <Card>
              <div className="h-16 @3xl:h-24" style={{ background: 'linear-gradient(90deg,#0A58A8,#0A66C2)' }} />
              <div className="px-5 pb-5">
                <span className="-mt-9 block w-fit rounded-md border border-black/10 bg-white p-1.5 shadow-sm">
                  <Mascot pose="max-arms-up" size={64} />
                </span>
                <p className="mt-3 text-[26px] font-semibold leading-tight">Sponsorship</p>
                <p className="text-sm">Industry partnerships at Monash Association of Coding</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#666]">
                  <MacMark size={20} /> {follow ? 'You and 1 other connection follow this page' : '1 other connection follows this page'}
                </p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setFollow((f) => !f)} className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${follow ? 'border border-[#666] text-[#666]' : 'text-white'}`} style={follow ? undefined : { background: BLUE }}>
                    {follow ? <Check className="size-4" /> : <Plus className="size-4" strokeWidth={3} />} {follow ? 'Following' : 'Follow'}
                  </button>
                  <span className="flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold" style={{ borderColor: BLUE, color: BLUE }}>
                    <Globe className="size-4" /> Visit website
                  </span>
                </div>
              </div>
              <div className="flex gap-6 border-t border-black/10 px-5 text-sm font-semibold text-[#666]">
                {['Home', 'About', 'Posts', 'People'].map((t, i) => (
                  <span key={t} className={`py-3 ${i === 3 ? 'border-b-2 text-[#01754F]' : ''}`} style={i === 3 ? { borderColor: '#01754F' } : undefined}>
                    {t}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <p className="text-xl font-semibold">About</p>
              {lead && (
                <div className="mt-4 flex justify-center">
                  <button onClick={() => setOpen(lead)} className="relative flex flex-col items-center">
                    <LeadBubble className="-left-[72px] top-0 !bg-[#EEF3F8] !px-3 !py-1.5 !text-[13px]" />
                    <Avatar m={lead} size={104} />
                    <span className="mt-2 text-lg font-semibold">{names.get(lead.id)}</span>
                  </button>
                </div>
              )}
              <div className="mt-6 grid grid-cols-2 gap-y-5 @md:grid-cols-4">
                {crew.map((m) => (
                  <button key={m.id} onClick={() => setOpen(m)} className="flex flex-col items-center">
                    <Avatar m={m} size={84} />
                    <span className="mt-2 font-semibold">{names.get(m.id)}</span>
                    <span className="text-sm text-[#666]">Officer</span>
                    <span className="mt-2 flex items-center gap-1 rounded-full border px-3 py-0.5 text-sm font-semibold" style={{ borderColor: BLUE, color: BLUE }}>
                      <Plus className="size-3.5" strokeWidth={3} /> Connect
                    </span>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <p className="flex items-center gap-2 text-sm">
                <MacMark size={44} />
                <span className="leading-tight">
                  <b className="block">Monash Association of Coding</b>
                  <span className="text-xs text-[#666]">2,417 followers · 2d · <Globe className="inline size-3" /></span>
                </span>
              </p>
              <p className="mt-3 text-sm">We&apos;re looking for partners for 2027. If your company wants to meet Monash&apos;s best student developers, our sponsorship team would love to chat 🤝</p>
              <div className="mt-3 grid grid-cols-4 gap-1 overflow-hidden rounded-md">
                {members.slice(0, 4).map((m) => (
                  <Photo key={m.id} m={m} className="aspect-square w-full" />
                ))}
              </div>
              <div className="mt-3 flex justify-around border-t border-black/10 pt-2 text-sm font-semibold text-[#666]">
                <span className="flex items-center gap-1.5">
                  <ThumbsUp className="size-4" /> Like
                </span>
                <span className="flex items-center gap-1.5">
                  <MessageCircle className="size-4" /> Comment
                </span>
                <span className="flex items-center gap-1.5">
                  <Repeat2 className="size-4" /> Repost
                </span>
                <span className="flex items-center gap-1.5">
                  <Send className="size-4" /> Send
                </span>
              </div>
            </Card>
          </div>

          {/* right */}
          <div className="hidden @4xl:block">
            <Card className="p-4">
              <p className="font-semibold">Pages people also viewed</p>
              {(['events', 'design', 'outreach'] as const).map((g) => {
                const a = appFor(g)

                return (
                  <div key={g} className="mt-4 flex gap-3">
                    <AppIcon app={a} size={44} />
                    <div className="min-w-0">
                      <p className="font-semibold leading-tight">{a.name}</p>
                      <p className="text-xs text-[#666]">{a.kind}</p>
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#666] px-3 py-0.5 text-sm font-semibold text-[#666]">
                        <Plus className="size-3.5" strokeWidth={3} /> Follow
                      </span>
                    </div>
                  </div>
                )
              })}
            </Card>
            <p className="mt-4 px-4 text-center text-xs leading-relaxed text-[#666]">About · Accessibility · Help Center · Privacy &amp; Terms · Advertising</p>
          </div>
        </div>
      </div>

      <AnimatePresence>{open && <Profile m={open} name={names.get(open.id) ?? open.first} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  )
}
