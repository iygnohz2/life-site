import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import PhotoWall from '@/components/PhotoWall'
import { getPhotosByRefs, type Photo } from '@/lib/photos'
import type { LifeEntry } from '@/lib/life'
import { allLives } from 'contentlayer/generated'

export const metadata: Metadata = {
  title: '照片 · DreamLand',
  description: '散落在生活里的光。清醒梦剧场中的影像档案，来自那些年、那些地方。',
}

/**
 * 把照片按年份归档，给页面顶部的摘要条提供干净的统计数字。
 */
function partsOf(photos: Photo[]) {
  const buckets = new Map<string, number>()
  for (const photo of photos) {
    const year = photo.date.slice(0, 4)
    buckets.set(year, (buckets.get(year) ?? 0) + 1)
  }
  return [...buckets.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, count]) => ({ year, count }))
}

export default function PhotosPage() {
  const photoRefs = (allLives as unknown as LifeEntry[])
    .filter((p) => process.env.NODE_ENV !== 'production' || p.draft !== true)
    .flatMap((life) => life.photos ?? [])
  const photos = getPhotosByRefs(photoRefs)
  const parts = partsOf(photos)
  const places = new Set(photos.map((photo) => photo.place).filter(Boolean))
  const first = parts.length ? parts[parts.length - 1].year : null
  const last = parts.length ? parts[0].year : null

  return (
    <PageHeader title="相册" desc="快门按下的那几秒，梦还没来得及醒。这里收着一些被留下来的光。">
      <div className="border-line/60 text-ink-3 mb-7 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b pb-4 text-[13px] tabular-nums">
        <span className="text-ink-2">{photos.length} 张</span>
        <span aria-hidden className="text-ink-3/40">
          ·
        </span>
        <span>{parts.length} 个年份</span>
        {places.size ? (
          <>
            <span aria-hidden className="text-ink-3/40">
              ·
            </span>
            <span>{places.size} 处地方</span>
          </>
        ) : null}
        {first && last ? (
          <>
            <span aria-hidden className="text-ink-3/40">
              ·
            </span>
            <span>{first === last ? first : `${last} 至 ${first}`}</span>
          </>
        ) : null}
      </div>

      <PhotoWall photos={photos} />
    </PageHeader>
  )
}
