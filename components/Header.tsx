'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Link from './Link'
import MobileNav from './MobileNav'
import SearchButton from './SearchButton'
import ScatterText from './ScatterText'

const EASE_OUT = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

const Header = () => {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  const navLinks = headerNavLinks.filter((link) => link.href !== '/')

  return (
    <header
      className={[
        'sticky top-0 z-60 w-full border-b transition-colors duration-500',
        EASE_OUT,
        scrolled ? 'border-line bg-paper/80 backdrop-blur-xl' : 'border-transparent bg-transparent',
      ].join(' ')}
    >
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          aria-label={siteMetadata.headerTitle}
          className="group relative inline-flex shrink-0 items-center py-1"
        >
          <ScatterText
            text={siteMetadata.headerTitle}
            direction="h"
            seed={7}
            className="text-ink gap-[0.03em] font-serif text-[19px] leading-none font-medium tracking-[0.02em]"
          />
          <span
            aria-hidden="true"
            className={`bg-absurd/70 pointer-events-none absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 ${EASE_OUT}`}
          />
        </Link>

        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          <nav aria-label="主导航" className="hidden items-center gap-7 sm:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.title}
                  href={link.href}
                  data-active={active}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'ul-grow relative inline-flex items-center text-[13.5px] leading-none tracking-[0.02em] transition-colors duration-300',
                    EASE_OUT,
                    active ? 'text-ink' : 'text-ink-2 hover:text-ink',
                  ].join(' ')}
                >
                  {link.title}
                  <span
                    aria-hidden="true"
                    className={[
                      'bg-absurd pointer-events-none absolute -bottom-[7px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full transition-opacity duration-500',
                      active ? 'opacity-100' : 'opacity-0',
                    ].join(' ')}
                  />
                </Link>
              )
            })}
          </nav>

          <div className="border-line/70 text-ink-3 flex items-center sm:border-l sm:pl-5">
            <SearchButton />
          </div>

          <MobileNav />
        </div>
      </div>
    </header>
  )
}

export default Header
