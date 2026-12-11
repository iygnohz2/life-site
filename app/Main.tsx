'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

import Link from '@/components/Link'
import SectionContainer from '@/components/SectionContainer'
import Drift from '@/components/Drift'
import RecentEntries from '@/components/RecentEntries'
import siteMetadata from '@/data/siteMetadata'
import type { LifeEntry } from '@/lib/life'

type DreamMode = 'lucid' | 'absurd'
type SigilKind = 'hourglass' | 'aperture' | 'compass' | 'book'

type Portal = {
  href: string
  title: string
  desc: string
  speed: number
  span: string
  offset: string
  shape: string
  sigil: SigilKind
  align: string
  tilt: string
}

const portals: Portal[] = [
  {
    href: '/life',
    title: '生活流',
    desc: '按时间读的日子，好天气和坏心情都算数。',
    speed: 0.06,
    span: 'sm:col-span-7',
    offset: 'sm:mt-0',
    shape: 'rounded-t-[7rem] rounded-b-[1.5rem] sm:rounded-t-[11rem] pt-7 sm:pt-11',
    sigil: 'hourglass',
    align: 'justify-end',
    tilt: 'absurd-tilt',
  },
  {
    href: '/photos',
    title: '相册',
    desc: '被留下来的光。没有主题，只有当时想按快门。',
    speed: 0.18,
    span: 'sm:col-span-5',
    offset: 'sm:mt-16',
    shape: 'rounded-tl-[3.5rem] rounded-br-[3.5rem] rounded-tr-[1.25rem] rounded-bl-[1.25rem]',
    sigil: 'aperture',
    align: 'justify-start',
    tilt: 'absurd-tilt-alt',
  },
  {
    href: '/places',
    title: '足迹',
    desc: '去过的地方，和在那里发生的小事。',
    speed: 0.12,
    span: 'sm:col-span-5',
    offset: 'sm:mt-0',
    shape: 'rounded-[1.25rem] sm:-rotate-[0.9deg]',
    sigil: 'compass',
    align: 'justify-start',
    tilt: 'absurd-tilt',
  },
  {
    href: '/books',
    title: '书架',
    desc: '读过的和正在读的，都立在架子上。',
    speed: 0.24,
    span: 'sm:col-span-7',
    offset: 'sm:mt-16',
    shape: 'rounded-[1.75rem]',
    sigil: 'book',
    align: 'justify-end',
    tilt: 'absurd-tilt-alt',
  },
]

function HourglassSigil() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" className="h-14 w-14 sm:h-16 sm:w-16">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M38 20h44M38 100h44"
          className="stroke-dream-400"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
        <path d="M44 20h32L60 56 44 20Z" className="stroke-dream-400" strokeWidth="1.2" />
        <path d="M44 100h32L60 56 44 100Z" className="stroke-dream-400" strokeWidth="1.2" />
        <path d="M52 28h16l-8 14Z" className="fill-absurd" fillOpacity="0.85" />
        <path
          d="M60 58c7 11 8 23 4 33"
          className="stroke-absurd"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="65.5" cy="97" r="3.2" className="fill-absurd" />
        <path
          d="M44 100c10 7 22 7 32 0"
          className="stroke-mist-500"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  )
}

function ApertureSigil() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" className="h-14 w-14 sm:h-16 sm:w-16">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M18 60c14-22 70-22 84 0-14 22-70 22-84 0Z"
          className="stroke-dream-400"
          strokeWidth="1.2"
        />
        <circle
          cx="60"
          cy="60"
          r="18"
          className="stroke-dream-400"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M72 60 66 70.4 54 70.4 48 60 54 49.6 66 49.6Z"
          className="stroke-absurd"
          strokeWidth="1.2"
        />
        <circle cx="60" cy="60" r="4.5" className="fill-absurd" />
        <path
          d="M60 24v-8M60 96v8M26 42l-6-4M94 42l6-4"
          className="stroke-mist-500"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  )
}

function CompassSigil() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" className="h-14 w-14 sm:h-16 sm:w-16">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M60 26a34 34 0 1 1-26 11"
          className="stroke-dream-400"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
        <path
          d="M28 60 60 53 92 60 60 67Z"
          className="stroke-dream-400"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <path d="M60 26 67 60 60 94 53 60Z" className="stroke-absurd" strokeWidth="1.2" />
        <path d="M60 26 67 60 60 60Z" className="fill-absurd" fillOpacity="0.85" />
        <circle cx="60" cy="60" r="2.6" className="fill-absurd" />
        <path
          d="M36 88h10V78h10V68"
          className="stroke-mist-500"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  )
}

function BookSigil() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" fill="none" className="h-14 w-14 sm:h-16 sm:w-16">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M60 44c-8-6-19-8-29-6v44c10-2 21 0 29 6"
          className="stroke-dream-400"
          strokeWidth="1.2"
        />
        <path
          d="M60 44c8-6 19-8 29-6v44c-10-2-21 0-29 6"
          className="stroke-dream-400"
          strokeWidth="1.2"
        />
        <path d="M60 44v44" className="stroke-absurd" strokeOpacity="0.85" strokeWidth="1.2" />
        <path
          d="M32 48c-7-5-11-11-12-19M31 58c-9-2-16-7-20-15M32 68c-9 1-17-2-23-9"
          className="stroke-mist-300"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M88 48c7-5 11-11 12-19M89 58c9-2 16-7 20-15M88 68c9 1 17-2 23-9"
          className="stroke-mist-300"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  )
}

function DreamArchway() {
  return (
    <svg viewBox="0 0 340 440" aria-hidden="true" className="h-full w-full">
      <defs>
        <clipPath id="dl-arch-clip">
          <path d="M40 432V176a130 130 0 0 1 260 0v256Z" />
        </clipPath>
        <linearGradient id="dl-arch-sky" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--color-dream-600)' }} />
          <stop offset="52%" style={{ stopColor: 'var(--color-dream-500)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-dream-600)' }} />
        </linearGradient>
        <mask id="dl-arch-moon" maskUnits="userSpaceOnUse" x="140" y="80" width="140" height="140">
          <rect x="140" y="80" width="140" height="140" fill="#ffffff" />
          <circle cx="230" cy="132" r="31" fill="#000000" />
        </mask>
      </defs>

      <g clipPath="url(#dl-arch-clip)">
        <rect
          x="0"
          y="0"
          width="340"
          height="440"
          fill="url(#dl-arch-sky)"
          className="opacity-30 dark:opacity-95"
        />

        <g className="fill-ink" opacity="0.6">
          <circle cx="88" cy="104" r="1.4" />
          <circle cx="132" cy="66" r="1" />
          <circle cx="246" cy="70" r="1.2" />
          <circle cx="288" cy="140" r="1" />
          <circle cx="66" cy="206" r="1.2" />
          <circle cx="276" cy="228" r="1" />
          <circle cx="156" cy="126" r="1" />
          <circle cx="206" cy="246" r="1" />
        </g>

        <g className="dl-moon">
          <circle
            cx="212"
            cy="146"
            r="47"
            fill="none"
            className="stroke-absurd"
            strokeOpacity="0.25"
            strokeWidth="1.2"
          />
          <circle cx="212" cy="146" r="32" className="fill-absurd" mask="url(#dl-arch-moon)" />
        </g>

        <g className="dl-cloud-a" opacity="0.5">
          <ellipse cx="88" cy="318" rx="48" ry="11" className="fill-mist-300" opacity="0.3" />
          <ellipse cx="52" cy="310" rx="24" ry="9" className="fill-mist-300" opacity="0.24" />
        </g>
        <g className="dl-cloud-b" opacity="0.45">
          <ellipse cx="252" cy="352" rx="52" ry="10" className="fill-mist-500" opacity="0.28" />
          <ellipse cx="288" cy="344" rx="26" ry="8" className="fill-mist-500" opacity="0.22" />
        </g>

        <path
          d="M40 372h260"
          fill="none"
          className="stroke-mist-500"
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
      </g>

      <g className="dl-eye">
        <ellipse cx="112" cy="200" rx="30" ry="14" className="fill-absurd" opacity="0.08" />
        <path
          d="M74 200c18-25 58-25 76 0-18 25-58 25-76 0Z"
          fill="none"
          className="stroke-ink"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <circle cx="112" cy="196" r="8.5" fill="none" className="stroke-absurd" strokeWidth="1.2" />
        <path d="M108.5 202.5h7L112 211Z" className="fill-absurd" />
      </g>

      <path
        d="M40 432V176a130 130 0 0 1 260 0v256"
        fill="none"
        className="stroke-dream-400"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      <path
        d="M52 432V178a118 118 0 0 1 236 0v254"
        fill="none"
        className="stroke-dream-400"
        strokeOpacity="0.18"
        strokeWidth="1.2"
      />
      <path
        d="M170 24v12"
        fill="none"
        className="stroke-absurd"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <circle cx="170" cy="44" r="3" className="fill-absurd" />
    </svg>
  )
}

function PortalSigil({ kind }: { kind: SigilKind }) {
  if (kind === 'hourglass') return <HourglassSigil />
  if (kind === 'aperture') return <ApertureSigil />
  if (kind === 'compass') return <CompassSigil />
  return <BookSigil />
}

export default function Home({ latest = [] }: { latest?: LifeEntry[] }) {
  const { text, emphasis, author } = siteMetadata.quote
  const [quoteBefore, quoteAfter] = text.split(emphasis)

  const [mode, setMode] = useState<DreamMode>('lucid')
  const stageRef = useRef<HTMLDivElement | null>(null)
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    if (document.documentElement.dataset.dream === 'absurd') setMode('absurd')
  }, [])

  const selectMode = (next: DreamMode) => {
    setMode(next)
    const root = document.documentElement
    if (next === 'absurd') root.dataset.dream = 'absurd'
    else delete root.dataset.dream
  }

  const onRadioKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'ArrowDown'
    ) {
      return
    }
    event.preventDefault()
    const next: DreamMode = mode === 'lucid' ? 'absurd' : 'lucid'
    selectMode(next)
    radioRefs.current[next === 'absurd' ? 1 : 0]?.focus()
  }

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    let frame = 0
    let targetX = 0
    let targetY = 0
    let curX = 0
    let curY = 0

    const tick = () => {
      frame = 0
      const dx = targetX - curX
      const dy = targetY - curY
      curX += dx * 0.14
      curY += dy * 0.14
      stage.style.transform = `perspective(900px) rotateX(${curX.toFixed(
        2
      )}deg) rotateY(${curY.toFixed(2)}deg)`
      if (Math.abs(dx) > 0.04 || Math.abs(dy) > 0.04) {
        frame = requestAnimationFrame(tick)
      }
    }

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const nx = event.clientX / window.innerWidth - 0.5
      const ny = event.clientY / window.innerHeight - 0.5
      targetY = nx * 18
      targetX = -ny * 14
      kick()
    }

    const onLeave = () => {
      targetX = 0
      targetY = 0
      kick()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      if (frame) cancelAnimationFrame(frame)
      stage.style.transform = ''
    }
  }, [])

  const absurd = mode === 'absurd'

  return (
    <div className="overflow-x-clip">
      <SectionContainer>
        <style>{`
        @keyframes dl-float {
          from { transform: translate3d(0, -5px, 0); }
          to { transform: translate3d(0, 7px, 0); }
        }
        @keyframes dl-drift-a {
          from { transform: translate3d(-16px, 0, 0); }
          to { transform: translate3d(18px, 0, 0); }
        }
        @keyframes dl-drift-b {
          from { transform: translate3d(14px, 0, 0); }
          to { transform: translate3d(-18px, 0, 0); }
        }
        @keyframes dl-eye {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -7px, 0); }
        }
        .dl-moon { animation: dl-float 9s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate; }
        .dl-cloud-a { animation: dl-drift-a 26s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate; }
        .dl-cloud-b { animation: dl-drift-b 34s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate; }
        .dl-eye { animation: dl-eye 7.5s cubic-bezier(0.45, 0, 0.55, 1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .dl-moon, .dl-cloud-a, .dl-cloud-b, .dl-eye { animation: none; }
        }
      `}</style>

        <section className="relative -mt-16 pt-28 pb-20 sm:pt-32 sm:pb-28">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className="absolute -top-32 left-1/2 h-[560px] w-[min(1180px,160vw)] -translate-x-1/2 rounded-full opacity-25 transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] dark:opacity-60"
              style={{
                background:
                  'radial-gradient(50% 50% at 50% 50%, var(--color-dream-500) 0%, transparent 72%)',
              }}
            />
            <div
              className={`absolute -top-10 left-[62%] h-[320px] w-[320px] -translate-x-1/2 rounded-full transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                absurd ? 'opacity-20 dark:opacity-65' : 'opacity-10 dark:opacity-25'
              }`}
              style={{
                background:
                  'radial-gradient(circle at center, var(--color-absurd) 0%, transparent 70%)',
              }}
            />
          </div>

          <div className="relative mx-auto max-w-4xl text-center">
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2"
            >
              <div
                ref={stageRef}
                className="dl-stage h-[300px] w-[232px] will-change-transform sm:h-[430px] sm:w-[332px]"
                style={{ transformOrigin: '50% 62%' }}
              >
                <DreamArchway />
              </div>
            </div>

            <h1 className="relative z-10 pt-[204px] font-serif text-[clamp(2.8rem,7.2vw,5.8rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance sm:pt-[272px]">
              <span className="text-ink">把日子过成</span>
              <span className="ghost relative inline-block align-baseline" data-ghost="值得记下">
                <span className="text-dream-600 dark:from-ink dark:via-absurd dark:to-absurd dark:bg-gradient-to-br dark:bg-clip-text dark:text-transparent dark:[text-shadow:0_2px_28px_rgba(4,7,29,0.75)]">
                  值得记下
                </span>
              </span>
              <span className="text-ink">的样子</span>
            </h1>

            <figure className="relative z-10 mx-auto mt-10 max-w-xl sm:mt-12">
              <blockquote className="text-ink/85 font-serif text-[15px] leading-[2] text-balance">
                {quoteBefore}
                <span className="text-dream-600 dark:text-dream-300">{emphasis}</span>
                {quoteAfter}
              </blockquote>
              <figcaption className="text-ink-2 mt-3 text-[13px] tracking-[0.14em] tabular-nums">
                {author}
              </figcaption>
            </figure>

            <div className="relative z-10 mt-10 flex flex-col items-center justify-center gap-5 sm:mt-12 sm:flex-row sm:gap-6">
              <div
                role="radiogroup"
                aria-label="梦境状态"
                className="border-line bg-surface/60 relative grid grid-cols-2 items-center rounded-full border p-1 backdrop-blur-sm"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%_-_0.25rem)] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: absurd ? 'translateX(100%)' : 'translateX(0)',
                    background:
                      'linear-gradient(120deg, var(--color-dream-600), var(--color-dream-400))',
                  }}
                />
                <button
                  type="button"
                  role="radio"
                  aria-checked={!absurd}
                  tabIndex={absurd ? -1 : 0}
                  ref={(el) => {
                    radioRefs.current[0] = el
                  }}
                  onClick={() => selectMode('lucid')}
                  onKeyDown={onRadioKeyDown}
                  className={`focus-visible:outline-absurd relative z-10 rounded-full px-5 py-1.5 text-[13px] font-medium tracking-[0.08em] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    absurd ? 'text-ink-3 hover:text-ink-2' : 'text-white'
                  }`}
                >
                  浅梦
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={absurd}
                  tabIndex={absurd ? 0 : -1}
                  ref={(el) => {
                    radioRefs.current[1] = el
                  }}
                  onClick={() => selectMode('absurd')}
                  onKeyDown={onRadioKeyDown}
                  className={`focus-visible:outline-absurd relative z-10 rounded-full px-5 py-1.5 text-[13px] font-medium tracking-[0.08em] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    absurd ? 'text-white' : 'text-ink-3 hover:text-ink-2'
                  }`}
                >
                  荒诞梦
                </button>
              </div>

              <Link
                href="/life"
                className="group bg-dream-500 hover:bg-dream-400 focus-visible:outline-dream-400 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[15px] font-medium text-white shadow-[0_14px_40px_-14px_rgba(27,77,255,0.95)] transition-[transform,translate,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_22px_54px_-14px_rgba(92,130,255,0.95)] focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                坠入生活流
                <span
                  aria-hidden
                  className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </section>

        <nav aria-label="站点入口" className="relative mt-6 sm:mt-10">
          <h2 className="text-ink font-serif text-[1.5rem] leading-tight">梦境入口</h2>

          <div className="entries mt-7 grid grid-cols-1 items-start gap-5 sm:mt-9 sm:grid-cols-12 sm:gap-6">
            {portals.map((portal) => (
              <Drift
                key={portal.href}
                speed={portal.speed}
                className={`${portal.span} ${portal.offset} will-change-transform`}
              >
                <Link
                  href={portal.href}
                  className={`entry ink-host group border-dream-400/25 bg-surface/65 hover:border-dream-400/60 hover:bg-surface focus-visible:outline-dream-400 relative block overflow-hidden border p-6 transition-[transform,translate,rotate,border-color,background-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 sm:p-7 ${portal.shape} ${portal.tilt}`}
                >
                  <span aria-hidden className="ink-blob" />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(120% 100% at 82% 0%, rgba(92,130,255,0.16) 0%, transparent 62%)',
                    }}
                  />

                  <span className={`relative z-10 flex ${portal.align}`}>
                    <span className="inline-block">
                      <PortalSigil kind={portal.sigil} />
                    </span>
                  </span>

                  <span className="text-ink relative z-10 mt-6 block font-serif text-[1.5rem] leading-tight">
                    {portal.title}
                  </span>
                  <span className="text-ink-2 relative z-10 mt-2 block max-w-[32rem] text-[15px] leading-[1.9]">
                    {portal.desc}
                  </span>
                </Link>
              </Drift>
            ))}
          </div>
        </nav>

        <section className="mt-20 sm:mt-28" aria-label="最近的记录">
          <div className="border-line flex items-baseline justify-between gap-6 border-b pb-3">
            <h2 className="text-ink font-serif text-[1.5rem] leading-tight">最近记下</h2>
            <Link
              href="/life"
              className="text-ink-3 hover:text-dream-300 focus-visible:outline-dream-400 shrink-0 text-[13px] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              全部 →
            </Link>
          </div>

          {latest.length > 0 ? (
            <div className="mt-2">
              <RecentEntries latest={latest} />
            </div>
          ) : (
            <p className="text-ink-3 py-10 text-[15px]">还没有记录，从今天开始。</p>
          )}
        </section>
      </SectionContainer>
    </div>
  )
}
