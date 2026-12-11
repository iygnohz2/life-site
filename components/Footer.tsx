import Link from './Link'
import FooterEgg, { type Memory } from './FooterEgg'
import siteMetadata from '@/data/siteMetadata'
import { allLives } from 'contentlayer/generated'
import type { LifeEntry } from '@/lib/life'

const footerLinks = [
  { title: '生活', href: '/life' },
  { title: '照片', href: '/photos' },
  { title: '留言', href: '/messages' },
  { title: '关于', href: '/about' },
]

const CrescentStar = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="text-absurd h-3 w-3 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9.9 2.1A6 6 0 1 0 13.9 12 6.6 6.6 0 0 1 9.9 2.1Z" />
    <path d="M13 1.9v2.4M11.8 3.1h2.4" />
  </svg>
)

const Footer = () => {
  const year = new Date().getFullYear()

  const memories: Memory[] = (allLives as unknown as LifeEntry[]).map(
    ({ slug, title, date, summary, mood, place }) => ({ slug, title, date, summary, mood, place })
  )

  return (
    <footer className="border-line relative mt-24 border-t">
      <span
        aria-hidden="true"
        className="via-absurd/50 pointer-events-none absolute inset-x-0 -top-px mx-auto h-px w-2/3 bg-gradient-to-r from-transparent to-transparent"
      />

      <div className="mx-auto w-full max-w-5xl px-6 py-14 sm:py-16">
        <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between sm:gap-16">
          <div className="max-w-sm">
            <Link href="/" aria-label={siteMetadata.headerTitle} className="group inline-flex">
              <span className="text-ink group-hover:text-dream-400 font-serif text-[19px] leading-none font-medium tracking-[0.02em] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                {siteMetadata.headerTitle}
              </span>
            </Link>

            <p className="text-ink-2 mt-4 text-[13px] leading-relaxed">
              一场仍在进行的清醒梦。文字睡在纸上，等你把它翻醒。
            </p>

            <p className="text-ink-3 mt-6 flex flex-wrap items-center gap-2 text-[13px]">
              <CrescentStar />
              <span className="tabular-nums">&copy; {year}</span>
              <span className="text-ink-2">{siteMetadata.author}</span>
            </p>
          </div>

          <nav
            aria-label="页脚导航"
            className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] sm:flex-col sm:items-end sm:gap-3"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-ink-2 hover:text-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                {link.title}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-line/60 mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
          <p className="text-ink-3 text-[13px] leading-relaxed">用 Next.js 与一点点失眠写成</p>
          <FooterEgg memories={memories} />
        </div>
      </div>
    </footer>
  )
}

export default Footer
