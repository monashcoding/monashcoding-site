'use client'

// SPIKE: small pieces shared by the store and every team app.
import { createContext, useContext, useEffect, useState } from 'react'
import { BRANDS } from './brands'
import { fluentUrl, type LabMember, type TeamApp } from './teams'

export const EASE = [0.22, 1, 0.36, 1] as const

export type EmojiStyle = 'fluent' | 'native'

export const EmojiContext = createContext<EmojiStyle>('fluent')

export function Emoji({ path, native, size }: { path: string; native: string; size: number }) {
  const style = useContext(EmojiContext)

  if (style === 'native') {
    return (
      <span aria-hidden style={{ fontSize: size * 0.82, lineHeight: 1 }}>
        {native}
      </span>
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={fluentUrl(path)} alt="" width={size} height={size} draggable={false} style={{ width: size, height: size }} />
}

/** A team's app icon: the real icon of the app it's based on. */
export function AppIcon({ app, size = 60 }: { app: TeamApp; size?: number }) {
  const brand = BRANDS[app.brand]
  const glyph = size * brand.scale

  return (
    <span
      role="img"
      aria-label={`${app.name} (${brand.label})`}
      className="relative grid shrink-0 place-items-center overflow-hidden shadow-[0_0_0_0.5px_rgba(255,255,255,0.14)]"
      style={{ width: size, height: size, borderRadius: size * 0.225, background: brand.tile }}
    >
      <svg viewBox={brand.viewBox} width={glyph} height={glyph} aria-hidden>
        {brand.glyph}
      </svg>
    </span>
  )
}

export function MacMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo/logo.jpg" alt="MAC" width={size} height={size} className={`shrink-0 rounded-full object-cover ${className}`} style={{ width: size, height: size }} draggable={false} />
}

export function Avatar({ m, size = 44, className = '' }: { m: LabMember; size?: number; className?: string }) {
  const style = { width: size, height: size }

  if (!m.photo) {
    return (
      <span className={`grid shrink-0 place-items-center rounded-full bg-[#FFE330] font-bold text-[#252525] ${className}`} style={{ ...style, fontSize: size * 0.4 }}>
        {m.first.charAt(0)}
      </span>
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.photo} alt={m.name} loading="lazy" className={`shrink-0 rounded-full object-cover ${className}`} style={style} draggable={false} />
}

export function Photo({ m, className = '' }: { m: LabMember; className?: string }) {
  if (!m.photo) {
    return <span className={`grid place-items-center bg-[#FFE330] text-4xl font-bold text-[#252525] ${className}`}>{m.first.charAt(0)}</span>
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.photo} alt={m.name} className={`object-cover ${className}`} draggable={false} />
}

/** The little "Director!" speech bubble from the Instagram slides. */
export function LeadBubble({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.18)] ${
        dark ? 'bg-[#3A3B3F] text-white' : 'border border-black/5 bg-white text-[#222]'
      } ${className}`}
    >
      Director!
    </span>
  )
}

/** Short display name: first name, plus a last initial when two people share it. */
export function shortNames(people: LabMember[]): Map<string, string> {
  const counts = new Map<string, number>()

  for (const m of people) counts.set(m.first, (counts.get(m.first) ?? 0) + 1)

  return new Map(people.map((m) => [m.id, (counts.get(m.first) ?? 0) > 1 ? `${m.first} ${m.name.split(' ')[1]?.charAt(0) ?? ''}`.trim() : m.first]))
}

export function roleLabel(m: LabMember): string {
  return m.director ? 'Director' : 'Officer'
}

/** Today's date, set after mount so server and client markup match. */
export function useToday(): Date | null {
  const [d, setD] = useState<Date | null>(null)

  useEffect(() => setD(new Date()), [])

  return d
}

export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onEscape()
      }
    }

    window.addEventListener('keydown', onKey, true)

    return () => window.removeEventListener('keydown', onKey, true)
  }, [active, onEscape])
}

export type MascotPose = 'max-arms-up' | 'min-arms-up' | 'min-max' | 'min-mac-linked' | 'max-join-mac'

/** Max and Min, MAC's mascots (public/mascot). */
export function Mascot({ pose, size, className = '' }: { pose: MascotPose; size: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/mascot/${pose}.svg`} alt="" width={size} height={size} className={`shrink-0 object-contain ${className}`} style={{ width: size, height: size }} draggable={false} />
}
