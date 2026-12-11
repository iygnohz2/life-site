import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import siteMetadata from '@/data/siteMetadata'

export const metadata: Metadata = {
  title: '关于',
}

const facts = [
  { label: '现在', value: '在苏州生活和工作' },
  { label: '喜欢', value: '天马行空、胡言乱语' },
  { label: '不擅长', value: '表达、说话' },
]

export default function AboutPage() {
  return (
    <PageHeader
      eyebrow="ABOUT"
      title="关于这个站点"
      desc="不是作品集，不是简历。只是一块自己的地方，用来放那些不想忘掉的小事。"
    >
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-24">
        <div className="max-w-xl">
          <dl className="hairline">
            {facts.map((f) => (
              <div key={f.label} className="border-line/70 flex items-baseline gap-8 border-b py-5">
                <dt className="text-ink-3 w-16 shrink-0 text-[13px] tracking-[0.18em]">
                  {f.label}
                </dt>
                <dd className="text-ink-2 text-[15px] leading-[1.9]">{f.value}</dd>
              </div>
            ))}
          </dl>

          <p className="text-ink-2 mt-12 text-[15px] leading-[1.95]">
            慢一点，少一点，但留下来的都是真的。
          </p>

          {siteMetadata.email ? (
            <p className="text-ink-3 mt-14 text-[13px] leading-[1.9]">
              想聊天可以写信：
              <a
                href={`mailto:${siteMetadata.email}`}
                className="text-ink-2 decoration-line hover:text-dream-400 underline-offset-4 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:underline"
              >
                {siteMetadata.email}
              </a>
            </p>
          ) : null}
        </div>

        {/* 马格利特式的云与钥匙孔：纯装饰，不参与朗读 */}
        <figure className="relative flex items-start justify-center lg:justify-end lg:pt-1">
          <svg
            aria-hidden="true"
            viewBox="0 0 160 208"
            fill="none"
            className="h-[262px] w-auto sm:h-[318px]"
          >
            {/* 被蚀去的酸月 */}
            <circle
              cx="132"
              cy="26"
              r="14"
              strokeWidth="1.2"
              strokeOpacity="0.75"
              className="stroke-absurd"
            />
            <circle cx="124" cy="21" r="14" fillOpacity="0.12" className="fill-absurd" />
            <circle cx="132" cy="26" r="1.6" className="fill-absurd" />

            {/* 钥匙孔轮廓 */}
            <path
              d="M80 24a34 34 0 0 1 0 68C80 104 90 114 90 138V182a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8V138C70 114 80 104 80 92Z"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-dream-400"
            />

            {/* 悬在孔中的一朵云 */}
            <path
              d="M62 83C55 83 52 76 56 71C52 63 60 56 67 60C70 50 85 49 88 58C97 56 103 64 99 71C104 74 103 82 96 83Z"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-absurd"
            />

            {/* 锚定构图的一小段地平线 */}
            <path d="M34 196h92" strokeWidth="1" strokeOpacity="0.7" className="stroke-line" />
          </svg>
        </figure>
      </div>
    </PageHeader>
  )
}
