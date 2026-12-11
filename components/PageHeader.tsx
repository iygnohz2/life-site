import type { ReactNode } from 'react'
import SectionContainer from './SectionContainer'

type PageHeaderProps = {
  /**
   * 保留该参数仅为兼容既有调用方。
   * 全大写小标签已被移除，标题直接以纪念碑式的衬线大字开场。
   */
  eyebrow?: string
  title: string
  desc: string
  children?: ReactNode
}

export default function PageHeader({ title, desc, children }: PageHeaderProps) {
  return (
    <SectionContainer>
      <div className="relative pt-10 pb-12 sm:pt-16 sm:pb-16">
        <header>
          <h1
            className="ghost text-ink relative font-serif text-[clamp(2.2rem,5.2vw,3.6rem)] leading-[1.16] font-medium tracking-[-0.015em] text-balance"
            data-ghost={title}
          >
            {title}
          </h1>

          {/* 超现实地平线：1px 渐隐细线，一颗 4px 的酸月轨道点悬在起点 */}
          <div
            aria-hidden="true"
            className="from-dream-500 via-line relative mt-8 h-px w-full max-w-2xl bg-linear-to-r to-transparent"
          >
            <span className="bg-absurd absolute top-1/2 left-0 size-1 -translate-y-1/2 rounded-full" />
          </div>

          <p className="text-ink-2 mt-7 max-w-2xl text-[15px] leading-[1.95]">{desc}</p>
        </header>

        {children ? <div className="mt-12 sm:mt-16">{children}</div> : null}
      </div>
    </SectionContainer>
  )
}
