'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import type { Photo } from '@/lib/photos'

const pad = (n: number) => String(n).padStart(2, '0')

const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
    <path
      d={dir === 'left' ? 'M13.5 4.5L7 11l6.5 6.5' : 'M8.5 4.5L15 11l-6.5 6.5'}
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/**
 * CSS 多列布局按顺序填列，直接按日期排会出现某一列明显偏短、底部大片留白。
 * 这里先按"当前最矮的一列"贪心分配，再把列拼平，让三列高度尽量接近。
 */
function balanceForColumns(photos: Photo[], cols = 3) {
  const buckets: { photo: Photo; index: number }[][] = Array.from({ length: cols }, () => [])
  const heights = new Array(cols).fill(0)

  photos.forEach((photo, index) => {
    const shortest = heights.indexOf(Math.min(...heights))
    buckets[shortest].push({ photo, index })
    heights[shortest] += photo.height / photo.width
  })

  return buckets.flat()
}

type Filter = { type: 'all' } | { type: 'year'; value: number } | { type: 'tag'; value: string }

function FilterTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        'flex shrink-0 items-baseline gap-1.5 border-b-2 pb-2.5 text-[13px] tabular-nums',
        `transition-[color,border-color] duration-300 ${EASE}`,
        active
          ? 'border-absurd text-ink'
          : 'text-ink-3 hover:border-line hover:text-ink-2 border-transparent',
      ].join(' ')}
    >
      <span className="font-sans">{label}</span>
      <span className={active ? 'text-ink-2' : 'text-ink-3/70'}>{count}</span>
    </button>
  )
}

export default function PhotoWall({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [filter, setFilter] = useState<Filter>({ type: 'all' })
  const open = active !== null

  const years = useMemo(
    () => [...new Set(photos.map((p) => Number(p.date.slice(0, 4))))].sort((a, b) => b - a),
    [photos]
  )
  const tags = useMemo(() => [...new Set(photos.flatMap((p) => p.tags))], [photos])

  const list = useMemo(() => {
    if (filter.type === 'all') return photos
    if (filter.type === 'year') return photos.filter((p) => p.date.startsWith(String(filter.value)))
    return photos.filter((p) => p.tags.includes(filter.value))
  }, [photos, filter])

  const arranged = useMemo(() => balanceForColumns(list), [list])

  const close = useCallback(() => setActive(null), [])
  const step = useCallback(
    (delta: number) => setActive((i) => (i === null ? i : (i + delta + list.length) % list.length)),
    [list.length]
  )

  const applyFilter = (next: Filter) => {
    setFilter(next)
    setActive(null)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, close, step])

  if (!photos.length) {
    return (
      <div className="hairline py-16 text-center">
        <p className="text-ink-3 text-[13px] tabular-nums">还没有照片</p>
      </div>
    )
  }

  const current = active === null ? null : list[active]

  return (
    <>
      {photos.length > 1 ? (
        <div className="-mx-5 mb-7 [scrollbar-width:none] overflow-x-auto px-5 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          <div
            role="group"
            aria-label="照片筛选"
            className="border-line/60 flex min-w-max items-center gap-6 border-b"
          >
            <FilterTab
              label="全部"
              count={photos.length}
              active={filter.type === 'all'}
              onClick={() => applyFilter({ type: 'all' })}
            />

            {years.map((year) => (
              <FilterTab
                key={year}
                label={String(year)}
                count={photos.filter((p) => p.date.startsWith(String(year))).length}
                active={filter.type === 'year' && filter.value === year}
                onClick={() => applyFilter({ type: 'year', value: year })}
              />
            ))}

            {tags.map((tag) => (
              <FilterTab
                key={tag}
                label={tag}
                count={photos.filter((p) => p.tags.includes(tag)).length}
                active={filter.type === 'tag' && filter.value === tag}
                onClick={() => applyFilter({ type: 'tag', value: tag })}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div
        key={`${filter.type}-${'value' in filter ? filter.value : 'all'}`}
        className="columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3"
      >
        {arranged.map(({ photo, index }, position) => (
          <button
            key={photo.slug}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`查看照片：${photo.caption ?? photo.slug}`}
            className={[
              'group border-line/70 bg-surface relative mb-3 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-[14px] border sm:mb-4',
              `transition-[transform,opacity,border-color,box-shadow] duration-500 ${EASE}`,
              'hover:border-dream-400/50 hover:shadow-[0_24px_60px_-32px_rgba(0,47,167,0.65)]',
              'focus-visible:outline-dream-500 focus-visible:outline-2 focus-visible:outline-offset-2',
              'animate-[fadeIn_.45s_ease_both] motion-reduce:animate-none',
              position % 2 === 0 ? 'absurd-tilt' : 'absurd-tilt-alt',
            ].join(' ')}
          >
            <Image
              src={photo.src}
              alt={photo.caption ?? ''}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={`h-auto w-full transition-transform duration-[900ms] ${EASE} group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none`}
            />

            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03060f]/75 via-[#03060f]/10 to-transparent opacity-0 transition-opacity duration-500 ${EASE} group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none`}
            />

            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-4 text-left opacity-0 transition-[transform,opacity] duration-500 ${EASE} group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transform-none motion-reduce:transition-none`}
            >
              <p className="font-serif text-[15px] leading-snug text-white">
                {photo.caption ?? '无题'}
              </p>
              <p className="mt-1 text-[13px] text-white/70 tabular-nums">
                {photo.date}
                {photo.place ? ` · ${photo.place}` : ''}
              </p>
            </div>
          </button>
        ))}
      </div>

      {!list.length ? (
        <p className="text-ink-3 py-16 text-center text-[13px] tabular-nums">没有符合条件的照片</p>
      ) : null}

      {current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="照片查看"
          className="fixed inset-0 z-80 bg-[#030616]/98 backdrop-blur-2xl"
          style={{ animation: 'fadeIn .22s ease both' }}
        >
          <button
            type="button"
            aria-label="关闭照片"
            onClick={close}
            className="absolute inset-0 cursor-zoom-out"
          />

          <div className="pointer-events-none relative flex h-full flex-col">
            <div className="pointer-events-auto flex items-center justify-between px-5 py-4 sm:px-8">
              <span
                aria-live="polite"
                className="text-[13px] tracking-[0.2em] text-white/80 tabular-nums"
              >
                <span className="text-white">{pad((active ?? 0) + 1)}</span>
                <span className="mx-1.5 text-white/40">/</span>
                {pad(list.length)}
              </span>

              <button
                type="button"
                onClick={close}
                aria-label="关闭"
                className={`rounded-full border border-white/15 bg-white/[0.06] p-2.5 text-white/70 backdrop-blur-md transition-colors duration-300 ${EASE} focus-visible:outline-dream-400 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none`}
              >
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden>
                  <path
                    d="M3.5 3.5l11 11M14.5 3.5l-11 11"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="上一张"
                className={`pointer-events-auto absolute left-2 z-10 hidden rounded-full border border-white/15 bg-white/[0.06] p-2.5 text-white/60 backdrop-blur-md transition-colors duration-300 sm:left-6 sm:flex ${EASE} focus-visible:outline-dream-400 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none`}
              >
                <Arrow dir="left" />
              </button>

              <Image
                key={current.slug}
                src={current.src}
                alt={current.caption ?? ''}
                width={current.width}
                height={current.height}
                sizes="90vw"
                priority
                className="h-auto max-h-[76vh] w-auto max-w-[90vw] rounded-[10px] object-contain shadow-[0_0_0_1px_rgba(255,255,255,0.10),0_40px_120px_-36px_rgba(0,47,167,0.9)] sm:max-w-[82vw]"
                style={{ animation: 'zoomIn .32s cubic-bezier(.22,1,.36,1) both' }}
              />

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="下一张"
                className={`pointer-events-auto absolute right-2 z-10 hidden rounded-full border border-white/15 bg-white/[0.06] p-2.5 text-white/60 backdrop-blur-md transition-colors duration-300 sm:right-6 sm:flex ${EASE} focus-visible:outline-dream-400 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none`}
              >
                <Arrow dir="right" />
              </button>
            </div>

            <div className="pointer-events-auto flex items-center justify-center gap-5 px-6 pt-3 sm:hidden">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="上一张"
                className={`rounded-full border border-white/15 bg-white/[0.06] p-2.5 text-white/70 backdrop-blur-md transition-colors duration-300 ${EASE} focus-visible:outline-dream-400 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none`}
              >
                <Arrow dir="left" />
              </button>

              <span className="text-[13px] tracking-[0.2em] text-white/80 tabular-nums">
                <span className="text-white">{pad((active ?? 0) + 1)}</span>
                <span className="mx-1.5 text-white/40">/</span>
                {pad(list.length)}
              </span>

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="下一张"
                className={`rounded-full border border-white/15 bg-white/[0.06] p-2.5 text-white/70 backdrop-blur-md transition-colors duration-300 ${EASE} focus-visible:outline-dream-400 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none`}
              >
                <Arrow dir="right" />
              </button>
            </div>

            <div className="pointer-events-auto max-h-[38vh] overflow-y-auto px-6 pb-8 text-center sm:pb-10">
              {current.caption ? (
                <p className="font-serif text-[15px] leading-relaxed tracking-[0.02em] text-white/90">
                  {current.caption}
                </p>
              ) : null}
              <p className="mt-2 text-[13px] tracking-[0.12em] text-white/45 tabular-nums">
                {current.date}
                {current.place ? ` · ${current.place}` : ''}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
