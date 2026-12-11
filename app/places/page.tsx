import type { Metadata } from 'next'
import Link from '@/components/Link'
import PageHeader from '@/components/PageHeader'
import FootprintMap from '@/components/FootprintMap'
import PlaceEntryTitle from '@/components/PlaceEntryTitle'
import Interactions from '@/components/Interactions'
import { allLives } from 'contentlayer/generated'
import { longDate, shortDate, type LifeEntry } from '@/lib/life'
import { getPlaces, type LifeLike, type PlacePoint } from '@/lib/places'

export const metadata: Metadata = {
  title: '足迹',
  description: '把每一次停留钉成一颗星，再用虚线把它们连起来。',
}

function CityCard({ place }: { place: PlacePoint }) {
  return (
    <article className="ink-host group border-line bg-surface/55 hover:border-dream-500/40 hover:bg-surface/75 relative overflow-hidden rounded-[16px] border px-5 py-5 transition-[border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <span aria-hidden className="ink-blob" />

      <div className="relative">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-ink font-serif text-[17px] tracking-[0.02em]">{place.city}</h3>
          <p className="text-ink-3 shrink-0 text-[13px] tabular-nums">{place.visits} 次</p>
        </div>

        <p className="text-ink-2 mt-1 text-[13px] leading-[1.7] tabular-nums">
          最近一次停留 {longDate(place.latest)}
        </p>

        {place.notes.map((note) => (
          <p key={note} className="text-ink-2 mt-3 text-[15px] leading-[1.85] whitespace-pre-line">
            {note}
          </p>
        ))}

        {place.entries.length ? (
          <ul className="mt-4 space-y-2">
            {place.entries.map((entry) => (
              <li key={entry.slug} className="flex items-baseline gap-3">
                <span className="text-ink-3 shrink-0 text-[13px] tabular-nums">
                  {shortDate(entry.date)}
                </span>
                <Link
                  href={`/life/${entry.slug}`}
                  className="group/entry text-ink-2 hover:text-dream-300 min-w-0 flex-1 text-[13px] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <PlaceEntryTitle title={entry.title} locked={entry.locked} />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <Interactions targetType="place" targetId={place.city} className="hairline mt-6 pt-5" />
      </div>
    </article>
  )
}

export default function PlacesPage() {
  const lives = allLives as unknown as LifeEntry[]
  const { points: places, unknown } = getPlaces(lives as LifeLike[])

  const regions: { name: string; items: PlacePoint[] }[] = []
  for (const place of places) {
    const name = place.region ?? '未标注地区'
    const group = regions.find((r) => r.name === name)
    if (group) group.items.push(place)
    else regions.push({ name, items: [place] })
  }

  const totalVisits = places.reduce((sum, place) => sum + place.visits, 0)

  return (
    <PageHeader
      title="足迹"
      desc="城市落成星点，往返连成虚线。这张图只由坐标与时间拼成，没有底图，也没有边界。"
    >
      <section aria-label="足迹星图" className="mx-auto max-w-4xl">
        <FootprintMap points={places} />
      </section>

      <p className="text-ink-3 mt-5 text-[13px] tabular-nums">
        {places.length} 座城市 · {regions.length} 个地区 · {totalVisits} 次记录
      </p>

      {unknown.length ? (
        <p className="text-ink-3 mt-3 text-[13px] leading-relaxed">
          还有 {unknown.join('、')} 没有坐标，在 <code>site-data/places.json</code>{' '}
          里补上经纬度就会出现在图上。
        </p>
      ) : null}

      <div className="mt-14 space-y-12">
        {regions.map((region) => {
          const visits = region.items.reduce((sum, place) => sum + place.visits, 0)
          return (
            <section key={region.name}>
              <header className="border-line flex items-baseline justify-between gap-4 border-b pb-3">
                <h2 className="text-ink font-serif text-[1.5rem] leading-[1.15] tracking-[0.01em]">
                  {region.name}
                </h2>
                <p className="text-ink-3 shrink-0 text-[13px] tabular-nums">
                  {region.items.length} 座城市 · {visits} 次记录
                </p>
              </header>

              <div
                className={
                  region.items.length > 1 ? 'mt-5 grid gap-4 sm:grid-cols-2' : 'mt-5 grid gap-4'
                }
              >
                {region.items.map((place) => (
                  <CityCard key={place.city} place={place} />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </PageHeader>
  )
}
