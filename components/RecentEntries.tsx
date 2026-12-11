'use client'

import Link from '@/components/Link'
import { shortDate, type LifeEntry } from '@/lib/life'
import { useDreamUnlocked } from '@/components/useDreamUnlocked'

const LockGlyph = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="h-3 w-3 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3.2" y="7" width="9.6" height="6.4" rx="1.4" />
    <path d="M5.6 7V5.2a2.4 2.4 0 0 1 4.8 0V7" />
  </svg>
)

const RecentEntries = ({ latest }: { latest: LifeEntry[] }) => {
  const unlocked = useDreamUnlocked()

  if (!latest.length) {
    return null
  }

  return (
    <ul className="mt-1 list-none">
      {latest.map((item) => {
        const locked = item.locked === true && !unlocked

        return (
          <li key={item.slug} className="ink-host border-line/60 relative border-b">
            <span aria-hidden="true" className="ink-blob" />

            <Link
              href={`/life/${item.slug}`}
              className="group relative flex items-baseline gap-4 py-5 pr-1 transition-[transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-1 sm:gap-6"
            >
              <span className="text-ink-3 group-hover:text-ink-2 w-[72px] shrink-0 text-[13px] tabular-nums transition-colors duration-300">
                {shortDate(item.date)}
              </span>
              {locked ? (
                <span className="text-ink-3 group-hover:text-dream-300 flex min-w-0 flex-1 items-center gap-2 font-serif text-[15px] transition-colors duration-300 sm:text-[17px]">
                  <LockGlyph />
                  <span className="truncate">朦胧的梦</span>
                </span>
              ) : (
                <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-ink group-hover:text-dream-400 font-serif text-[15px] leading-snug transition-colors duration-300 sm:text-[17px]">
                    {item.title}
                  </span>
                  {item.mood ? (
                    <span className="text-ink-3 text-[13px] leading-snug">{item.mood}</span>
                  ) : null}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default RecentEntries
