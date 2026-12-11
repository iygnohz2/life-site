'use client'

import Link from '@/components/Link'
import { groupByYear, shortDateTime, MOOD_TONE, KIND_LABEL, type LifeEntry } from '@/lib/life'
import { useDreamUnlocked } from '@/components/useDreamUnlocked'

type YearGroup = { year: string | number; items: LifeEntry[] }

function Keyhole({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      className={className}
    >
      <circle cx="12" cy="9.4" r="3.3" />
      <path d="M12 12.7v6.6" />
    </svg>
  )
}

export default function LifeTimeline({ entries }: { entries: LifeEntry[] }) {
  const unlocked = useDreamUnlocked()
  const groups = groupByYear(entries) as unknown as YearGroup[]

  if (!groups.length) {
    return <p className="text-ink-3 py-16 text-center text-[15px]">还没有记录下的梦。</p>
  }

  return (
    <div className="relative w-full">
      {groups.map((group) => (
        <section key={String(group.year)} aria-label={`${group.year} 年`} className="relative">
          {/* 梦境地层 · 年份层积（无硬底色块，与极光背景自然相融） */}
          <header className="mb-3 flex items-center gap-4 pt-2 pb-3">
            <h2 className="text-ink font-serif text-[1.25rem] leading-none tracking-[0.06em] tabular-nums">
              {group.year}
            </h2>
            <span
              aria-hidden="true"
              className="from-dream-400/45 via-line h-px flex-1 bg-linear-to-r to-transparent"
            />
            <span
              aria-hidden="true"
              className="relative flex h-[9px] w-[9px] shrink-0 items-center justify-center"
            >
              <span className="border-absurd/35 absolute inset-0 rounded-full border" />
              <span className="bg-absurd h-[4px] w-[4px] rounded-full" />
            </span>
            <span className="text-ink-3 text-[13px] tabular-nums">{group.items.length} 个梦</span>
          </header>

          <ul className="entries">
            {group.items.map((entry) => {
              const isLocked = entry.locked === true && !unlocked
              const tone = (entry.mood && MOOD_TONE[entry.mood]) || 'var(--color-ink-3)'
              const kind = KIND_LABEL[entry.kind ?? 'entry'] ?? '记录'

              return (
                <li key={entry.slug} className="entry hairline">
                  <Link
                    href={`/life/${entry.slug}`}
                    className={`ink-host group relative flex gap-4 overflow-hidden py-5 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-6 ${
                      isLocked ? 'bg-dream-500/[0.06]' : ''
                    }`}
                  >
                    <span aria-hidden="true" className="ink-blob" />

                    <time
                      dateTime={entry.date.replace(' ', 'T')}
                      className="text-ink-3 mt-1 shrink-0 text-[13px] tabular-nums"
                    >
                      {shortDateTime(entry.date)}
                    </time>

                    <div className="relative min-w-0 flex-1">
                      {isLocked ? (
                        <>
                          <h3 className="text-dream-400 flex items-center gap-2 font-serif text-[17px] leading-snug sm:text-[19px]">
                            <Keyhole className="h-[13px] w-[13px] shrink-0" />
                            朦胧的梦
                          </h3>
                          <p className="text-ink-3 mt-1.5 text-[15px] leading-relaxed">
                            这个梦被一把钥匙守着，暂时看不清。
                          </p>
                        </>
                      ) : (
                        <>
                          <h3 className="text-ink group-hover:text-dream-400 font-serif text-[17px] leading-snug transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[19px]">
                            {entry.title}
                          </h3>
                          {entry.summary ? (
                            <p className="text-ink-2 mt-1.5 line-clamp-2 text-[15px] leading-relaxed">
                              {entry.summary}
                            </p>
                          ) : null}
                          <div className="text-ink-3 mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] tabular-nums">
                            <span>{kind}</span>
                            {entry.mood ? (
                              <>
                                <span aria-hidden="true" className="opacity-40">
                                  ·
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span
                                    aria-hidden="true"
                                    className="h-[5px] w-[5px] rounded-full"
                                    style={{ background: tone }}
                                  />
                                  {entry.mood}
                                </span>
                              </>
                            ) : null}
                            {entry.place ? (
                              <>
                                <span aria-hidden="true" className="opacity-40">
                                  ·
                                </span>
                                <span>{entry.place}</span>
                              </>
                            ) : null}
                          </div>
                        </>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
