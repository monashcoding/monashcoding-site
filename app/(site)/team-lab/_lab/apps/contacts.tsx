'use client'

// SPIKE: the whole committee as macOS Contacts: teams as lists in the sidebar, everyone in the
// middle, and the picked person as an iOS contact poster. Phones get the list, then the poster.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AppWindow, ChevronLeft, Linkedin, Search, Users, X } from 'lucide-react'
import { TEAM_APPS, appFor, membersOf, type AppId, type LabMember, type TeamApp } from '../teams'
import { AppIcon, Avatar, EASE, LeadBubble, MacMark, Photo } from '../ui'

const BLUE = '#0A84FF'

function matches(m: LabMember, query: string): boolean {
  const q = query.trim().toLowerCase()

  return !q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
}

interface Section {
  app: TeamApp
  people: LabMember[]
}

function sectionsFor(members: LabMember[], list: AppId, query: string): Section[] {
  return TEAM_APPS.flatMap((app) => {
    if (list !== 'everyone' && app.group !== list) return []

    const people = membersOf(members, app.group).filter((m) => matches(m, query))

    return people.length ? [{ app, people }] : []
  })
}

function SearchField({ query, onChange }: { query: string; onChange: (q: string) => void }) {
  return (
    <label className="flex h-9 items-center gap-2 rounded-[10px] bg-white/[0.09] px-2.5 text-white/45 focus-within:text-white/70">
      <Search className="size-4 shrink-0" />
      <input
        type="search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        aria-label="Search names and roles"
        className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/40 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button onClick={() => onChange('')} aria-label="Clear search" className="grid size-[18px] place-items-center rounded-full bg-white/30 text-[#1C1C1E]">
          <X className="size-3" strokeWidth={3} />
        </button>
      )}
    </label>
  )
}

/** The "My Card" row at the top of Contacts, here the club itself. */
function ClubCard({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
      <MacMark size={46} />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold text-white">Monash Association of Coding</p>
        <p className="text-[12px] text-white/45">My Card · {count} people</p>
      </div>
    </div>
  )
}

function PeopleList({ sections, selected, query, onSelect }: { sections: Section[]; selected: string | null; query: string; onSelect: (m: LabMember) => void }) {
  if (!sections.length) return <p className="px-4 py-16 text-center text-[15px] text-white/45">No results for “{query.trim()}”.</p>

  return (
    <>
      {sections.map(({ app, people }) => (
        <section key={app.group} aria-label={app.name}>
          <h3 className="sticky top-0 z-10 flex items-center gap-2 border-b border-white/[0.06] bg-[#1E1E1E]/90 px-4 py-1.5 text-[12px] font-semibold text-white/55 backdrop-blur-md">
            <AppIcon app={app} size={16} />
            {app.name}
          </h3>
          <ul className="px-2 py-1">
            {people.map((m) => {
              const on = m.id === selected

              return (
                <li key={m.id}>
                  <button
                    onClick={() => onSelect(m)}
                    aria-current={on}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors ${on ? '@4xl:bg-[#0A84FF]' : 'hover:bg-white/[0.05] active:bg-white/[0.08]'}`}
                  >
                    <Avatar m={m} size={38} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium text-white">{m.name}</span>
                      <span className={`block truncate text-[12px] ${m.director ? 'text-[#FFE330]/85' : 'text-white/45'} ${on ? '@4xl:text-white/80' : ''}`}>{m.role}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}

function Action({ icon, label, href, onClick }: { icon: React.ReactNode; label: string; href?: string | null; onClick?: () => void }) {
  const cls = 'flex flex-1 flex-col items-center gap-1 rounded-2xl bg-white/[0.07] py-2.5 text-[12px] font-medium transition-colors hover:bg-white/[0.12] active:scale-[0.97]'

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={{ color: BLUE }}>
        {icon}
        {label}
      </a>
    )
  }

  return (
    <button onClick={onClick} disabled={!onClick} className={`${cls} disabled:opacity-35`} style={{ color: BLUE }}>
      {icon}
      {label}
    </button>
  )
}

/** The iOS contact poster: their photo edge to edge, name set huge over it, then the card. */
function Poster({ m, members, onSelect, onList, onPick }: { m: LabMember; members: LabMember[]; onSelect: (m: LabMember) => void; onList: (id: AppId) => void; onPick?: (id: AppId) => void }) {
  const app = appFor(m.group)
  const [first, ...rest] = m.name.split(' ')
  const mates = membersOf(members, m.group).filter((p) => p.id !== m.id)
  // the longest word sets the size so a long surname still fits across the poster
  const longest = Math.max(...m.name.split(' ').map((w) => w.length))
  const nameSize = `min(64px, ${(88 / (0.6 * longest)).toFixed(1)}cqi)`

  return (
    <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="mx-auto w-full max-w-[560px]">
      <div className="@container relative aspect-[4/5] max-h-[520px] w-full @4xl:max-h-[430px] overflow-hidden rounded-[30px] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
        <motion.div initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 0.9, ease: EASE }} className="absolute inset-0">
          <Photo m={m} className="size-full text-[120px]" />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,transparent_28%,transparent_45%,rgba(0,0,0,0.85)_100%)]" />

        <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/35 py-1 pl-1 pr-3 text-[12px] font-semibold text-white backdrop-blur-md">
          <AppIcon app={app} size={20} />
          {app.name}
        </span>
        {m.director && <LeadBubble className="right-4 top-4" />}

        <div className="absolute inset-x-0 bottom-0 p-5 @2xl:p-6">
          <motion.h2 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08, ease: EASE }} className="font-extrabold leading-[0.92] tracking-[-0.04em] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]"
            style={{ fontSize: nameSize }}>
            {first}
            {rest.length > 0 && <span className="block font-semibold text-white/80">{rest.join(' ')}</span>}
          </motion.h2>
          <p className={`mt-2 text-[15px] font-medium ${m.director ? 'text-[#FFE330]' : 'text-white/75'}`}>{m.role}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Action icon={<Linkedin className="size-5" />} label="LinkedIn" href={m.linkedIn} />
        <Action icon={<AppWindow className="size-5" />} label="Team app" onClick={onPick ? () => onPick(m.group) : undefined} />
        <Action icon={<Users className="size-5" />} label="Teammates" onClick={() => onList(m.group)} />
      </div>

      <dl className="mt-4 divide-y divide-white/[0.07] rounded-2xl bg-white/[0.05] px-4 text-[14px]">
        <div className="py-2.5">
          <dt className="text-[12px] text-white/45">role</dt>
          <dd className="text-white">{m.role}</dd>
        </div>
        <div className="py-2.5">
          <dt className="text-[12px] text-white/45">team</dt>
          <dd className="text-white">
            {app.name} <span className="text-white/45">· {app.kind}</span>
          </dd>
        </div>
        {m.linkedIn && (
          <div className="py-2.5">
            <dt className="text-[12px] text-white/45">linkedin</dt>
            <dd className="truncate">
              <a href={m.linkedIn} target="_blank" rel="noopener noreferrer" style={{ color: BLUE }}>
                {m.linkedIn.replace(/^https?:\/\/(www\.)?/, '')}
              </a>
            </dd>
          </div>
        )}
      </dl>

      {mates.length > 0 && (
        <div className="mt-5">
          <p className="px-1 text-[12px] font-semibold uppercase tracking-wide text-white/40">Also in {app.name}</p>
          <div className="-mx-1 mt-2 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {mates.map((p) => (
              <button key={p.id} onClick={() => onSelect(p)} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center">
                <Avatar m={p} size={56} className="ring-2 ring-white/10 transition-transform hover:scale-105" />
                <span className="w-full truncate text-[11px] text-white/70">{p.first}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}

export function ContactsSkin({ members, onPick }: { members: LabMember[]; onPick?: (id: AppId) => void }) {
  const [query, setQuery] = useState('')
  const [list, setList] = useState<AppId>('everyone')
  // phones show the poster only once someone is tapped; wide windows always show one
  const [picked, setPicked] = useState<string | null>(null)

  const sections = sectionsFor(members, list, query)
  const visible = sections.flatMap((s) => s.people)
  const person = members.find((m) => m.id === picked) ?? null
  const shown = person ?? visible[0] ?? members[0] ?? null

  const lists: { id: AppId; label: string; count: number; app?: TeamApp }[] = [
    { id: 'everyone', label: 'All Contacts', count: members.length },
    ...TEAM_APPS.map((a) => ({ id: a.group, label: a.name, count: membersOf(members, a.group).length, app: a })),
  ]

  const showList = (id: AppId) => {
    setList(id)
    setQuery('')
  }

  return (
    <div className="@container relative flex h-full bg-[#1E1E1E] text-white">
      {/* sidebar: the lists */}
      <aside className="hidden w-[210px] shrink-0 flex-col border-r border-black/50 bg-[#262628] @4xl:flex">
        <div className="overflow-y-auto px-2.5 py-4">
          <p className="px-2 text-[11px] font-semibold text-white/35">MAC</p>
          <ul className="mt-1.5 space-y-px">
            {lists.map((l) => {
              const on = l.id === list

              return (
                <li key={l.id}>
                  <button onClick={() => showList(l.id)} aria-current={on} className={`flex w-full items-center gap-2 rounded-md px-2 py-[5px] text-left text-[13px] ${on ? 'bg-white/[0.12] text-white' : 'text-white/75 hover:bg-white/[0.05]'}`}>
                    {l.app ? <AppIcon app={l.app} size={18} /> : <Users className="size-[18px] text-[#0A84FF]" />}
                    <span className="min-w-0 flex-1 truncate">{l.label}</span>
                    <span className="text-[11px] tabular-nums text-white/35">{l.count}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </aside>

      {/* the people */}
      <div className="flex min-w-0 flex-1 flex-col @4xl:w-[300px] @4xl:flex-none @4xl:border-r @4xl:border-black/50">
        <header className="shrink-0 px-4 pb-3 pt-4">
          <h2 className="text-[30px] font-bold tracking-[-0.02em] @4xl:hidden">Contacts</h2>
          <div className="mt-2 @4xl:mt-0">
            <SearchField query={query} onChange={setQuery} />
          </div>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] @4xl:hidden">
            {lists.map((l) => (
              <button
                key={l.id}
                onClick={() => showList(l.id)}
                aria-pressed={l.id === list}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full pl-1.5 pr-3 text-[13px] font-medium transition-colors ${l.id === list ? 'bg-white text-[#1C1C1E]' : 'bg-white/[0.09] text-white/75'}`}
              >
                {l.app ? <AppIcon app={l.app} size={20} /> : <Users className="ml-1 size-4" />}
                {l.id === 'everyone' ? 'All' : l.label}
              </button>
            ))}
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-white/10">
          {!query && list === 'everyone' && <ClubCard count={members.length} />}
          <PeopleList sections={sections} selected={shown?.id ?? null} query={query} onSelect={(m) => setPicked(m.id)} />
        </div>
      </div>

      {/* wide windows: the poster beside the list */}
      <div className="hidden min-w-0 flex-1 overflow-y-auto px-8 py-8 @4xl:block">
        <AnimatePresence mode="wait">{shown && <Poster key={shown.id} m={shown} members={members} onSelect={(m) => setPicked(m.id)} onList={showList} onPick={onPick} />}</AnimatePresence>
      </div>

      {/* phones: the poster slides over the list */}
      <AnimatePresence>
        {person && (
          <motion.div
            className="absolute inset-0 z-20 flex flex-col bg-[#1E1E1E] @4xl:hidden"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 34, stiffness: 320 }}
          >
            <div className="flex h-11 shrink-0 items-center px-2">
              <button onClick={() => setPicked(null)} className="flex items-center text-[17px]" style={{ color: BLUE }}>
                <ChevronLeft className="size-6" /> Contacts
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10">
              <Poster key={person.id} m={person} members={members} onSelect={(m) => setPicked(m.id)} onList={(id) => {
                showList(id)
                setPicked(null)
              }} onPick={onPick} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
