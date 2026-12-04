'use client'

// SPIKE: Marketing as Gmail, with the team's newsletter open.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Archive, ChevronLeft, Clock, File, Forward, Inbox, Linkedin, Menu, Pencil, Reply, Search, Send, Star, Tag, Trash2 } from 'lucide-react'
import type { LabMember } from '../teams'
import { BRANDS } from '../brands'
import { Emoji, MacMark, Photo, shortNames, useToday } from '../ui'

const FOLDERS = [
  { name: 'Inbox', icon: Inbox, count: 12 },
  { name: 'Starred', icon: Star },
  { name: 'Snoozed', icon: Clock },
  { name: 'Sent', icon: Send },
  { name: 'Drafts', icon: File, count: 3 },
] as const

const LABELS = ['MAC Weekly', 'Events', 'Sponsors']

export function NewsletterSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const today = useToday()
  const [starred, setStarred] = useState(false)
  const lead = members.find((m) => m.director)
  const crew = members.filter((m) => m !== lead)
  const date = today?.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) ?? ''

  return (
    <div className="@container relative flex h-full flex-col bg-[#F6F8FC] text-[#1B1B1B]">
      {/* Gmail's top bar */}
      <header className="flex h-16 shrink-0 items-center gap-2 px-3 text-[#444746]">
        <span className="grid size-10 place-items-center">
          <Menu className="size-6" />
        </span>
        <span className="flex items-center gap-2 pr-4 text-[22px] text-[#444746]">
          <svg viewBox={BRANDS.gmail.viewBox} className="h-6 w-8" aria-hidden>
            {BRANDS.gmail.glyph}
          </svg>
          Gmail
        </span>
        <span className="hidden h-12 max-w-[720px] flex-1 items-center gap-3 rounded-full bg-[#E9EEF6] px-4 text-[15px] text-[#5F6368] @2xl:flex">
          <Search className="size-5" /> Search mail
        </span>
        <MacMark size={32} className="ml-auto" />
      </header>

      <div className="flex min-h-0 flex-1">
        {/* folders, on wider windows */}
        <aside className="hidden w-[232px] shrink-0 pr-3 @4xl:block">
          <span className="mb-4 ml-2 flex h-14 w-fit items-center gap-3 rounded-2xl bg-[#C2E7FF] pl-4 pr-6 text-sm font-medium text-[#001D35]">
            <Pencil className="size-5" /> Compose
          </span>
          {FOLDERS.map((f, i) => (
            <span key={f.name} className={`flex h-8 items-center gap-4 rounded-r-full pl-6 pr-3 text-sm ${i === 0 ? 'bg-[#D3E3FD] font-bold text-[#041E49]' : 'text-[#1F1F1F]'}`}>
              <f.icon className="size-[18px]" />
              {f.name}
              {'count' in f && <span className="ml-auto text-xs">{f.count}</span>}
            </span>
          ))}
          <p className="mb-1 mt-5 pl-6 text-base text-[#1F1F1F]">Labels</p>
          {LABELS.map((l) => (
            <span key={l} className="flex h-8 items-center gap-4 pl-6 text-sm text-[#1F1F1F]">
              <Tag className="size-[18px]" /> {l}
            </span>
          ))}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white @4xl:mb-3 @4xl:mr-3 @4xl:rounded-2xl">
          {/* the open email's toolbar */}
          <div className="flex h-12 shrink-0 items-center gap-1 border-b border-black/10 px-2 text-[#444746]">
            <span className="grid size-10 place-items-center">
              <ChevronLeft className="size-5" />
            </span>
            {[Archive, Trash2].map((I, i) => (
              <span key={i} className="grid size-10 place-items-center rounded-full hover:bg-black/5">
                <I className="size-5" />
              </span>
            ))}
            <button onClick={() => setStarred((s) => !s)} aria-label="Star" className="ml-auto grid size-10 place-items-center rounded-full hover:bg-black/5">
              <Star className={`size-5 ${starred ? 'fill-[#F4B400] text-[#F4B400]' : ''}`} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[680px] px-4 pb-16 pt-5">
              <p className="text-[22px] leading-snug text-[#1F1F1F]">Meet the people behind every post 📬</p>
              <div className="mt-3 flex items-center gap-3 text-sm">
                <MacMark size={40} />
                <div className="min-w-0 flex-1">
                  <p>
                    <b>MAC Marketing</b> <span className="text-[#5F6368]">&lt;marketing@monashcoding.com&gt;</span>
                  </p>
                  <p className="text-[#5F6368]">to me · {date}</p>
                </div>
                <Reply className="size-5 text-[#5F6368]" />
              </div>

              {/* the email itself */}
              <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mt-5 overflow-hidden rounded-lg border border-black/10 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                <div className="flex items-center justify-between border-b-[3px] border-[#1B1B1B] px-6 py-4">
                  <span className="flex items-center gap-2 text-sm font-extrabold tracking-tight">
                    <MacMark size={28} /> The MAC Weekly
                  </span>
                  <span className="text-xs text-[#6B6B6B]">Issue 12 · {date}</span>
                </div>

                <div className="bg-[#FFE330] px-6 py-8">
                  <p className="text-[13px] font-semibold">This week</p>
                  <h2 className="mt-1 text-[clamp(1.9rem,6cqi,2.8rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">The Marketing Issue</h2>
                  <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed">Every poster, post and promo you&apos;ve seen from MAC started with these {members.length} people. Here&apos;s who they are.</p>
                </div>

                {lead && (
                  <section className="grid gap-5 border-b border-black/10 px-6 py-7 @lg:grid-cols-[180px_1fr]">
                    <div className="relative">
                      <Photo m={lead} className="aspect-[4/5] w-full rounded-md @lg:w-[180px]" />
                      <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold shadow">Director!</span>
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#6B6B6B]">From the director</p>
                      <p className="mt-1 text-2xl font-extrabold tracking-tight">{lead.name}</p>
                      <p className="mt-3 border-l-[3px] border-[#FFE330] pl-4 text-[15px] italic leading-relaxed text-[#333]">&ldquo;If you&apos;ve stopped scrolling on a MAC post, that was us. Come say hi at the next event.&rdquo;</p>
                      {lead.linkedIn && (
                        <a href={lead.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#1B1B1B] px-4 py-2 text-sm font-semibold text-white hover:bg-black">
                          <Linkedin className="size-4" /> Connect with {lead.first}
                        </a>
                      )}
                    </div>
                  </section>
                )}

                <section className="px-6 py-7">
                  <p className="flex items-center gap-2 text-lg font-extrabold">
                    <Emoji path="Megaphone/3D/megaphone_3d.png" native="📣" size={24} /> The team
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 @lg:grid-cols-3">
                    {crew.map((m, i) => (
                      <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
                        <Photo m={m} className="aspect-square w-full rounded-md" />
                        <p className="mt-2 font-bold">{names.get(m.id)}</p>
                        <p className="text-[13px] text-[#6B6B6B]">{m.role}</p>
                        {m.linkedIn && (
                          <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[13px] font-semibold text-[#0A66C2] underline underline-offset-2">
                            LinkedIn
                          </a>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </section>

                <section className="mx-6 mb-7 rounded-md bg-[#F6F8FC] p-5 text-sm">
                  <p className="font-bold">Want your event promoted?</p>
                  <p className="mt-1 text-[#555]">Reply to this email and the team will get it on the feed.</p>
                </section>

                <footer className="border-t border-black/10 px-6 py-5 text-center text-xs text-[#8A8A8A]">
                  Monash Association of Coding · Clayton VIC
                  <br />
                  You&apos;re getting this because you&apos;re a MAC member. <span className="underline">Unsubscribe</span>
                </footer>
              </motion.article>

              <div className="mt-5 flex gap-2">
                <span className="flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-sm text-[#444]">
                  <Reply className="size-4" /> Reply
                </span>
                <span className="flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-sm text-[#444]">
                  <Forward className="size-4" /> Forward
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
