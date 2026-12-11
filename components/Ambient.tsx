'use client'

import { useEffect, useRef } from 'react'

/**
 * 氛围：超现实梦境地平线（Surreal Dreamscape Horizon Canvas）
 *
 * 三层轻量绘制，约 30fps，DPR 封顶 1.5，页面不可见时暂停，
 * prefers-reduced-motion 时只定格一帧：
 *   1. 天鹅绒克莱因蓝极光与雾带 —— 4 条缓慢起伏的半透明正弦色带，
 *      克莱因蓝 + 雾色 + 一点酸性月光的高光轮廓线。
 *   2. 漂浮的不可能线框 —— 5 个 0.75px 极细、低透明度的超现实剪影，
 *      随指针做反重力视差：拱门、日蚀之环、彭罗斯三角、天体轨道环、悬浮阶梯。
 *   3. 清醒的静止之花 —— 指针静止超过 4s，地平线上方缓缓绽开一团梦境光晕，
 *      指针移动时被温柔地拨开。
 *
 * 主题：MutationObserver 监听 html 的 class 与 data-dream。
 *   荒诞梦模式注入 --color-absurd / --color-blush 并加速漂移；
 *   浅色模式整体降透明度，变成日光漂白的马格利特式白昼。
 */

type RGB = [number, number, number]

const FALLBACK: RGB = [92, 130, 255]

function hexToRgb(hex: string): RGB | null {
  const h = hex.trim().replace('#', '')
  if (h.length === 3) {
    return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)]
  }
  if (h.length === 6) {
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
  }
  return null
}

// 确定性伪随机：同一批形状在每次重建后保持同一构图，不跳变
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function rgba(c: RGB, a: number): string {
  const alpha = a < 0 ? 0 : a > 1 ? 1 : a
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`
}

type Palette = {
  dream400: RGB
  dream500: RGB
  dream600: RGB
  mist300: RGB
  mist500: RGB
  mist700: RGB
  absurd: RGB
  blush: RGB
}

type Ribbon = {
  y: number
  thick: number
  amp: number
  amp2: number
  freq: number
  freq2: number
  speed: number
  speed2: number
  phase: number
  alpha: number
  crest: number
  ci: number
  grad: CanvasGradient | null
}

type WireKind = 'arch' | 'crescent' | 'penrose' | 'orbit' | 'stair'

type Wire = {
  kind: WireKind
  fx: number
  fy: number
  scale: number
  depth: number
  alpha: number
  rot: number
  spin: number
  bob: number
  bobSpeed: number
  phase: number
  ci: number
}

export default function Ambient() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return
    const ctx2d = canvasEl.getContext('2d')
    if (!ctx2d) return
    // 窄化后用确定非空类型的别名，闭包内不再有 possibly-null 报错
    const cv: HTMLCanvasElement = canvasEl
    const c2d: CanvasRenderingContext2D = ctx2d

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = mq.matches

    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let running = false
    let startTime = performance.now()
    let lastFrame = 0
    let pausedAt = 0

    let absurd = false
    let light = false

    let pal: Palette = {
      dream400: [92, 130, 255],
      dream500: [27, 77, 255],
      dream600: [0, 47, 167],
      mist300: [155, 197, 232],
      mist500: [107, 161, 209],
      mist700: [70, 120, 166],
      absurd: [232, 255, 71],
      blush: [255, 94, 126],
    }

    // 指针：tx/ty 为 -1..1 的目标值，sx/sy 为平滑值；x/y 为 0..1 的归一化位置
    const pointer = { tx: 0, ty: 0, sx: 0, sy: 0, x: 0.5, y: 0.4 }
    let lastMoveAt = performance.now()
    let bloom = 0

    let ribbons: Ribbon[] = []
    let wires: Wire[] = []

    function ribbonColor(r: Ribbon): RGB {
      if (absurd) {
        if (r.ci === 1) return pal.blush
        if (r.ci === 3) return pal.absurd
      }
      if (light) {
        if (r.ci === 0) return pal.dream500
        if (r.ci === 1) return pal.mist500
        if (r.ci === 2) return pal.dream600
        return pal.mist700
      }
      if (r.ci === 0) return pal.dream400
      if (r.ci === 1) return pal.mist300
      if (r.ci === 2) return pal.dream500
      return pal.mist500
    }

    function wireColor(ci: number): RGB {
      const table: RGB[] = absurd
        ? light
          ? [pal.dream600, pal.blush, pal.dream500, pal.mist700, pal.dream600]
          : [pal.absurd, pal.blush, pal.dream400, pal.absurd, pal.mist300]
        : light
          ? [pal.dream600, pal.mist700, pal.dream500, pal.mist700, pal.dream600]
          : [pal.dream400, pal.mist300, pal.dream500, pal.mist500, pal.mist300]
      return table[ci] ?? FALLBACK
    }

    function initShapes() {
      ribbons = [
        {
          y: 0.16,
          thick: 0.15,
          amp: 0.05,
          amp2: 0.022,
          freq: 1.1,
          freq2: 2.7,
          speed: 0.11,
          speed2: 0.19,
          phase: 0.4,
          alpha: 0.14,
          crest: 0.1,
          ci: 0,
          grad: null,
        },
        {
          y: 0.33,
          thick: 0.21,
          amp: 0.065,
          amp2: 0.03,
          freq: 0.82,
          freq2: 2.1,
          speed: 0.085,
          speed2: 0.145,
          phase: 2.1,
          alpha: 0.16,
          crest: 0.13,
          ci: 1,
          grad: null,
        },
        {
          y: 0.54,
          thick: 0.27,
          amp: 0.082,
          amp2: 0.036,
          freq: 0.64,
          freq2: 1.7,
          speed: 0.065,
          speed2: 0.11,
          phase: 4.0,
          alpha: 0.18,
          crest: 0.14,
          ci: 2,
          grad: null,
        },
        {
          y: 0.74,
          thick: 0.3,
          amp: 0.092,
          amp2: 0.04,
          freq: 0.5,
          freq2: 1.32,
          speed: 0.05,
          speed2: 0.09,
          phase: 5.3,
          alpha: 0.15,
          crest: 0.1,
          ci: 3,
          grad: null,
        },
      ]

      wires = [
        {
          kind: 'arch',
          fx: 0.13 + hash(1) * 0.05,
          fy: 0.28 + hash(2) * 0.06,
          scale: 0.2,
          depth: 1.0,
          alpha: 0.2,
          rot: 0.02,
          spin: 0.008,
          bob: 0.012,
          bobSpeed: 0.22,
          phase: 0.6,
          ci: 0,
        },
        {
          kind: 'crescent',
          fx: 0.78 + hash(3) * 0.08,
          fy: 0.2 + hash(4) * 0.06,
          scale: 0.15,
          depth: 1.25,
          alpha: 0.24,
          rot: 0.4,
          spin: -0.012,
          bob: 0.016,
          bobSpeed: 0.18,
          phase: 2.4,
          ci: 1,
        },
        {
          kind: 'penrose',
          fx: 0.7 + hash(5) * 0.09,
          fy: 0.63 + hash(6) * 0.08,
          scale: 0.19,
          depth: 0.7,
          alpha: 0.16,
          rot: -0.15,
          spin: 0.01,
          bob: 0.02,
          bobSpeed: 0.15,
          phase: 4.1,
          ci: 2,
        },
        {
          kind: 'orbit',
          fx: 0.24 + hash(7) * 0.1,
          fy: 0.72 + hash(8) * 0.08,
          scale: 0.26,
          depth: 0.85,
          alpha: 0.14,
          rot: 0.3,
          spin: 0.006,
          bob: 0.014,
          bobSpeed: 0.2,
          phase: 1.2,
          ci: 3,
        },
        {
          kind: 'stair',
          fx: 0.46 + hash(9) * 0.1,
          fy: 0.8 + hash(10) * 0.06,
          scale: 0.22,
          depth: 1.15,
          alpha: 0.12,
          rot: 0,
          spin: 0,
          bob: 0.024,
          bobSpeed: 0.12,
          phase: 3.3,
          ci: 4,
        },
      ]
    }

    function buildGradients() {
      if (h <= 0) return
      for (const r of ribbons) {
        const c = ribbonColor(r)
        const span = Math.max(1, h * (r.thick + r.amp * 3 + r.amp2 * 3))
        const top = r.y * h - r.amp * h * 1.6 - r.amp2 * h * 1.6
        const g = c2d.createLinearGradient(0, top, 0, top + span)
        const base = r.alpha * (light ? 0.55 : 1) * (absurd ? 1.08 : 1)
        g.addColorStop(0, rgba(c, 0))
        g.addColorStop(0.28, rgba(c, base * 0.55))
        g.addColorStop(0.56, rgba(c, base))
        g.addColorStop(1, rgba(c, 0))
        r.grad = g
      }
    }

    function readPalette() {
      const cs = getComputedStyle(document.documentElement)
      const read = (name: string, fb: RGB): RGB => {
        const raw = cs.getPropertyValue(name)
        if (!raw) return fb
        return hexToRgb(raw) ?? fb
      }
      absurd = document.documentElement.getAttribute('data-dream') === 'absurd'
      light = document.documentElement.classList.contains('light')
      pal = {
        dream400: read('--color-dream-400', [92, 130, 255]),
        dream500: read('--color-dream-500', [27, 77, 255]),
        dream600: read('--color-dream-600', [0, 47, 167]),
        mist300: read('--color-mist-300', [155, 197, 232]),
        mist500: read('--color-mist-500', [107, 161, 209]),
        mist700: read('--color-mist-700', [70, 120, 166]),
        absurd: read('--color-absurd', [232, 255, 71]),
        blush: read('--color-blush', [255, 94, 126]),
      }
      buildGradients()
    }

    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      cv.width = Math.max(1, Math.floor(w * dpr))
      cv.height = Math.max(1, Math.floor(h * dpr))
      cv.style.width = w + 'px'
      cv.style.height = h + 'px'
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      buildGradients()
      if (reduced) draw(performance.now())
    }

    function ribbonTopY(r: Ribbon, u: number, t: number, k: number): number {
      return (
        r.y * h +
        r.amp * h * Math.sin(u * r.freq * Math.PI * 2 + t * r.speed * k + r.phase) +
        r.amp2 * h * Math.sin(u * r.freq2 * Math.PI * 2 - t * r.speed2 * k + r.phase * 1.7)
      )
    }

    function drawAurora(t: number) {
      const k = absurd ? 1.24 : 1
      c2d.save()
      c2d.globalCompositeOperation = light ? 'source-over' : 'lighter'

      for (const r of ribbons) {
        if (!r.grad) continue
        const step = Math.max(10, w / 120)
        const thick = r.thick * h

        c2d.beginPath()
        let first = true
        for (let x = -step; x <= w + step; x += step) {
          const y = ribbonTopY(r, x / w, t, k)
          if (first) {
            c2d.moveTo(x, y)
            first = false
          } else {
            c2d.lineTo(x, y)
          }
        }
        for (let x = w + step; x >= -step; x -= step) {
          const u = x / w
          const y =
            r.y * h +
            thick +
            r.amp * h * Math.sin(u * r.freq * Math.PI * 2 + t * r.speed * k + r.phase + 0.55) +
            r.amp2 *
              h *
              Math.sin(u * r.freq2 * Math.PI * 2 - t * r.speed2 * k + r.phase * 1.7 + 0.4)
          c2d.lineTo(x, y)
        }
        c2d.closePath()
        c2d.fillStyle = r.grad
        c2d.fill()

        // 月光般的细高光轮廓（酸性月色的一线微光）
        const c = ribbonColor(r)
        c2d.globalAlpha = r.crest * (light ? 0.5 : 1) * (absurd ? 1.15 : 1)
        c2d.strokeStyle = rgba(c, 1)
        c2d.lineWidth = 0.9
        c2d.beginPath()
        first = true
        for (let x = -step; x <= w + step; x += step) {
          const y = ribbonTopY(r, x / w, t, k)
          if (first) {
            c2d.moveTo(x, y)
            first = false
          } else {
            c2d.lineTo(x, y)
          }
        }
        c2d.stroke()
        c2d.globalAlpha = 1
      }

      c2d.restore()
    }

    function drawBloom(t: number, amount: number) {
      if (amount < 0.004 || w <= 0 || h <= 0) return

      const baseX = w * 0.5
      const baseY = h * 0.28
      const px = pointer.x * w
      const py = pointer.y * h
      const dx = baseX - px
      const dy = baseY - py
      const dist = Math.sqrt(dx * dx + dy * dy) || 1
      const reach = Math.max(w, h) * 0.42
      const part = Math.max(0, Math.min(1, 1 - dist / reach))

      const push = 58 * part
      const cx = baseX + (dx / dist) * push
      const cy = baseY + (dy / dist) * push
      const radius = Math.min(w, h) * (0.34 + 0.05 * Math.sin(t * 0.45))
      const c = absurd ? pal.absurd : pal.dream400
      const a = amount * 0.5 * (1 - 0.62 * part) * (light ? 0.5 : 1)

      const g = c2d.createRadialGradient(cx, cy, 0, cx, cy, radius)
      g.addColorStop(0, rgba(c, a))
      g.addColorStop(0.42, rgba(c, a * 0.42))
      g.addColorStop(1, rgba(c, 0))

      c2d.save()
      c2d.globalCompositeOperation = light ? 'source-over' : 'lighter'
      c2d.fillStyle = g
      c2d.beginPath()
      c2d.arc(cx, cy, radius, 0, Math.PI * 2)
      c2d.fill()
      c2d.restore()
    }

    function drawShape(kind: WireKind) {
      switch (kind) {
        case 'arch': {
          c2d.beginPath()
          c2d.moveTo(-1, 1.05)
          c2d.lineTo(-1, 0)
          c2d.arc(0, 0, 1, Math.PI, Math.PI * 2, false)
          c2d.lineTo(1, 1.05)
          c2d.stroke()

          c2d.beginPath()
          c2d.moveTo(-0.62, 1.05)
          c2d.lineTo(-0.62, 0)
          c2d.arc(0, 0, 0.62, Math.PI, Math.PI * 2, false)
          c2d.lineTo(0.62, 1.05)
          c2d.stroke()
          break
        }
        case 'crescent': {
          c2d.beginPath()
          c2d.arc(0, 0, 1, 0, Math.PI * 2)
          c2d.stroke()

          c2d.beginPath()
          c2d.arc(0.52, -0.28, 0.74, 0, Math.PI * 2)
          c2d.stroke()

          c2d.beginPath()
          c2d.moveTo(-1.24, 0.84)
          c2d.lineTo(1.24, -0.9)
          c2d.stroke()
          break
        }
        case 'penrose': {
          const outer = 1
          const inner = 0.56
          const off = 0.16
          const angles = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6]

          c2d.beginPath()
          for (let i = 0; i < 3; i++) {
            const a = angles[i] ?? 0
            const b = angles[(i + 1) % 3] ?? 0
            c2d.moveTo(Math.cos(a) * outer, Math.sin(a) * outer)
            c2d.lineTo(Math.cos(b) * outer, Math.sin(b) * outer)
          }
          c2d.stroke()

          c2d.beginPath()
          for (let i = 0; i < 3; i++) {
            const a = angles[i] ?? 0
            const b = angles[(i + 1) % 3] ?? 0
            c2d.moveTo(Math.cos(a) * inner + off, Math.sin(a) * inner + off)
            c2d.lineTo(Math.cos(b) * inner + off, Math.sin(b) * inner + off)
          }
          c2d.stroke()

          for (let i = 0; i < 3; i++) {
            const a = angles[i] ?? 0
            c2d.beginPath()
            c2d.moveTo(Math.cos(a) * outer, Math.sin(a) * outer)
            c2d.lineTo(Math.cos(a) * inner + off, Math.sin(a) * inner + off)
            c2d.stroke()
          }
          break
        }
        case 'orbit': {
          c2d.beginPath()
          c2d.ellipse(0, 0, 1, 0.36, 0.42, 0, Math.PI * 2)
          c2d.stroke()

          c2d.beginPath()
          c2d.ellipse(0, 0, 1, 0.36, -0.42, 0, Math.PI * 2)
          c2d.stroke()

          c2d.beginPath()
          c2d.arc(0, 0, 0.16, 0, Math.PI * 2)
          c2d.stroke()
          break
        }
        case 'stair': {
          const steps = 7
          const sw = 2.4 / steps
          let x = -1.2
          let y = 0.6
          c2d.beginPath()
          c2d.moveTo(x, y)
          for (let i = 0; i < steps; i++) {
            x += sw
            c2d.lineTo(x, y)
            y -= 0.19
            c2d.lineTo(x, y)
          }
          c2d.stroke()

          c2d.beginPath()
          c2d.moveTo(-1.2, 0.8)
          c2d.lineTo(1.2, 0.8)
          c2d.stroke()
          break
        }
        default:
          break
      }
    }

    function drawWireframes(t: number) {
      const minD = Math.min(w, h)
      if (minD <= 0) return
      const k = absurd ? 1.4 : 1
      const alphaK = light ? 0.9 : 1

      c2d.save()
      c2d.lineJoin = 'round'
      c2d.lineCap = 'round'

      for (const f of wires) {
        const s = f.scale * minD
        if (s <= 0.01) continue
        const x = f.fx * w - pointer.sx * f.depth * 34 + Math.sin(t * 0.06 * k + f.phase) * 18
        const y =
          f.fy * h -
          pointer.sy * f.depth * 34 +
          Math.sin(t * f.bobSpeed * k + f.phase) * f.bob * minD

        const c = wireColor(f.ci)

        c2d.save()
        c2d.translate(x, y)
        c2d.rotate(f.rot + t * f.spin * k)
        c2d.scale(s, s)
        c2d.lineWidth = 0.75 / s
        c2d.globalAlpha = f.alpha * alphaK
        c2d.strokeStyle = rgba(c, 1)
        drawShape(f.kind)
        c2d.restore()
      }

      c2d.restore()
    }

    function draw(now: number) {
      if (w <= 0 || h <= 0) return
      const t = (now - startTime) / 1000

      c2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      c2d.clearRect(0, 0, w, h)

      pointer.sx += (pointer.tx - pointer.sx) * 0.05
      pointer.sy += (pointer.ty - pointer.sy) * 0.05

      const idle = (now - lastMoveAt) / 1000
      const bloomTarget = idle > 4 ? Math.min(1, (idle - 4) / 6) : 0
      bloom += (bloomTarget - bloom) * 0.035

      drawAurora(t)
      drawBloom(t, reduced ? 0.55 : bloom)
      drawWireframes(t)
    }

    function loop(now: number) {
      if (!running) return
      if (now - lastFrame >= 33) {
        lastFrame = now
        draw(now)
      }
      raf = requestAnimationFrame(loop)
    }

    function startLoop() {
      if (running || reduced) return
      running = true
      lastFrame = 0
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(loop)
    }

    function stopLoop() {
      running = false
      cancelAnimationFrame(raf)
    }

    const onVisibility = () => {
      if (document.hidden) {
        pausedAt = performance.now()
        stopLoop()
        return
      }
      if (pausedAt > 0) {
        startTime += performance.now() - pausedAt
        pausedAt = 0
      }
      if (reduced) {
        draw(performance.now())
      } else {
        startLoop()
      }
    }

    const onMotionChange = () => {
      reduced = mq.matches
      if (reduced) {
        stopLoop()
        draw(performance.now())
      } else if (!document.hidden) {
        startLoop()
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (w <= 0 || h <= 0) return
      const nx = e.clientX / w
      const ny = e.clientY / h
      pointer.x = nx
      pointer.y = ny
      pointer.tx = nx * 2 - 1
      pointer.ty = ny * 2 - 1
      lastMoveAt = performance.now()
    }

    // 主题 / 梦境模式切换：class 与 data-dream 任一变化都重新读取调色板
    const mo = new MutationObserver(() => {
      readPalette()
      if (reduced) draw(performance.now())
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-dream'],
    })

    initShapes()
    readPalette()
    resize()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    mq.addEventListener('change', onMotionChange)

    if (!reduced) startLoop()

    return () => {
      stopLoop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibility)
      mq.removeEventListener('change', onMotionChange)
      mo.disconnect()
      ribbons = []
      wires = []
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* 超现实梦境地平线 */}
      <canvas ref={canvasRef} className="absolute inset-0 block" />

      {/* 石版画般的细颗粒：整幅拉伸，避免平铺接缝 */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='1200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' seed='11'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }}
      />
    </div>
  )
}
