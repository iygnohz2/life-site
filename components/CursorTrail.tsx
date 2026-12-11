'use client'

import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  decay: number
  color: string
}

type Ripple = {
  x: number
  y: number
  life: number
  decay: number
  reach: number
  color: string
}

type Palette = {
  stardust: string
  dust: string
  ring: string
  ringAlt: string
}

const MAX_PARTICLES = 90
const MAX_RIPPLES = 6
const PARTICLE_STEP = 9
const FRAME_MS = 33
const MAX_DPR = 1.5

const FALLBACK: Palette = {
  stardust: '#5c82ff',
  dust: '#9bc5e8',
  ring: '#1b4dff',
  ringAlt: '#9bc5e8',
}

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return

    const ctx2d = canvasEl.getContext('2d', { alpha: true })
    if (!ctx2d) return

    const canvas: HTMLCanvasElement = canvasEl
    const ctx: CanvasRenderingContext2D = ctx2d

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarseQuery = window.matchMedia('(pointer: coarse)')

    const particles: Particle[] = []
    const ripples: Ripple[] = []

    let palette: Palette = { ...FALLBACK }
    let width = 0
    let height = 0
    let raf = 0
    let lastFrame = 0
    let active = false
    let dirty = false

    let lastX = 0
    let lastY = 0
    let primed = false
    let travelled = 0
    let lastRippleAt = 0

    const observer = new MutationObserver(() => {
      readPalette()
    })

    function readPalette() {
      const root = document.documentElement
      const cs = window.getComputedStyle(root)
      const pick = (name: string, fallback: string) => {
        const value = cs.getPropertyValue(name).trim()
        return value || fallback
      }

      const absurd = root.getAttribute('data-dream') === 'absurd'
      const dream400 = pick('--color-dream-400', FALLBACK.stardust)
      const dream500 = pick('--color-dream-500', FALLBACK.ring)
      const mist300 = pick('--color-mist-300', FALLBACK.dust)
      const absurdInk = pick('--color-absurd', '#e8ff47')
      const blush = pick('--color-blush', '#ff5e7e')

      palette = absurd
        ? { stardust: absurdInk, dust: blush, ring: absurdInk, ringAlt: blush }
        : { stardust: dream400, dust: mist300, ring: dream500, ringAlt: dream400 }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      dirty = true
    }

    function spawnParticle(x: number, y: number, energy: number) {
      if (particles.length >= MAX_PARTICLES) return
      const angle = Math.random() * Math.PI * 2
      const push = 8 + Math.random() * 26 + Math.min(energy * 0.8, 44)
      particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * push,
        vy: Math.sin(angle) * push - 10,
        size: 0.7 + Math.random() * 1.5,
        life: 1,
        decay: 0.55 + Math.random() * 0.6,
        color: Math.random() < 0.68 ? palette.stardust : palette.dust,
      })
    }

    function spawnRipple(x: number, y: number, energy: number) {
      if (ripples.length >= MAX_RIPPLES) ripples.shift()
      ripples.push({
        x,
        y,
        life: 1,
        decay: 0.85 + Math.random() * 0.35,
        reach: 34 + Math.random() * 28 + Math.min(energy * 0.55, 62),
        color: Math.random() < 0.34 ? palette.ringAlt : palette.ring,
      })
    }

    function draw(now: number) {
      raf = 0
      if (!active || document.hidden) return

      const elapsed = now - lastFrame
      if (elapsed < FRAME_MS) {
        raf = window.requestAnimationFrame(draw)
        return
      }

      const dt = Math.min(elapsed / 1000, 0.05)
      lastFrame = now

      if (particles.length === 0 && ripples.length === 0) {
        if (dirty) {
          ctx.clearRect(0, 0, width, height)
          dirty = false
        }
        return
      }

      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 1

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ring = ripples[i]
        ring.life -= dt * ring.decay
        if (ring.life <= 0) {
          ripples.splice(i, 1)
          continue
        }
        const progress = 1 - ring.life
        const radius = 4 + progress * ring.reach
        ctx.strokeStyle = ring.color
        ctx.globalAlpha = ring.life * ring.life * 0.62
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = ring.life * 0.16
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, radius * 0.7, 0, Math.PI * 2)
        ctx.stroke()
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const dust = particles[i]
        dust.life -= dt * dust.decay
        if (dust.life <= 0) {
          particles.splice(i, 1)
          continue
        }

        dust.vy += 26 * dt
        dust.vx *= 0.988
        dust.vy *= 0.988
        dust.x += dust.vx * dt
        dust.y += dust.vy * dt

        const fade = dust.life * dust.life
        ctx.fillStyle = dust.color
        ctx.globalAlpha = fade * 0.14
        ctx.beginPath()
        ctx.arc(dust.x, dust.y, dust.size * 3.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = fade
        ctx.beginPath()
        ctx.arc(dust.x, dust.y, dust.size * (0.5 + dust.life * 0.5), 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      dirty = true
      raf = window.requestAnimationFrame(draw)
    }

    function kick() {
      if (!active || raf !== 0 || document.hidden) return
      lastFrame = window.performance.now()
      raf = window.requestAnimationFrame(draw)
    }

    function onMove(event: PointerEvent) {
      if (!active) return

      if (!primed) {
        primed = true
        lastX = event.clientX
        lastY = event.clientY
        return
      }

      const dist = Math.hypot(event.clientX - lastX, event.clientY - lastY)
      if (dist < 0.6) return

      lastX = event.clientX
      lastY = event.clientY
      travelled += dist

      let budget = 4
      while (travelled >= PARTICLE_STEP && budget > 0) {
        travelled -= PARTICLE_STEP
        budget -= 1
        spawnParticle(event.clientX, event.clientY, dist)
      }
      if (travelled > PARTICLE_STEP * 8) travelled = 0

      const now = window.performance.now()
      if (dist > 34 && now - lastRippleAt > 150) {
        lastRippleAt = now
        spawnRipple(event.clientX, event.clientY, dist)
      }

      kick()
    }

    function onDown(event: PointerEvent) {
      if (!active || event.button !== 0) return
      primed = true
      lastX = event.clientX
      lastY = event.clientY
      lastRippleAt = window.performance.now()
      spawnRipple(event.clientX, event.clientY, 96)
      for (let i = 0; i < 8; i += 1) {
        spawnParticle(event.clientX, event.clientY, 34)
      }
      kick()
    }

    function onVisibility() {
      if (document.hidden) return
      lastFrame = window.performance.now()
      kick()
    }

    function onResize() {
      if (!active) return
      resize()
      kick()
    }

    function start() {
      if (active) return
      active = true
      canvas.style.display = 'block'
      readPalette()
      resize()
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown, { passive: true })
      window.addEventListener('resize', onResize)
      document.addEventListener('visibilitychange', onVisibility)
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-dream'],
      })
    }

    function stop() {
      if (!active) return
      active = false
      if (raf !== 0) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      particles.length = 0
      ripples.length = 0
      ctx.clearRect(0, 0, width, height)
      dirty = false
      canvas.style.display = 'none'
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      observer.disconnect()
    }

    const sync = () => {
      if (reducedQuery.matches || coarseQuery.matches) stop()
      else start()
    }

    reducedQuery.addEventListener('change', sync)
    coarseQuery.addEventListener('change', sync)
    sync()

    return () => {
      reducedQuery.removeEventListener('change', sync)
      coarseQuery.removeEventListener('change', sync)
      stop()
      observer.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[14] h-full w-full"
    />
  )
}
