import { getLabMembers } from '../_lab/data'
import { OSExperience } from '../_lab/OSExperience'

export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ emoji?: string }> }) {
  const { emoji } = await searchParams

  return <OSExperience members={await getLabMembers()} emoji={emoji === 'native' ? 'native' : 'fluent'} />
}
