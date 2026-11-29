import { Inter } from 'next/font/google'
import { getLabHero, getLabMembers } from '../_lab/data'
import { StoreExperience } from '../_lab/StoreExperience'

export const dynamic = 'force-dynamic'

// SPIKE: Inter stands in for Apple's SF Pro so the store reads like the App Store.
const inter = Inter({ subsets: ['latin'], variable: '--font-lab' })

export default async function Page({ searchParams }: { searchParams: Promise<{ emoji?: string }> }) {
  const { emoji } = await searchParams
  const [members, hero] = await Promise.all([getLabMembers(), getLabHero()])

  return (
    <div className={inter.variable}>
      <StoreExperience members={members} hero={hero} emoji={emoji === 'native' ? 'native' : 'fluent'} />
    </div>
  )
}
