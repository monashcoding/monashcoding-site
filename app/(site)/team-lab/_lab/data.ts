// SPIKE: throwaway data loader for the Meet the Team experiments.
import { client, sanityFetchOptions } from '@/sanity/lib/client'
import { activeCommitteeMembersQuery, committeePageQuery } from '@/sanity/lib/queries'
import { urlFor } from '@/sanity/lib/image'
import { sortMembers } from '@/lib/committee-utils'
import type { CommitteeMember } from '@/lib/sanity/types'
import type { LabMember } from './teams'

export async function getLabMembers(): Promise<LabMember[]> {
  const raw: CommitteeMember[] = await client.fetch(
    activeCommitteeMembersQuery,
    {},
    sanityFetchOptions(['committeeMember']),
  )

  return sortMembers(raw ?? []).map((m) => ({
    id: m._id,
    name: m.name,
    first: m.name.split(' ')[0] ?? m.name,
    role: m.role,
    team: m.team,
    photo: m.photo?.asset ? urlFor(m.photo).width(480).height(480).fit('crop').format('jpg').url() : null,
    linkedIn: m.linkedIn ?? null,
    director: /director|president|secretary|treasurer/i.test(m.role),
  }))
}

/** The group photo set on the Committee Page in Sanity. */
export async function getLabHero(): Promise<string | null> {
  const page: { heroImage?: { asset?: { url: string } } } | null = await client.fetch(committeePageQuery, {}, sanityFetchOptions(['committeePage']))
  const image = page?.heroImage

  // SAFETY: asset presence is checked just above, which is all urlFor needs.
  return image?.asset ? urlFor(image as Parameters<typeof urlFor>[0]).width(2400).format('jpg').url() : null
}
