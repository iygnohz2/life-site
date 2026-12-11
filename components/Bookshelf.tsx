'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  groupBooks,
  spineHeight,
  spineWidth,
  spineTone,
  STATUS_LABEL,
  type Book,
} from '@/lib/books'
import { partsOf } from '@/lib/life'

function Rating({ value, tone = 'ink' }: { value: number; tone?: 'ink' | 'light' }) {
  const filled = tone === 'light' ? 'rgba(255,255,255,0.92)' : 'var(--color-absurd)'
  const empty = tone === 'light' ? 'rgba(255,255,255,0.22)' : 'var(--color-line)'

  return (
    <span role="img" className="inline-flex items-center gap-[4px]" aria-label={`${value} 分`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block h-[4px] w-[4px] rounded-full"
          style={{ background: i < value ? filled : empty }}
        />
      ))}
    </span>
  )
}

export default function Bookshelf({ books }: { books: Book[] }) {
  const groups = useMemo(() => groupBooks(books), [books])
  const [selected, setSelected] = useState<{ book: Book; tone: string } | null>(null)

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [selected])

  if (!books.length) {
    return (
      <div className="border-line border-t py-16 text-center">
        <p className="text-ink-3 text-[13px] leading-[1.9]">书架还空着，等一本被读完的书。</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-16">
        {groups.map((group) => (
          <section key={group.status}>
            <div className="flex items-baseline justify-between gap-6">
              <h2 className="text-ink font-serif text-[1.5rem] leading-[1.3] tracking-[0.02em]">
                {group.label}
              </h2>
              <span className="text-ink-3 text-[13px] tabular-nums">
                {String(group.books.length).padStart(2, '0')} 本
              </span>
            </div>

            <div aria-hidden className="border-line mt-4 border-t" />

            <div className="relative mt-6 w-fit max-w-full">
              <div className="flex items-end gap-[6px] overflow-x-auto px-4 pt-28">
                {group.books.map((book, i) => {
                  const tone = spineTone(book, i)
                  return (
                    <button
                      key={`${book.title}-${i}`}
                      type="button"
                      onClick={() => setSelected({ book, tone })}
                      aria-label={`${book.title}，${book.author}`}
                      className="group focus-visible:outline-absurd relative shrink-0 cursor-pointer rounded-t-[6px] border border-black/25 transition-[transform,box-shadow] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-3 hover:shadow-[0_18px_30px_-14px_rgba(232,255,71,0.45),0_0_24px_-8px_rgba(0,47,167,0.75)] focus-visible:-translate-y-3 focus-visible:shadow-[0_18px_30px_-14px_rgba(232,255,71,0.45),0_0_24px_-8px_rgba(0,47,167,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{
                        height: spineHeight(book, i),
                        width: spineWidth(book),
                        background: tone,
                      }}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 top-0 h-8 rounded-t-[6px] bg-gradient-to-b from-white/25 via-white/[0.06] to-transparent"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute top-2 bottom-2 left-[5px] w-px bg-white/25"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute top-2 right-[5px] bottom-2 w-px bg-black/20"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-black/20"
                      />

                      <span className="absolute inset-0 flex items-center justify-center px-1">
                        <span className="font-serif text-[13px] leading-none tracking-[0.16em] whitespace-nowrap text-[#e8edf7] [writing-mode:vertical-rl]">
                          {book.title}
                        </span>
                      </span>

                      <span className="border-line bg-surface/95 pointer-events-none absolute -top-2 left-1/2 z-10 hidden w-max max-w-[220px] -translate-x-1/2 -translate-y-full flex-col items-center gap-1.5 rounded-[10px] border px-3 py-2 text-center opacity-0 shadow-[0_16px_36px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100 sm:flex">
                        <span className="text-ink font-serif text-[13px] leading-[1.5]">
                          {book.title}
                        </span>
                        <span className="text-ink-3 text-[13px] leading-[1.4]">{book.author}</span>
                        {book.status === 'done' && book.rating ? (
                          <Rating value={book.rating} />
                        ) : null}
                        {book.status === 'reading' ? (
                          <span className="text-ink-3 text-[13px] tabular-nums">
                            读到 {book.progress ?? 0}%
                          </span>
                        ) : null}
                      </span>
                    </button>
                  )
                })}
              </div>

              <span
                aria-hidden
                className="border-line pointer-events-none absolute inset-x-0 bottom-0 border-t"
              />
              <span
                aria-hidden
                className="via-dream-400/80 pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent to-transparent"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-10 -bottom-3 h-8 bg-[radial-gradient(ellipse_at_top,rgba(63,92,255,0.30),transparent_70%)] blur-[4px]"
              />
            </div>
          </section>
        ))}
      </div>

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.book.title}
          className="fixed inset-0 z-80 flex items-center justify-center px-5 py-10"
        >
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-[#04071d]/78 backdrop-blur-[6px]"
            style={{ animation: 'fadeIn .24s ease both' }}
          />

          <div
            className="border-line bg-surface/95 relative w-full max-w-[440px] overflow-hidden rounded-[20px] border shadow-[0_40px_110px_-32px_rgba(0,0,0,0.75)] backdrop-blur-xl"
            style={{ animation: 'zoomIn .44s cubic-bezier(.22,1,.36,1) both' }}
          >
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-[5px]"
              style={{ background: selected.tone }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent"
            />

            <div className="relative px-7 py-7 sm:px-9 sm:py-9">
              <div className="flex items-start justify-between gap-5">
                <div className="min-w-0">
                  <h3 className="text-ink font-serif text-[1.5rem] leading-[1.45]">
                    {selected.book.title}
                  </h3>
                  <p className="text-ink-2 mt-2 text-[15px] leading-[1.6]">
                    {selected.book.author}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="关闭"
                  className="border-line text-ink-3 hover:border-absurd/60 hover:text-ink focus-visible:outline-absurd -mt-1 -mr-1 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  >
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>

              <div className="border-line text-ink-3 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-b py-3 text-[13px] tabular-nums">
                <span className="text-ink-2">{STATUS_LABEL[selected.book.status]}</span>

                {selected.book.status === 'done' && selected.book.rating ? (
                  <span className="flex items-center gap-2">
                    <Rating value={selected.book.rating} />
                    <span>{selected.book.rating} / 5</span>
                  </span>
                ) : null}

                {selected.book.status === 'reading' ? (
                  <span>读到 {selected.book.progress ?? 0}%</span>
                ) : null}

                {selected.book.date ? (
                  <span>
                    {partsOf(selected.book.date).year} 年 {partsOf(selected.book.date).monthCn}
                  </span>
                ) : null}
              </div>

              {selected.book.note ? (
                <p className="text-ink-2 mt-5 text-[15px] leading-[1.95]">{selected.book.note}</p>
              ) : null}

              {selected.book.tags?.length ? (
                <p className="text-ink-3 mt-6 flex flex-wrap gap-x-3 gap-y-1 text-[13px] leading-[1.7]">
                  {selected.book.tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
