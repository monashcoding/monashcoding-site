// SPIKE: team -> "app" mapping shared by the store and the viewer.
import type { TeamSlug } from '@/lib/sanity/types'
import type { Brand } from './brands'

/** Sanity teams, with Media split into its two halves by role. */
export type GroupId = Exclude<TeamSlug, 'media'> | 'short-form' | 'long-form'

/** Everything the viewer can show: a team, or everyone at once. */
export type AppId = GroupId | 'everyone'

export interface LabMember {
  id: string
  name: string
  first: string
  role: string
  group: GroupId
  photo: string | null
  linkedIn: string | null
  director: boolean
}

export type SkinKind = 'discord' | 'calendar' | 'figma' | 'reels' | 'tube' | 'notion' | 'mail' | 'bnb' | 'linkedin' | 'map' | 'contacts'

export interface TeamApp {
  group: AppId
  name: string
  skin: SkinKind
  /** the App Store style subtitle */
  kind: string
  /** a shorter name where space is tight, like the dock */
  short?: string
  /** the real app this team's app is based on, for its icon */
  brand: Brand
}

const FLUENT = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets'

export function fluentUrl(path: string): string {
  return `${FLUENT}/${path}`
}

export const TEAM_APPS: TeamApp[] = [
  { group: 'management', name: 'Management', skin: 'discord', kind: 'Runs the club', brand: 'discord' },
  { group: 'events', name: 'Events', skin: 'calendar', kind: 'Workshops and comps', brand: 'gcal' },
  { group: 'design', name: 'Design', skin: 'figma', kind: 'Graphics and brand', brand: 'figma' },
  { group: 'short-form', name: 'Short Form', skin: 'reels', kind: 'Reels and TikToks', brand: 'instagram' },
  { group: 'long-form', name: 'Long Form', skin: 'tube', kind: 'Videos and vlogs', brand: 'youtube' },
  { group: 'projects', name: 'Projects', skin: 'notion', kind: 'Software we build', brand: 'notion' },
  { group: 'marketing', name: 'Marketing', skin: 'mail', kind: 'Posts and promo', brand: 'gmail' },
  { group: 'human-resources', name: 'People & Culture', short: 'P&C', skin: 'bnb', kind: 'Socials and retreats', brand: 'airbnb' },
  { group: 'sponsorship', name: 'Sponsorship', skin: 'linkedin', kind: 'Industry partners', brand: 'linkedin' },
  { group: 'outreach', name: 'Outreach', skin: 'map', kind: 'Clubs and schools', brand: 'life360' },
]

/** The whole committee in one place, like the Contacts app. */
export const EVERYONE_APP: TeamApp = { group: 'everyone', name: 'Everyone', skin: 'contacts', kind: 'The whole committee', brand: 'contacts' }

/** What the viewer's dock holds and the arrow keys step through: everyone first, then each team. */
export const VIEWER_APPS: TeamApp[] = [EVERYONE_APP, ...TEAM_APPS]

export function appFor(id: AppId): TeamApp {
  return VIEWER_APPS.find((a) => a.group === id) ?? TEAM_APPS[0]!
}

export function membersOf(members: LabMember[], id: AppId): LabMember[] {
  return id === 'everyone' ? members : members.filter((m) => m.group === id)
}

/** Small stable number from a string, for fake-but-consistent details. */
export function seed(id: string, mod: number): number {
  let h = 0

  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0

  return Math.abs(h) % mod
}
