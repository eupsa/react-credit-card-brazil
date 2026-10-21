"use client"
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type TransitionEvent } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia?.(REDUCED)
  mq?.addEventListener('change', onChange)
  return () => mq?.removeEventListener('change', onChange)
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia?.(REDUCED).matches ?? false, () => false)
}

/** iOS needs a user gesture to grant motion sensors. Call from a click handler before enabling `gyro`. */
export async function requestGyroPermission(): Promise<boolean> {
  const Orientation = (globalThis as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent
  if (!Orientation?.requestPermission) return true
  return (await Orientation.requestPermission()) === 'granted'
}

interface Options {
  flipped: boolean
  maxTilt: number
  gyro: boolean
}

/**
 * Drives the 3D state. The card only gets a 3D transform while it tilts or flips; at rest it goes back to
 * `transform: none` so Chrome rasterizes text crisp. Entering 3D takes one "instant" frame so the jump
 * from `none` to the current rotation is not animated, then the pending flip is applied.
 */
export function useCard3D({ flipped, maxTilt, gyro }: Options) {
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inside = useRef(false)
  const [tilting, setTilting] = useState(false)
  const [flipping, setFlipping] = useState(false)
  const [instant, setInstant] = useState(false)
  const [shownFlip, setShownFlip] = useState(flipped)
  const [prev, setPrev] = useState({ flipped, active: false })
  const active = tilting || flipping
  const canTilt = maxTilt > 0 && !reduced

  // React to prop/state changes during render (no effect round-trip).
  if (prev.flipped !== flipped || prev.active !== active) {
    setPrev({ flipped, active })
    if (prev.flipped !== flipped && !reduced) {
      setFlipping(true)
      if (active && !instant) setShownFlip(flipped) // already in 3D: animate right away
    }
    if (active && !prev.active) setInstant(true)
  }

  // After the instant frame: allow transitions and apply the pending flip.
  useEffect(() => {
    if (!instant) return
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setInstant(false)
        setShownFlip(flipped)
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [instant, flipped])

  useEffect(() => {
    if (!flipping) return
    const fallback = setTimeout(() => setFlipping(false), 1200) // in case transitionend never fires
    return () => clearTimeout(fallback)
  }, [flipping, shownFlip])

  const setAngles = (rx: number, ry: number, mx: number, my: number) => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rcc-rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--rcc-ry', `${ry.toFixed(2)}deg`)
    el.style.setProperty('--rcc-mx', `${(mx * 100).toFixed(1)}%`)
    el.style.setProperty('--rcc-my', `${(my * 100).toFixed(1)}%`)
  }

  useEffect(() => {
    if (!gyro || !canTilt) return
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      const x = Math.max(-1, Math.min(1, e.gamma / 30))
      const y = Math.max(-1, Math.min(1, (e.beta - 45) / 30))
      setTilting(true)
      const el = ref.current
      el?.style.setProperty('--rcc-rx', `${(-y * maxTilt).toFixed(2)}deg`)
      el?.style.setProperty('--rcc-ry', `${(x * maxTilt).toFixed(2)}deg`)
    }
    window.addEventListener('deviceorientation', onOrientation)
    return () => window.removeEventListener('deviceorientation', onOrientation)
  }, [gyro, canTilt, maxTilt])

  const handlers = {
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      if (!canTilt || e.pointerType === 'touch') return
      inside.current = true
      const r = e.currentTarget.getBoundingClientRect()
      const mx = (e.clientX - r.left) / r.width
      const my = (e.clientY - r.top) / r.height
      setTilting(true)
      setAngles((0.5 - my) * 2 * maxTilt, (mx - 0.5) * 2 * maxTilt, mx, my)
    },
    onPointerLeave: () => {
      inside.current = false
      setAngles(0, 0, 0.5, 0.5)
    },
    onTransitionEnd: (e: TransitionEvent<HTMLDivElement>) => {
      if (e.propertyName !== 'transform' || !(e.target as HTMLElement).hasAttribute('data-rcc-card')) return
      setFlipping(false)
      if (!inside.current && !gyro) setTilting(false)
    },
  }

  return {
    ref,
    handlers,
    flipped: reduced ? flipped : shownFlip,
    is3D: active,
    instant,
    tilting,
    flipping,
  }
}
