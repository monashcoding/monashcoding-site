'use client'

// SPIKE: Projects as a Notion page, as on the Instagram slide.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronsRight, Compass, Ellipsis, FileText, Inbox, Linkedin, MessageSquareText, Plus, Search, Send, Settings, Star, Table2, Trash2, UserPlus, House, LayoutTemplate } from 'lucide-react'
import type { LabMember } from '../teams'
import { Emoji, MacMark, Photo, shortNames, useEscape } from '../ui'

function Row({ icon, label, active, muted }: { icon: React.ReactNode; label: string; active?: boolean; muted?: boolean }) {
  return (
    <span className={`flex h-[30px] items-center gap-2 rounded-md px-2 ${active ? 'bg-black/[0.05] font-medium text-[#37352F]' : muted ? 'text-[#91918E]' : 'text-[#5F5E5B]'} hover:bg-black/[0.04]`}>
      <span className="grid size-5 place-items-center">{icon}</span>
      <span className="truncate">{label}</span>
    </span>
  )
}

function Peek({ m, name, onClose }: { m: LabMember; name: string; onClose: () => void }) {
  useEscape(true, onClose)

  return (
    <motion.aside
      className="absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l border-[#E9E9E7] bg-white shadow-[-12px_0_32px_rgba(15,15,15,0.1)] @3xl:w-[min(520px,55%)]"
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 34, stiffness: 320 }}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 px-3 text-[#91918E]">
        <button onClick={onClose} aria-label="Close peek" className="grid size-7 place-items-center rounded hover:bg-black/5">
          <ChevronsRight className="size-5" />
        </button>
        <span className="ml-auto text-sm">Share</span>
        <MessageSquareText className="size-[18px]" />
        <Star className="size-[18px]" />
        <Ellipsis className="size-[18px]" />
      </div>
      <div className="overflow-y-auto px-8 pb-10 pt-4 @3xl:px-12">
        <Photo m={m} className="aspect-square w-24 rounded-xl" />
        <h3 className="mt-4 text-[32px] font-bold leading-tight text-[#37352F]">{m.name}</h3>
        <dl className="mt-5 grid grid-cols-[120px_1fr] gap-y-3 text-sm">
          <dt className="flex items-center gap-1.5 text-[#91918E]">
            <Table2 className="size-4" /> Role
          </dt>
          <dd>
            <span className={`rounded px-1.5 py-0.5 ${m.director ? 'bg-[#FBF3DB] text-[#89632A]' : 'bg-[#E7F3F8] text-[#28456C]'}`}>{m.role}</span>
          </dd>
          <dt className="flex items-center gap-1.5 text-[#91918E]">
            <Table2 className="size-4" /> Team
          </dt>
          <dd>
            <span className="rounded bg-[#F1F1EF] px-1.5 py-0.5">Projects</span>
          </dd>
          <dt className="flex items-center gap-1.5 text-[#91918E]">
            <Linkedin className="size-4" /> LinkedIn
          </dt>
          <dd>
            {m.linkedIn ? (
              <a className="text-[#37352F] underline decoration-[#91918E]/60 underline-offset-2" href={m.linkedIn} target="_blank" rel="noopener noreferrer">
                {name} on LinkedIn
              </a>
            ) : (
              <span className="text-[#91918E]">Empty</span>
            )}
          </dd>
        </dl>
        <div className="mt-6 border-t border-[#E9E9E7] pt-5 text-[15px] leading-relaxed text-[#37352F]">
          <p>
            👋 Hi, I&apos;m {name}. {m.director ? 'I lead the Projects team.' : 'I build things with the Projects team.'}
          </p>
          <p className="mt-2 text-[#91918E]">Press Enter to continue with an empty page, or pick a template</p>
        </div>
      </div>
    </motion.aside>
  )
}

export function NotionSkin({ members }: { members: LabMember[] }) {
  const names = shortNames(members)
  const [peek, setPeek] = useState<LabMember | null>(null)

  return (
    <div className="@container relative flex h-full bg-white text-[14px] text-[#37352F]">
      <aside className="hidden w-[240px] shrink-0 flex-col bg-[#F8F8F7] px-1.5 py-2 @3xl:flex">
        <span className="flex h-9 items-center gap-2 px-2 font-medium">
          <span className="grid size-[22px] place-items-center rounded bg-[#2383E2] text-xs font-bold text-white">L</span>
          MAC Projects <ChevronDown className="size-3.5 text-[#91918E]" />
        </span>
        <Row icon={<Search className="size-4" />} label="Search" />
        <Row icon={<House className="size-4" />} label="Home" active />
        <Row icon={<Inbox className="size-4" />} label="Inbox" />
        <p className="mb-1 mt-4 px-2 text-xs font-medium text-[#91918E]">Teamspaces</p>
        <Row icon={<span className="text-sm">🏠</span>} label="MAC Projects" />
        <Row icon={<Compass className="size-4" />} label="Teamspace Home" />
        <Row icon={<Plus className="size-4" />} label="Add new" muted />
        <p className="mb-1 mt-4 px-2 text-xs font-medium text-[#91918E]">Private</p>
        <Row icon={<FileText className="size-4" />} label="Current Projects" />
        <Row icon={<FileText className="size-4" />} label="Shared Projects" />
        <Row icon={<Table2 className="size-4" />} label="Projects" />
        <Row icon={<Ellipsis className="size-4" />} label="More" muted />
        <div className="mt-4">
          <Row icon={<Settings className="size-4" />} label="Settings" />
          <Row icon={<LayoutTemplate className="size-4" />} label="Templates" />
          <Row icon={<Trash2 className="size-4" />} label="Trash" />
        </div>
        <div className="mt-auto">
          <Row icon={<UserPlus className="size-4" />} label="Invite members" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center gap-1.5 px-3 text-[#37352F]">
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <span>🏠</span> <span className="hidden @md:inline">MAC Projects</span> <span className="hidden text-[#91918E] @md:inline">/</span>
            <MacMark size={18} /> <span className="truncate">Meet the Projects Team!</span>
          </span>
          <span className="ml-auto hidden text-[#91918E] @xl:inline">Edited just now</span>
          <span className="ml-2 hidden @md:inline">Share</span>
          <MessageSquareText className="ml-2 size-[18px]" />
          <Star className="ml-1 size-[18px]" />
          <Ellipsis className="ml-1 size-[18px]" />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[760px] px-6 pb-16 pt-10 @3xl:px-14">
            <MacMark size={78} />
            <h2 className="mt-4 text-[clamp(1.8rem,5cqi,2.5rem)] font-bold leading-tight tracking-[-0.01em]">Meet the Projects Team!</h2>
            <p className="mt-1 text-[#91918E]">MAC • {members.length} members • Active workspace</p>
            <div className="mt-6 grid grid-cols-2 gap-4 @3xl:grid-cols-3">
              {members.map((m) => (
                <motion.button
                  key={m.id}
                  whileHover={{ y: -2 }}
                  onClick={() => setPeek(m)}
                  className="overflow-hidden rounded-[14px] border border-[#E9E9E7] bg-white text-left shadow-[0_2px_8px_rgba(15,15,15,0.06)] transition-shadow hover:shadow-[0_6px_18px_rgba(15,15,15,0.1)]"
                >
                  <Photo m={m} className="aspect-[6/5] w-full" />
                  <p className="truncate px-4 py-2.5 text-[15px] font-medium">
                    {names.get(m.id)}
                    {m.director ? ' (Director)' : ''}
                  </p>
                </motion.button>
              ))}
              <span className="grid min-h-[120px] place-items-center rounded-[14px] border border-dashed border-[#E9E9E7] text-[#91918E]">
                <span className="flex items-center gap-1.5">
                  <Plus className="size-4" /> New
                </span>
              </span>
            </div>
            <p className="mt-10 flex items-center gap-2 text-[#91918E]">
              <Emoji path="Light%20bulb/3D/light_bulb_3d.png" native="💡" size={20} /> Want to build with us? Check out the projects board.
            </p>
          </div>
        </div>
      </div>

      <span className="absolute bottom-4 right-4 hidden size-10 place-items-center rounded-full border border-[#E9E9E7] bg-white text-[#37352F] shadow @3xl:grid">
        <Send className="size-4" />
      </span>

      <AnimatePresence>{peek && <Peek m={peek} name={names.get(peek.id) ?? peek.first} onClose={() => setPeek(null)} />}</AnimatePresence>
    </div>
  )
}
