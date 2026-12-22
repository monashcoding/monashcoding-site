'use client'

import type { ReactNode } from 'react'

export interface RibbonPoint {
  x: number
  y: number
}

// Global store for ribbon data
let ribbonPoints: RibbonPoint[] = []
let ribbonThickness = 40
const listeners = new Set<() => void>()

/** Calls back on every ribbon frame. With no ribbon on the page it never fires, so it costs nothing. */
export function onRibbonMove(listener: () => void): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function setRibbonPoints(points: RibbonPoint[], thickness: number) {
  ribbonPoints = points
  ribbonThickness = thickness
  listeners.forEach((listener) => listener())
}

export function getRibbonPoints(): RibbonPoint[] {
  return ribbonPoints
}

export function getRibbonThickness(): number {
  return ribbonThickness
}

// Keep canvas ref for backwards compatibility
let ribbonCanvas: HTMLCanvasElement | null = null

export function setRibbonCanvas(canvas: HTMLCanvasElement | null) {
  ribbonCanvas = canvas
}

export function getRibbonCanvas(): HTMLCanvasElement | null {
  return ribbonCanvas
}

// Provider is just a pass-through
export function RibbonProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}
