// SPIKE: team -> "app" mapping shared by every layout.
import type { TeamSlug } from '@/lib/sanity/types'

export interface LabMember {
  id: string
  name: string
  first: string
  role: string
  team: TeamSlug
  photo: string | null
  linkedIn: string | null
  director: boolean
}

export type SkinKind = 'discord' | 'calendar' | 'canvas' | 'tube' | 'notion' | 'gram' | 'bnb' | 'linkedin' | 'map'

export interface TeamApp {
  team: TeamSlug
  teamName: string
  appName: string
  skin: SkinKind
  /** icon tile background */
  tile: string
  /** accent used inside the app */
  accent: string
  /** light or dark app chrome */
  dark: boolean
  tagline: string
  /** Fluent 3D emoji asset folder + file, and the native emoji fallback */
  emoji: { fluent: string; native: string }
}

const FLUENT = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets'

export function fluentUrl(path: string): string {
  return `${FLUENT}/${path}`
}

export const TEAM_APPS: TeamApp[] = [
  { team: 'management', teamName: 'Management', appName: 'Management', skin: 'discord', tile: 'linear-gradient(160deg,#7983F5,#4752C4)', accent: '#5865F2', dark: true, tagline: 'The people who keep MAC running', emoji: { fluent: 'Office%20building/3D/office_building_3d.png', native: '🏢' } },
  { team: 'events', teamName: 'Events', appName: 'Events', skin: 'calendar', tile: 'linear-gradient(160deg,#FF7A7E,#D93A40)', accent: '#E5484D', dark: true, tagline: 'Every workshop, hackathon and comp', emoji: { fluent: 'Calendar/3D/calendar_3d.png', native: '📅' } },
  { team: 'design', teamName: 'Design', appName: 'Design', skin: 'canvas', tile: 'linear-gradient(160deg,#B98AFF,#7B3FE4)', accent: '#A259FF', dark: true, tagline: 'Everything MAC looks like', emoji: { fluent: 'Artist%20palette/3D/artist_palette_3d.png', native: '🎨' } },
  { team: 'media', teamName: 'Media', appName: 'Media', skin: 'tube', tile: 'linear-gradient(160deg,#FF5A6E,#D1002A)', accent: '#FF0033', dark: true, tagline: 'Short form, long form, all the footage', emoji: { fluent: 'Clapper%20board/3D/clapper_board_3d.png', native: '🎬' } },
  { team: 'projects', teamName: 'Projects', appName: 'Projects', skin: 'notion', tile: 'linear-gradient(160deg,#F4F4F2,#D9D9D4)', accent: '#191919', dark: false, tagline: 'The code behind MAC', emoji: { fluent: 'Laptop/3D/laptop_3d.png', native: '💻' } },
  { team: 'marketing', teamName: 'Marketing', appName: 'Marketing', skin: 'gram', tile: 'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF)', accent: '#D62976', dark: true, tagline: 'How you heard about us', emoji: { fluent: 'Memo/3D/memo_3d.png', native: '📝' } },
  { team: 'human-resources', teamName: 'People & Culture', appName: 'People & Culture', skin: 'bnb', tile: 'linear-gradient(160deg,#FF6B85,#E31C5F)', accent: '#FF385C', dark: false, tagline: 'Retreats, socials and the vibes', emoji: { fluent: 'House/3D/house_3d.png', native: '🏠' } },
  { team: 'sponsorship', teamName: 'Sponsorship', appName: 'Sponsorship', skin: 'linkedin', tile: 'linear-gradient(160deg,#3B8FE0,#0A58A8)', accent: '#0A66C2', dark: false, tagline: 'Our industry partners', emoji: { fluent: 'Briefcase/3D/briefcase_3d.png', native: '💼' } },
  { team: 'outreach', teamName: 'Outreach', appName: 'Outreach', skin: 'map', tile: 'linear-gradient(160deg,#A68BFF,#6A3DF0)', accent: '#7C4DFF', dark: false, tagline: 'Other clubs, schools and the community', emoji: { fluent: 'Circus%20tent/3D/circus_tent_3d.png', native: '🎪' } },
]

export function appFor(team: TeamSlug): TeamApp {
  return TEAM_APPS.find((a) => a.team === team) ?? TEAM_APPS[0]!
}

export function membersOf(members: LabMember[], team: TeamSlug): LabMember[] {
  return members.filter((m) => m.team === team)
}

/** Small stable number from a string, for fake-but-consistent stats. */
export function seed(id: string, mod: number): number {
  let h = 0

  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0

  return Math.abs(h) % mod
}
