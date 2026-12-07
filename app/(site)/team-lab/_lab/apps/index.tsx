'use client'

// SPIKE: picks the app for a team.
import type { AppId, LabMember, TeamApp } from '../teams'
import { BnbSkin } from './bnb'
import { CalendarSkin } from './calendar'
import { ContactsSkin } from './contacts'
import { DiscordSkin } from './discord'
import { FigmaSkin } from './figma'
import { ReelsSkin } from './instagram'
import { LinkedInSkin } from './linkedin'
import { MapSkin } from './map'
import { NewsletterSkin } from './newsletter'
import { NotionSkin } from './notion'
import { TubeSkin } from './tube'

/** `onPick` lets an app send the viewer to another team, as Everyone does. */
export function TeamAppView({ app, members, onPick }: { app: TeamApp; members: LabMember[]; onPick?: (id: AppId) => void }) {
  switch (app.skin) {
    case 'contacts':
      return <ContactsSkin members={members} onPick={onPick} />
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
    case 'mail':
      return <NewsletterSkin members={members} />
    case 'bnb':
      return <BnbSkin members={members} />
    case 'linkedin':
      return <LinkedInSkin members={members} />
    case 'map':
      return <MapSkin members={members} />
  }
}
