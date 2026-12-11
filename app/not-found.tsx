import Link from 'next/link'
import SectionContainer from '@/components/SectionContainer'

export default function NotFound() {
  return (
    <SectionContainer>
      <div className="flex min-h-[78vh] flex-col items-center justify-center py-20 text-center sm:py-28">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 240"
          fill="none"
          className="h-[176px] w-auto sm:h-[218px]"
        >
          {/* 蚀中的酸月 */}
          <circle cx="160" cy="134" r="62" fillOpacity="0.08" className="fill-absurd" />
          <circle
            cx="160"
            cy="134"
            r="62"
            strokeWidth="1.2"
            strokeOpacity="0.8"
            className="stroke-absurd"
          />
          <circle
            cx="146"
            cy="120"
            r="62"
            strokeWidth="1.2"
            strokeOpacity="0.32"
            strokeDasharray="4 7"
            className="stroke-absurd"
          />
          <circle cx="160" cy="134" r="2.2" className="fill-absurd" />

          {/* 断裂的拱门 */}
          <path
            d="M40 224V120A120 120 0 0 1 104 14"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.9"
            className="stroke-dream-400"
          />
          <path
            d="M202 8A120 120 0 0 1 280 120V224"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.9"
            className="stroke-dream-400"
          />

          {/* 崩落的两块碎片 */}
          <path
            d="M124 46l12-13 4 21Z"
            strokeWidth="1.2"
            strokeLinejoin="round"
            strokeOpacity="0.7"
            className="stroke-absurd"
          />
          <path
            d="M178 34l11-12 5 18Z"
            strokeWidth="1.2"
            strokeLinejoin="round"
            strokeOpacity="0.7"
            className="stroke-absurd"
          />

          {/* 地平线 */}
          <path d="M24 224h272" strokeWidth="1" strokeOpacity="0.8" className="stroke-line" />
        </svg>

        <p
          aria-hidden="true"
          className="ghost text-ink relative mt-6 font-serif text-[clamp(4.5rem,16vw,9rem)] leading-none font-medium tracking-[-0.03em]"
          data-ghost="404"
        >
          404
        </p>

        <h1 className="text-ink mt-8 font-serif text-[1.5rem] leading-[1.4]">坠入未显影的梦</h1>

        <p className="text-ink-2 mt-5 max-w-md text-[15px] leading-[1.95]">
          这页梦境尚未显影，或者已经被醒来的风吹散了。
        </p>

        <Link
          href="/"
          className="group bg-dream-600 hover:bg-dream-500 focus-visible:ring-dream-400 focus-visible:ring-offset-paper mt-12 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-[15px] text-white transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none"
        >
          回到清醒梦
          <span
            aria-hidden="true"
            className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>
    </SectionContainer>
  )
}
