import 'css/prism.css'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from '@/components/Link'
import SectionContainer from '@/components/SectionContainer'
import LockGate from '@/components/LockGate'
import DreamNavTitle from '@/components/DreamNavTitle'
import Interactions from '@/components/Interactions'
import { components } from '@/components/MDXComponents'
import PostPhotos from '@/components/PostPhotos'
import { getPhotosByRefs } from '@/lib/photos'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { allLives } from 'contentlayer/generated'
import { sortByDateDesc, longDateTime, MOOD_TONE, KIND_LABEL, type LifeEntry } from '@/lib/life'

type LifeDoc = LifeEntry & { body: { code: string }; toc: unknown }

function getDoc(slug: string) {
  return (allLives as unknown as LifeDoc[]).find((p) => p.slug === slug)
}

export async function generateStaticParams() {
  return (allLives as unknown as LifeEntry[]).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>
}): Promise<Metadata | undefined> {
  const { slug } = await props.params
  const post = getDoc(decodeURI(slug))
  if (!post) return
  const title = post.locked ? '朦胧的梦' : post.title
  const description = post.locked ? '一个被梦之钥守护的梦' : post.summary
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: new Date(post.date.replace(' ', 'T')).toISOString(),
    },
  }
}

export default async function LifePost(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const post = getDoc(decodeURI(slug))
  if (!post) return notFound()

  const sorted = sortByDateDesc(allLives as unknown as LifeEntry[])
  const idx = sorted.findIndex((p) => p.slug === post.slug)
  const prev = sorted[idx + 1]
  const next = sorted[idx - 1]
  const tone = (post.mood && MOOD_TONE[post.mood]) || 'var(--color-ink-3)'
  const locked = post.locked === true
  const photos = post.photos?.length ? getPhotosByRefs(post.photos) : []

  const metas = [
    { label: '心情', value: post.mood },
    { label: '天气', value: post.weather },
    { label: '地点', value: post.place },
  ].filter((m): m is { label: string; value: string } => Boolean(m.value))

  const content = (
    <>
      <h1
        data-ghost={post.title}
        className="ghost text-ink mt-6 font-serif text-[clamp(1.9rem,4.6vw,2.7rem)] leading-[1.3] tracking-[0.005em]"
      >
        {post.title}
      </h1>

      {metas.length ? (
        <div className="hairline mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1.5 py-4 text-[13px]">
          {metas.map((m, i) => (
            <span key={m.label} className="inline-flex items-baseline gap-2">
              {i > 0 ? (
                <span aria-hidden="true" className="text-ink-3/50">
                  ·
                </span>
              ) : null}
              <span className="inline-flex items-baseline gap-1.5">
                <span className="text-ink-3">{m.label}</span>
                <span className="text-ink-2">{m.value}</span>
              </span>
            </span>
          ))}
        </div>
      ) : null}

      <div className="prose prose-neutral dark:prose-invert prose-p:text-[15px] mt-10 max-w-none leading-[2]">
        <MDXLayoutRenderer code={(post as LifeDoc).body.code} components={components} />
      </div>

      <PostPhotos photos={photos} />

      {post.tags?.length ? (
        <div className="hairline mt-12 flex flex-wrap items-baseline gap-x-4 gap-y-2 pt-6">
          {post.tags.map((t) => (
            <span key={t} className="text-ink-3 text-[13px] tracking-[0.02em]">
              #{t}
            </span>
          ))}
        </div>
      ) : null}
    </>
  )

  return (
    <SectionContainer>
      <article className="mx-auto max-w-2xl pt-12 sm:pt-16">
        <Link
          href="/life"
          className="text-ink-3 hover:text-ink group mb-10 inline-flex items-center gap-2 text-[13px] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5"
          >
            ←
          </span>
          生活流
        </Link>

        <div className="text-ink-3 flex flex-wrap items-center gap-3 text-[13px] tabular-nums">
          <time dateTime={post.date.replace(' ', 'T')}>{longDateTime(post.date)}</time>
          {!locked ? (
            <span
              aria-hidden="true"
              className="inline-block h-[5px] w-[5px] rounded-full"
              style={{ background: tone }}
            />
          ) : null}
          <span>{KIND_LABEL[post.kind ?? 'entry'] ?? '记录'}</span>
        </div>

        {locked ? <LockGate>{content}</LockGate> : content}

        <Interactions targetType="diary" targetId={post.slug} />

        <nav className="hairline mt-20 grid gap-px sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/life/${prev.slug}`}
              className="group py-7 pr-4 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <span className="text-ink-3 group-hover:text-dream-400 flex items-center gap-2 text-[13px] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5"
                >
                  ←
                </span>
                更早的梦
              </span>
              <span className="text-ink-2 group-hover:text-dream-400 mt-2 block font-serif text-[15px] leading-snug transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <DreamNavTitle title={prev.title} locked={prev.locked} />
              </span>
            </Link>
          ) : (
            <div aria-hidden="true" className="hidden sm:block" />
          )}

          {next ? (
            <Link href={`/life/${next.slug}`} className="group py-7 sm:pl-4 sm:text-right">
              <span className="text-ink-3 group-hover:text-dream-400 flex items-center gap-2 text-[13px] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:justify-end">
                更新的梦
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
              <span className="text-ink-2 group-hover:text-dream-400 mt-2 block font-serif text-[15px] leading-snug transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <DreamNavTitle title={next.title} locked={next.locked} />
              </span>
            </Link>
          ) : (
            <div aria-hidden="true" className="hidden sm:block" />
          )}
        </nav>
      </article>
    </SectionContainer>
  )
}
