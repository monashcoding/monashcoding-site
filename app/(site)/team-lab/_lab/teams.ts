// SPIKE: team -> "app" mapping shared by the store and the viewer.
import type { TeamSlug } from '@/lib/sanity/types'

/** Sanity teams, with Media split into its two halves by role. */
export type GroupId = Exclude<TeamSlug, 'media'> | 'short-form' | 'long-form'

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

export type SkinKind = 'discord' | 'calendar' | 'figma' | 'reels' | 'tube' | 'notion' | 'notes' | 'bnb' | 'linkedin' | 'map'

export interface TeamApp {
  group: GroupId
  name: string
  skin: SkinKind
  /** icon tile background */
  tile: string
  /** the App Store style subtitle */
  kind: string
  /** Fluent 3D emoji asset path, and the native emoji fallback */
  emoji: { fluent: string; native: string }
}

const FLUENT = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets'

export function fluentUrl(path: string): string {
  return `${FLUENT}/${path}`
}

export const TEAM_APPS: TeamApp[] = [
  { group: 'management', name: 'Management', skin: 'discord', kind: 'Runs the club', tile: 'linear-gradient(160deg,#7C86FF,#4752C4)', emoji: { fluent: 'Office%20building/3D/office_building_3d.png', native: '🏢' } },
  { group: 'events', name: 'Events', skin: 'calendar', kind: 'Workshops and comps', tile: 'linear-gradient(160deg,#FF8A8E,#D93A40)', emoji: { fluent: 'Spiral%20calendar/3D/spiral_calendar_3d.png', native: '🗓️' } },
  { group: 'design', name: 'Design', skin: 'figma', kind: 'Graphics and brand', tile: 'linear-gradient(160deg,#C59BFF,#7B3FE4)', emoji: { fluent: 'Artist%20palette/3D/artist_palette_3d.png', native: '🎨' } },
  { group: 'short-form', name: 'Short Form', skin: 'reels', kind: 'Reels and TikToks', tile: 'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF)', emoji: { fluent: 'Mobile%20phone/3D/mobile_phone_3d.png', native: '📱' } },
  { group: 'long-form', name: 'Long Form', skin: 'tube', kind: 'Videos and vlogs', tile: 'linear-gradient(160deg,#FF5A6E,#C4001F)', emoji: { fluent: 'Clapper%20board/3D/clapper_board_3d.png', native: '🎬' } },
  { group: 'projects', name: 'Projects', skin: 'notion', kind: 'Software we build', tile: 'linear-gradient(160deg,#FAFAF8,#D6D6D0)', emoji: { fluent: 'Laptop/3D/laptop_3d.png', native: '💻' } },
  { group: 'marketing', name: 'Marketing', skin: 'notes', kind: 'Posts and promo', tile: 'linear-gradient(160deg,#FFB65C,#F0521E)', emoji: { fluent: 'Memo/3D/memo_3d.png', native: '📝' } },
  { group: 'human-resources', name: 'People & Culture', skin: 'bnb', kind: 'Socials and retreats', tile: 'linear-gradient(160deg,#FF8FA3,#E31C5F)', emoji: { fluent: 'House%20with%20garden/3D/house_with_garden_3d.png', native: '🏡' } },
  { group: 'sponsorship', name: 'Sponsorship', skin: 'linkedin', kind: 'Industry partners', tile: 'linear-gradient(160deg,#4DA3F0,#0A58A8)', emoji: { fluent: 'Briefcase/3D/briefcase_3d.png', native: '💼' } },
  { group: 'outreach', name: 'Outreach', skin: 'map', kind: 'Clubs and schools', tile: 'linear-gradient(160deg,#B49BFF,#6A3DF0)', emoji: { fluent: 'Circus%20tent/3D/circus_tent_3d.png', native: '🎪' } },
]

export function appFor(group: GroupId): TeamApp {
  return TEAM_APPS.find((a) => a.group === group) ?? TEAM_APPS[0]!
}

export function membersOf(members: LabMember[], group: GroupId): LabMember[] {
  return members.filter((m) => m.group === group)
}

/** Small stable number from a string, for fake-but-consistent details. */
export function seed(id: string, mod: number): number {
  let h = 0

  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0

  return Math.abs(h) % mod
}
