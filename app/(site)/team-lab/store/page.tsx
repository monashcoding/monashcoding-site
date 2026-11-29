import { getLabHero, getLabMembers } from '../_lab/data'
import { StoreExperience } from '../_lab/StoreExperience'

export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ emoji?: string }> }) {
  const { emoji } = await searchParams
  const [members, hero] = await Promise.all([getLabMembers(), getLabHero()])

  return <StoreExperience members={members} hero={hero} emoji={emoji === 'native' ? 'native' : 'fluent'} />
}
