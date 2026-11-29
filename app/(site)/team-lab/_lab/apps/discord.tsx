'use client'

// SPIKE: Management as Discord direct messages, as on the Instagram slide.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ChevronLeft, Gift, Heart, Linkedin, MessageCirclePlus, PlusCircle, Search, Smile, Sticker, UserPlus } from 'lucide-react'
import { seed, type LabMember } from '../teams'
import { Avatar, MacMark, shortNames } from '../ui'

const STATUS = ['online', 'idle', 'dnd', 'offline'] as const
const TIMES = ['6m', '7m', '4h', '2d', '3d', '1w', '2w']

function StatusDot({ m, ring = '#1E1F22', size = 16 }: { m: LabMember; ring?: string; size?: number }) {
  const s = STATUS[seed(m.id, STATUS.length)]!

  return (
    <span className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full" style={{ width: size + 6, height: size + 6, background: ring }}>
      {s === 'online' && <span className="rounded-full bg-[#23A55A]" style={{ width: size, height: size }} />}
      {s === 'idle' && (
        <span className="relative overflow-hidden rounded-full bg-[#F0B232]" style={{ width: size, height: size }}>
          <span className="absolute -left-[3px] -top-[3px] rounded-full" style={{ width: size * 0.7, height: size * 0.7, background: ring }} />
        </span>
      )}
      {s === 'dnd' && (
        <span className="grid place-items-center rounded-full bg-[#F23F43]" style={{ width: size, height: size }}>
          <span className="h-[3px] w-[55%] rounded-full" style={{ background: ring }} />
        </span>
      )}
      {s === 'offline' && <span className="rounded-full border-[4px] border-[#80848E]" style={{ width: size, height: size }} />}
    </span>
  )
}

function MacTag() {
  return (
    <span className="flex shrink-0 items-center gap-1 rounded-[4px] bg-[#3F4147] px-1.5 py-[1px] text-[12px] font-semibold text-[#DBDEE1]">
      <Heart className="size-3 fill-[#FFE330] text-[#FFE330]" /> MAC
    </span>
  )
}

function Rail() {
  return (
    <nav className="flex w-[72px] shrink-0 flex-col items-center gap-2 bg-[#1E1F22] pt-3">
      <span className="relative">
        <span className="absolute -left-[16px] top-1/2 h-10 w-1 -translate-y-1/2 rounded-r bg-white" />
        <span className="grid size-12 place-items-center rounded-2xl bg-[#5865F2]">
          <svg viewBox="0 0 24 24" className="size-7 fill-white">
            <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.7 1.4 5.1 3.7 6.7-.2 1.3-.9 2.5-1.9 3.4 2.2-.1 4.1-.9 5.5-2.1.9.2 1.8.3 2.7.3 5.5 0 10-3.9 10-8.6S17.5 3 12 3z" />
          </svg>
        </span>
      </span>
      <span className="h-0.5 w-8 rounded bg-[#35363C]" />
      <span className="relative">
        <span className="absolute -left-[16px] top-1/2 h-2 w-1 -translate-y-1/2 rounded-r bg-white" />
        <MacMark size={48} />
        <span className="absolute -bottom-1 -right-1 grid size-[22px] place-items-center rounded-full border-[3px] border-[#1E1F22] bg-[#F23F43] text-[11px] font-bold text-white">1</span>
      </span>
      <span className="grid size-12 place-items-center rounded-full bg-[#2B2D31] text-[#23A55A] transition-colors hover:rounded-2xl hover:bg-[#23A55A] hover:text-white">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
    </nav>
  )
}

function Chat({ m, name, onBack }: { m: LabMember; name: string; onBack?: () => void }) {
  return (
    <div className="flex h-full min-w-0 flex-col bg-[#313338]">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#26272B] px-3 shadow-[0_1px_0_rgba(0,0,0,0.2)]">
        {onBack && (
          <button onClick={onBack} aria-label="Back" className="-ml-1 grid size-8 place-items-center text-[#B5BAC1]">
            <ChevronLeft className="size-6" />
          </button>
        )}
        <span className="relative">
          <Avatar m={m} size={24} />
        </span>
        <span className="font-semibold text-white">{name}</span>
        <MacTag />
      </header>

      <div className="flex min-h-0 flex-1 flex-col justify-end overflow-y-auto px-4 pb-4">
        <div className="pb-4 pt-8">
          <Avatar m={m} size={80} />
          <p className="mt-3 text-[28px] font-bold leading-tight text-white">{name}</p>
          <p className="text-[#DBDEE1]">{m.name.toLowerCase().replace(/\s+/g, '.')}</p>
          <p className="mt-3 text-sm text-[#B5BAC1]">
            This is the beginning of your direct message history with <span className="font-semibold text-[#DBDEE1]">{name}</span>.
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-[#B5BAC1]">
            <MacMark size={18} /> 1 Mutual Server
          </p>
        </div>
        <div className="my-2 flex items-center gap-2 text-xs font-semibold text-[#949BA4]">
          <span className="h-px flex-1 bg-[#3F4147]" /> Today <span className="h-px flex-1 bg-[#3F4147]" />
        </div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex gap-3 py-1">
          <Avatar m={m} size={40} />
          <div className="min-w-0">
            <p className="text-[15px]">
              <span className="font-semibold text-white">{name}</span> <span className="ml-1 text-xs text-[#949BA4]">Today at 9:41 AM</span>
            </p>
            <p className="text-[15px] text-[#DBDEE1]">hey! I&apos;m {m.first} 👋</p>
            <p className="text-[15px] text-[#DBDEE1]">
              I&apos;m the <span className="rounded bg-[#5865F2]/30 px-1 font-medium text-[#C9CDFB]">@{m.role}</span> at MAC
            </p>
            {m.linkedIn ? (
              <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-2 block max-w-[420px] rounded border-l-4 border-[#0A66C2] bg-[#2B2D31] p-3 hover:bg-[#2E3035]">
                <span className="block text-xs text-[#B5BAC1]">LinkedIn</span>
                <span className="block font-semibold text-[#00A8FC] hover:underline">{m.name} | LinkedIn</span>
                <span className="mt-1 block text-sm text-[#DBDEE1]">{m.role} at Monash Association of Coding. Say hi and connect.</span>
              </a>
            ) : (
              <p className="text-[15px] text-[#DBDEE1]">come say hi at the next event</p>
            )}
          </div>
        </motion.div>
      </div>

      <div className="shrink-0 px-4 pb-4">
        <div className="flex h-11 items-center gap-3 rounded-lg bg-[#383A40] px-3 text-[#B5BAC1]">
          <PlusCircle className="size-5 fill-[#B5BAC1] text-[#383A40]" />
          <span className="flex-1 truncate text-[15px] text-[#6D6F78]">Message @{name}</span>
          <Gift className="hidden size-5 @md:block" />
          <Sticker className="hidden size-5 @md:block" />
          <Smile className="size-5" />
        </div>
      </div>
    </div>
  )
}

function ProfilePanel({ m, name }: { m: LabMember; name: string }) {
  const banners = ['#5865F2', '#E5484D', '#23A55A', '#F0B232', '#EB459E']

  return (
    <aside className="hidden w-[300px] shrink-0 flex-col overflow-y-auto bg-[#232428] @6xl:flex">
      <div className="h-[106px] shrink-0" style={{ background: banners[seed(m.id, banners.length)] }} />
      <div className="px-4 pb-4">
        <div className="relative -mt-12 w-fit rounded-full border-[6px] border-[#232428]">
          <Avatar m={m} size={80} />
          <StatusDot m={m} ring="#232428" size={14} />
        </div>
        <p className="mt-3 text-xl font-bold text-white">{name}</p>
        <p className="text-sm text-[#DBDEE1]">{m.name.toLowerCase().replace(/\s+/g, '.')}</p>
        <div className="mt-3 rounded-lg bg-[#111214] p-3 text-sm">
          <p className="text-xs font-bold uppercase text-[#B5BAC1]">Role</p>
          <p className="mt-1 flex items-center gap-1.5 text-[#DBDEE1]">
            <span className="size-3 rounded-full bg-[#FFE330]" /> {m.role}
          </p>
          <p className="mt-3 text-xs font-bold uppercase text-[#B5BAC1]">Member since</p>
          <p className="mt-1 flex items-center gap-1.5 text-[#DBDEE1]">
            <MacMark size={16} /> 2026
          </p>
          {m.linkedIn && (
            <>
              <p className="mt-3 text-xs font-bold uppercase text-[#B5BAC1]">Connections</p>
              <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" className="mt-1.5 flex items-center gap-2 rounded border border-[#3F4147] px-2 py-1.5 text-[#DBDEE1] hover:bg-[#2B2D31]">
                <Linkedin className="size-4 text-[#0A66C2]" /> {m.first} on LinkedIn
              </a>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}

export function DiscordSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const [open, setOpen] = useState<string | null>(null)
  const [focus, setFocus] = useState<string>(members[0]?.id ?? '')
  const current = members.find((m) => m.id === (open ?? focus)) ?? members[0]

  const pick = (m: LabMember) => {
    setFocus(m.id)
    setOpen(m.id)
  }

  return (
    <div className="@container relative flex h-full overflow-hidden bg-[#1E1F22] text-[#DBDEE1]">
      <Rail />

      <section className="flex min-w-0 flex-1 flex-col rounded-tl-2xl bg-[#2B2D31] @3xl:max-w-[340px] @3xl:rounded-none">
        <div className="px-4 pb-2 pt-4">
          <p className="text-xl font-bold text-white">Management</p>
          <div className="mt-3 flex gap-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1E1F22]">
              <Search className="size-[18px] text-[#B5BAC1]" />
            </span>
            <span className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#1E1F22] text-[15px] font-semibold text-[#DBDEE1]">
              <UserPlus className="size-[18px]" /> Add Friends
            </span>
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto px-2 pb-24 @3xl:pb-4">
          {members.map((m, i) => {
            const on = current?.id === m.id

            return (
              <li key={m.id}>
                <button
                  onClick={() => pick(m)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl px-3 py-3 text-left transition-colors ${on ? 'bg-[#35373C]' : 'hover:bg-[#35373C]/60'}`}
                >
                  <span className="relative shrink-0">
                    <Avatar m={m} size={52} />
                    <StatusDot m={m} ring={on ? '#35373C' : '#2B2D31'} size={13} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[17px] font-semibold text-white">{names.get(m.id)}</span>
                      <MacTag />
                    </span>
                    <span className="block truncate text-sm text-[#949BA4]">You: {m.role}</span>
                  </span>
                  <span className="self-start pt-1 text-xs text-[#949BA4]">{TIMES[i % TIMES.length]}</span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* phone tab bar */}
        <div className="absolute inset-x-0 bottom-0 flex h-16 items-center justify-around border-t border-[#1E1F22] bg-[#2B2D31] text-[11px] text-[#B5BAC1] @3xl:hidden">
          <span className="flex flex-col items-center gap-0.5 text-white">
            <MacMark size={24} />
            Home
          </span>
          <span className="flex flex-col items-center gap-0.5">
            <Bell className="size-6" />
            Notifications
          </span>
          <span className="flex flex-col items-center gap-0.5">
            {members[0] && <Avatar m={members[0]} size={24} />}
            You
          </span>
        </div>
        <button aria-label="New message" className="absolute bottom-20 right-4 grid size-14 place-items-center rounded-full bg-[#5865F2] shadow-lg @3xl:hidden">
          <MessageCirclePlus className="size-6 text-white" />
        </button>
      </section>

      {/* wide: chat + profile beside the list */}
      {current && (
        <div className="hidden min-w-0 flex-1 @3xl:flex">
          <div className="min-w-0 flex-1">
            <Chat key={current.id} m={current} name={names.get(current.id) ?? current.first} />
          </div>
          <ProfilePanel m={current} name={names.get(current.id) ?? current.first} />
        </div>
      )}

      {/* narrow: chat slides over the list */}
      <AnimatePresence>
        {open && current && (
          <motion.div
            className="absolute inset-0 z-20 @3xl:hidden"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <Chat m={current} name={names.get(current.id) ?? current.first} onBack={() => setOpen(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
