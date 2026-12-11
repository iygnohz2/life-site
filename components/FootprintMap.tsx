'use client'

import { useMemo, useState } from 'react'
import { longDate } from '@/lib/life'
import type { PlacePoint } from '@/lib/places'

const W = 720
const H = 320
const PAD_X = 64
const PAD_Y = 40

const CX = W / 2
const CY = H / 2

type Dot = PlacePoint & { x: number; y: number; r: number }

type Box = { x1: number; y1: number; x2: number; y2: number }

const overlaps = (a: Box, b: Box) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1

/**
 * 自绘经纬度散点：只画自己的坐标点、经纬网与时间连线，
 * 不加载任何底图瓦片，也不涉及行政区划边界。
 * 经度按纬度余弦压缩，避免高纬度被拉宽。
 */
function project(points: PlacePoint[]): Dot[] {
  if (!points.length) return []

  const lngs = points.map((p) => p.lng)
  const lats = points.map((p) => p.lat)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)

  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const spanX = Math.max((maxLng - minLng) * kx, 0.02)
  const spanY = Math.max(maxLat - minLat, 0.02)

  const innerW = W - PAD_X * 2
  const innerH = H - PAD_Y * 2
  const scale = Math.min(innerW / spanX, innerH / spanY)
  const offsetX = PAD_X + (innerW - spanX * scale) / 2
  const offsetY = PAD_Y + (innerH - spanY * scale) / 2

  return points.map((p) => ({
    ...p,
    x: offsetX + (p.lng - minLng) * kx * scale,
    y: offsetY + (maxLat - p.lat) * scale,
    r: 4.2 + Math.min(5, p.visits * 1.1),
  }))
}

/**
 * 城市挨得近时标签会互相盖住（苏州和上海只差 80 公里）。
 * 按"记录多的先摆"，依次试右/上左/下，选第一个既不压标签也不压圆点的位置。
 */
function layoutLabels(dots: Dot[]) {
  const result = new Map<string, { dx: number; dy: number; anchor: 'start' | 'end' }>()
  const taken: Box[] = []
  const dotBoxes: Box[] = dots.map((d) => ({
    x1: d.x - d.r - 4,
    y1: d.y - d.r - 4,
    x2: d.x + d.r + 4,
    y2: d.y + d.r + 4,
  }))

  for (const dot of [...dots].sort((a, b) => b.visits - a.visits)) {
    const textW = dot.city.length * 13 + 8
    const candidates: { dx: number; dy: number; anchor: 'start' | 'end' }[] = [
      { dx: dot.r + 9, dy: 4, anchor: 'start' },
      { dx: dot.r + 9, dy: -10, anchor: 'start' },
      { dx: -(dot.r + 9), dy: 4, anchor: 'end' },
      { dx: -(dot.r + 9), dy: -10, anchor: 'end' },
      { dx: dot.r + 9, dy: 18, anchor: 'start' },
      { dx: -(dot.r + 9), dy: 18, anchor: 'end' },
      { dx: 0, dy: -(dot.r + 11), anchor: 'start' },
    ]

    let chosen = candidates[0]
    for (const c of candidates) {
      const box: Box =
        c.anchor === 'start'
          ? {
              x1: dot.x + c.dx,
              y1: dot.y + c.dy - 11,
              x2: dot.x + c.dx + textW,
              y2: dot.y + c.dy + 2,
            }
          : {
              x1: dot.x + c.dx - textW,
              y1: dot.y + c.dy - 11,
              x2: dot.x + c.dx,
              y2: dot.y + c.dy + 2,
            }

      const inBounds = box.x1 > 6 && box.x2 < W - 6 && box.y1 > 6 && box.y2 < H - 6
      const hitLabel = taken.some((t) => overlaps(box, t))
      const hitDot = dotBoxes.some((d) => overlaps(box, d))

      if (inBounds && !hitLabel && !hitDot) {
        chosen = c
        taken.push(box)
        break
      }
    }

    result.set(dot.city, chosen)
  }

  return result
}

/** 背景星尘：用整数散列算出的固定碎星，服务端与客户端结果一致。 */
const STARS = Array.from({ length: 44 }, (_, i) => {
  const a = (i * 9301 + 49297) % 233280
  const b = (i * 4931 + 7919) % 233280
  return {
    x: 12 + (a / 233280) * (W - 24),
    y: 12 + (b / 233280) * (H - 24),
    r: 0.6 + ((i * 7) % 5) * 0.14,
    o: 0.1 + ((i * 13) % 7) * 0.045,
  }
})

/** 天体罗盘：几层同心圆与一圈刻度，做底纹用。 */
const RINGS = [78, 126, 174, 222]

const TICKS = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2
  const long = i % 4 === 0
  const r1 = 222
  const r2 = long ? 232 : 227
  return {
    x1: CX + Math.cos(angle) * r1,
    y1: CY + Math.sin(angle) * r1,
    x2: CX + Math.cos(angle) * r2,
    y2: CY + Math.sin(angle) * r2,
    o: long ? 0.5 : 0.28,
  }
})

export default function FootprintMap({ points }: { points: PlacePoint[] }) {
  const [hover, setHover] = useState<string | null>(null)
  const dots = useMemo(() => project(points), [points])
  const labels = useMemo(() => layoutLabels(dots), [dots])

  if (!dots.length) {
    return (
      <div className="border-line bg-surface/60 rounded-[20px] border border-dashed px-6 py-16 text-center">
        <p className="text-ink-3 text-[13px] leading-[1.9]">
          还没有带地点的记录。在日记里填上 place，它就会亮成这张星图上的一颗星。
        </p>
      </div>
    )
  }

  const route = [...dots].sort((a, b) => a.latest.localeCompare(b.latest))
  const active = dots.find((p) => p.city === hover) ?? null
  const totalVisits = dots.reduce((sum, d) => sum + d.visits, 0)
  const routePoints = route.map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <div>
      <div className="border-line bg-surface/65 relative overflow-hidden rounded-[20px] border backdrop-blur-sm">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label="足迹星图：城市坐标与来往连线"
        >
          <defs>
            <radialGradient id="fp-nebula" cx="50%" cy="48%" r="66%">
              <stop offset="0%" stopColor="var(--color-dream-400)" stopOpacity="0.26" />
              <stop offset="42%" stopColor="var(--color-dream-500)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--color-dream-600)" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="fp-halo">
              <stop offset="0%" stopColor="var(--color-dream-300)" stopOpacity="0.5" />
              <stop offset="38%" stopColor="var(--color-dream-500)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--color-dream-500)" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="fp-core">
              <stop offset="0%" stopColor="var(--color-paper)" stopOpacity="0.92" />
              <stop offset="48%" stopColor="var(--color-dream-300)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--color-dream-500)" stopOpacity="1" />
            </radialGradient>

            <linearGradient id="fp-route" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--color-dream-500)" />
              <stop offset="55%" stopColor="var(--color-dream-300)" />
              <stop offset="100%" stopColor="var(--color-absurd)" />
            </linearGradient>
          </defs>

          {/* 星云底 */}
          <rect x="0" y="0" width={W} height={H} fill="url(#fp-nebula)" />

          {/* 碎星 */}
          <g aria-hidden>
            {STARS.map((s, i) => (
              <circle
                key={`star-${i}`}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="var(--color-dream-300)"
                opacity={s.o}
              />
            ))}
          </g>

          {/* 天体罗盘 */}
          <g aria-hidden fill="none" stroke="var(--color-line)">
            {RINGS.map((r, i) => (
              <circle
                key={`ring-${r}`}
                cx={CX}
                cy={CY}
                r={r}
                strokeWidth="0.6"
                strokeDasharray={i % 2 === 1 ? '1 7' : undefined}
                opacity={0.55 - i * 0.09}
              />
            ))}
            {TICKS.map((t, i) => (
              <line
                key={`tick-${i}`}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                strokeWidth="0.5"
                opacity={t.o}
              />
            ))}
          </g>

          {/* 经纬细网 */}
          <g aria-hidden stroke="var(--color-line)" strokeWidth="0.5" strokeDasharray="2 8">
            {Array.from({ length: 5 }).map((_, i) => (
              <line
                key={`grid-h-${i}`}
                x1={PAD_X}
                x2={W - PAD_X}
                y1={PAD_Y + ((H - PAD_Y * 2) / 4) * i}
                y2={PAD_Y + ((H - PAD_Y * 2) / 4) * i}
                opacity="0.55"
              />
            ))}
            {Array.from({ length: 7 }).map((_, i) => (
              <line
                key={`grid-v-${i}`}
                y1={PAD_Y}
                y2={H - PAD_Y}
                x1={PAD_X + ((W - PAD_X * 2) / 6) * i}
                x2={PAD_X + ((W - PAD_X * 2) / 6) * i}
                opacity="0.55"
              />
            ))}
          </g>

          {/* 航线 */}
          {route.length > 1 ? (
            <g aria-hidden>
              <polyline
                points={routePoints}
                fill="none"
                stroke="var(--color-dream-500)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.12"
              />
              <polyline
                points={routePoints}
                fill="none"
                stroke="url(#fp-route)"
                strokeWidth="1.1"
                strokeDasharray="4 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.85"
              />
            </g>
          ) : null}

          {/* 星点 */}
          {dots.map((p) => {
            const isActive = p.city === hover
            const label = labels.get(p.city) ?? { dx: p.r + 9, dy: 4, anchor: 'start' as const }
            return (
              <g
                key={p.city}
                onMouseEnter={() => setHover(p.city)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(p.city)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                role="button"
                aria-label={`${p.city}，${p.visits} 条记录`}
                className="cursor-pointer outline-none"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.r + 18}
                  fill="url(#fp-halo)"
                  opacity={isActive ? 1 : 0.62}
                  className="transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />

                {/* 酸月色轨道环：指针/焦点进来时向外张开 */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.r + 9}
                  fill="none"
                  stroke="var(--color-absurd)"
                  strokeWidth="1"
                  strokeDasharray="2 4"
                  style={{
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                    transform: isActive ? 'scale(1)' : 'scale(0.72)',
                    opacity: isActive ? 0.95 : 0,
                  }}
                  className="transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />

                <circle cx={p.x} cy={p.y} r={p.r} fill="url(#fp-core)" />

                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.r + 3}
                  fill="none"
                  stroke="var(--color-dream-300)"
                  strokeWidth="0.6"
                  opacity={isActive ? 0.6 : 0.24}
                  className="transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />

                <text
                  x={p.x + label.dx}
                  y={p.y + label.dy}
                  textAnchor={label.anchor}
                  className="font-serif"
                  fontSize="13"
                  fill={isActive ? 'var(--color-ink)' : 'var(--color-ink-2)'}
                >
                  {p.city}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="hairline mt-3 flex min-h-[44px] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
        {active ? (
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-ink font-serif text-[15px] tracking-[0.01em]">{active.city}</span>
            {active.region ? <span className="text-ink-3 text-[13px]">{active.region}</span> : null}
            <span className="text-ink-2 text-[13px] tabular-nums">{active.visits} 次记录</span>
            <span className="text-ink-3 text-[13px] tabular-nums">
              最近 {longDate(active.latest)}
            </span>
          </p>
        ) : (
          <p className="text-ink-3 text-[13px]">把指针移到星点上，或看下面的城市列表</p>
        )}

        <p className="text-ink-3 ml-auto shrink-0 text-[13px] tabular-nums">
          {dots.length} 座城市 · {totalVisits} 次记录
        </p>
      </div>
    </div>
  )
}
