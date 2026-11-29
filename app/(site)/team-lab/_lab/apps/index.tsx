'use client'

// SPIKE: picks the app for a team.
import { useState } from 'react'
import type { LabMember, TeamApp } from '../teams'
import { BnbSkin } from './bnb'
import { CalendarSkin } from './calendar'
import { DiscordSkin } from './discord'
import { FigmaSkin } from './figma'
import { NotesSkin, ReelsSkin } from './instagram'
import { LinkedInSkin } from './linkedin'
import { MapSkin } from './map'
import { NewsletterSkin } from './newsletter'
import { NotionSkin } from './notion'
import { TubeSkin } from './tube'

type MarketingLook = 'notes' | 'newsletter'

/** Lab-only switch so both Marketing ideas can be compared. Not part of the real page. */
function MarketingToggle({ look, onChange }: { look: MarketingLook; onChange: (l: MarketingLook) => void }) {
  return (
    <div className="absolute bottom-20 left-1/2 z-40 flex -translate-x-1/2 gap-1 @3xl:bottom-auto @3xl:left-auto @3xl:right-4 @3xl:top-[72px] @3xl:translate-x-0 rounded-full border border-white/15 bg-[#252525]/95 p-1 text-xs font-semibold text-white shadow-lg backdrop-blur">
      <span className="px-2 py-1.5 text-white/50">Lab</span>
      {(['notes', 'newsletter'] as const).map((l) => (
        <button key={l} onClick={() => onChange(l)} className={`rounded-full px-3 py-1.5 ${look === l ? 'bg-[#FFE330] text-[#252525]' : 'text-white/75 hover:text-white'}`}>
          {l === 'notes' ? 'Instagram notes' : 'Newsletter'}
        </button>
      ))}
    </div>
  )
}

function Marketing({ members, preview }: { members: LabMember[]; preview: boolean }) {
  const [look, setLook] = useState<MarketingLook>('notes')
  const toggle = preview ? undefined : <MarketingToggle look={look} onChange={setLook} />

  return look === 'notes' ? <NotesSkin members={members} lab={toggle} /> : <NewsletterSkin members={members} lab={toggle} />
}

/** `preview` drops lab-only controls, for the store's screenshots. */
export function TeamAppView({ app, members, preview = false }: { app: TeamApp; members: LabMember[]; preview?: boolean }) {
  switch (app.skin) {
    case 'discord':
      return <DiscordSkin members={members} />
    case 'calendar':
      return <CalendarSkin members={members} />
    case 'figma':
      return <FigmaSkin members={members} />
    case 'reels':
      return <ReelsSkin members={members} />
    case 'tube':
      return <TubeSkin members={members} />
    case 'notion':
      return <NotionSkin members={members} />
    case 'notes':
      return <Marketing members={members} preview={preview} />
    case 'bnb':
      return <BnbSkin members={members} />
    case 'linkedin':
      return <LinkedInSkin members={members} />
    case 'map':
      return <MapSkin members={members} />
  }
}
