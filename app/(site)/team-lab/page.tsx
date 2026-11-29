import Link from 'next/link'

// SPIKE: index of the Meet the Team experiments. Not linked from the site.
const OPTIONS = [
  { href: '/team-lab/os', name: 'Desktop + phone', note: 'A desktop with a dock on laptops, a home screen on phones.' },
  { href: '/team-lab/store', name: 'App Store', note: 'Get a team, then open it. Includes people search.' },
]

export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 pt-32 text-white">
      <h1 className="text-4xl font-extrabold tracking-[-0.03em]">Meet the team experiments</h1>
      {OPTIONS.map((o) => (
        <Link key={o.href} href={o.href} className="rounded-xl border border-white/15 p-5 transition-colors hover:border-accent/70">
          <p className="text-xl font-bold">{o.name}</p>
          <p className="text-white/60">{o.note}</p>
        </Link>
      ))}
      <p className="text-sm text-white/45">Add ?emoji=native to either page to use your device&apos;s own emoji.</p>
    </main>
  )
}
