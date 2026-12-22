'use client'

import { useEffect, useRef } from 'react'

/** Sparks drift slowly, so about 30 frames a second is plenty. */
const FRAME_MS = 30

/** Yellow fizzle/sparkle canvas on the left or right edge. It only draws while it's on screen. */
export function FizzleEdge({ side }: { side: 'left' | 'right' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    const ctx = canvas.getContext('2d')

    if (!ctx) return

    let animId = 0
    const particles: { x: number; y: number; r: number; speed: number; opacity: number; phase: number }[] = []

    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
    }

    const init = () => {
      resize()
      particles.length = 0
      const count = Math.floor(canvas.height / 8)

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.8 + 0.4,
          speed: Math.random() * 0.3 + 0.1,
          opacity: Math.random() * 0.6 + 0.1,
          phase: Math.random() * Math.PI * 2,
        })
      }
    }

    let last = 0

    const draw = (t: number) => {
      animId = requestAnimationFrame(draw)

      const elapsed = t - last

      if (elapsed < FRAME_MS) return
      last = t

      // drift is per 60Hz frame, so it's the same speed on any screen
      const steps = Math.min(elapsed, 100) / 16.7
      const top = -canvas.getBoundingClientRect().top
      const bottom = top + window.innerHeight

      ctx.clearRect(0, top - 4, canvas.width, window.innerHeight + 8)
      ctx.fillStyle = 'rgb(255, 227, 48)'

      for (const p of particles) {
        p.y -= p.speed * steps

        if (p.y < -2) {
          p.y = canvas.height + 2
          p.x = Math.random() * canvas.width
        }

        // the section is taller than the screen, so most sparks are out of sight
        if (p.y < top || p.y > bottom) continue

        const flicker = Math.sin(t * 0.001 * p.speed * 3 + p.phase) * 0.5 + 0.5

        // Fade out toward the inner edge
        const edgeFade = side === 'left'
          ? 1 - (p.x / canvas.width) * 0.8
          : (p.x / canvas.width) * 0.8 + 0.2

        ctx.globalAlpha = p.opacity * flicker * edgeFade
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    init()

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(animId)

      if (entry?.isIntersecting) animId = requestAnimationFrame(draw)
    })

    visibility.observe(canvas)

    window.addEventListener('resize', resize)

    return () => {
      visibility.disconnect()
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [side])

  return (
    <div
      className={`absolute top-0 bottom-0 w-24 md:w-40 pointer-events-none z-[1] ${
        side === 'left' ? 'left-0' : 'right-0'
      }`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  )
}
