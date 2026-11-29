// SPIKE: throwaway data loader for the Meet the Team experiments.
import { client, sanityFetchOptions } from '@/sanity/lib/client'
import { activeCommitteeMembersQuery, committeePageQuery } from '@/sanity/lib/queries'
import { urlFor } from '@/sanity/lib/image'
import { sortMembers } from '@/lib/committee-utils'
import type { CommitteeMember } from '@/lib/sanity/types'
import { TEAM_APPS, type GroupId, type LabMember } from './teams'

function groupOf(m: CommitteeMember): GroupId {
  if (m.team !== 'media') return m.team

  return /long/i.test(m.role) ? 'long-form' : 'short-form'
}

const isLead = (role: string) => /director|^president$/i.test(role)

export async function getLabMembers(): Promise<LabMember[]> {
  const raw: CommitteeMember[] = await client.fetch(
    activeCommitteeMembersQuery,
    {},
    sanityFetchOptions(['committeeMember']),
  )

  const people = sortMembers(raw ?? []).map((m) => ({
    id: m._id,
    name: m.name,
    first: m.name.split(' ')[0] ?? m.name,
    role: m.role,
    group: groupOf(m),
    photo: m.photo?.asset ? urlFor(m.photo).width(480).height(480).fit('crop').format('jpg').url() : null,
    linkedIn: m.linkedIn ?? null,
    director: isLead(m.role),
  }))

  const rank = (g: GroupId) => TEAM_APPS.findIndex((a) => a.group === g)

  // App order, then leads first, keeping the existing order otherwise.
  return people.sort((a, b) => rank(a.group) - rank(b.group) || Number(b.director) - Number(a.director))
}

/** The group photo set on the Committee Page in Sanity. */
export async function getLabHero(): Promise<string | null> {
  const page: { heroImage?: { asset?: { url: string } } } | null = await client.fetch(committeePageQuery, {}, sanityFetchOptions(['committeePage']))
  const image = page?.heroImage

  // SAFETY: asset presence is checked just above, which is all urlFor needs.
  return image?.asset ? urlFor(image as Parameters<typeof urlFor>[0]).width(2400).format('jpg').url() : null
}
