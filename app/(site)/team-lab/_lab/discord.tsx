'use client'

// SPIKE: Management as a Discord direct-messages list, as on the Instagram slide.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Linkedin, MessageCircle, Plus, Search } from 'lucide-react'
import { Avatar } from './skins'
import { seed, type LabMember } from './teams'

const STATUS = ['#23A55A', '#F0B232', '#F23F43', '#80848E']

function Profile({ m, onClose }: { m: LabMember; onClose: () => void }) {
  return (
    <motion.div className="absolute inset-0 z-30 flex items-end bg-black/60 @xl:items-center @xl:justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 340 }}
        className="w-full overflow-hidden rounded-t-2xl bg-[#232428] @xl:max-w-[340px] @xl:rounded-2xl"
      >
        <div className="h-16 bg-[#5865F2]" />
        <div className="px-4 pb-5">
          <div className="-mt-10 w-fit rounded-full border-[6px] border-[#232428]">
            <Avatar m={m} size={76} />
          </div>
          <p className="mt-2 text-xl font-bold text-white">{m.name}</p>
          <p className="text-sm text-[#B5BAC1]">{m.role}</p>
          {m.linkedIn ? (
            <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-[#5865F2] py-2.5 text-sm font-semibold text-white hover:bg-[#4752C4]">
              <Linkedin className="size-4" /> Open LinkedIn
            </a>
          ) : (
            <p className="mt-4 text-center text-sm text-[#949BA4]">No LinkedIn shared yet</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export function DiscordSkin({ members }: { members: LabMember[] }) {
  const [profile, setProfile] = useState<LabMember | null>(null)

  return (
    <div className="@container relative flex h-full overflow-hidden bg-[#1E1F22] text-[#DBDEE1]">
      <nav className="flex w-[68px] shrink-0 flex-col items-center gap-2.5 py-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-[#5865F2]">
          <MessageCircle className="size-6 fill-white text-white" />
        </span>
        <span className="h-0.5 w-8 rounded bg-white/10" />
        <span className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo.jpg" alt="MAC" className="size-12 rounded-full" />
          <span className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border-[3px] border-[#1E1F22] bg-[#F23F43] text-[10px] font-bold text-white">1</span>
        </span>
        <span className="grid size-12 place-items-center rounded-full bg-[#2B2D31]">
          <Plus className="size-6 text-[#23A55A]" />
        </span>
      </nav>

      <section className="flex min-w-0 flex-1 flex-col rounded-tl-2xl bg-[#2B2D31]">
        <div className="px-4 pb-2 pt-4">
          <p className="text-xl font-bold text-white">Management</p>
          <div className="mt-3 flex gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#1E1F22]">
              <Search className="size-4 text-[#B5BAC1]" />
            </span>
            <span className="flex h-9 flex-1 items-center justify-center rounded-full bg-[#1E1F22] text-sm font-semibold text-[#DBDEE1]">Messages</span>
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto px-2 pb-4">
          {members.map((m, i) => (
            <li key={m.id}>
              <button onClick={() => setProfile(m)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-white/[0.05] active:bg-white/[0.08]">
                <span className="relative shrink-0">
                  <Avatar m={m} size={48} />
                  <span className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full border-[3px] border-[#2B2D31]" style={{ background: STATUS[seed(m.id, STATUS.length)] }} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate font-semibold text-white">{m.first}</span>
                    <span className="flex shrink-0 items-center gap-0.5 rounded bg-[#FFE330]/15 px-1 text-[10px] font-bold text-[#FFE330]">
                      <Heart className="size-2.5 fill-current" /> MAC
                    </span>
                  </span>
                  <span className="block truncate text-sm text-[#949BA4]">You: {m.role}</span>
                </span>
                <span className="self-start pt-1 text-xs text-[#949BA4]">{i === 0 ? '6m' : `${i * 3 + 4}m`}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <AnimatePresence>{profile && <Profile m={profile} onClose={() => setProfile(null)} />}</AnimatePresence>
    </div>
  )
}
