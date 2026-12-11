import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import Bookshelf from '@/components/Bookshelf'
import { getBooks } from '@/lib/books.server'

export const metadata: Metadata = {
  title: '书架',
  description: '书脊的颜色、厚度与高度，记录着每一次阅读留下的体温。',
}

export default function BooksPage() {
  const books = getBooks()

  const finished = books.filter((book) => book.status === 'done').length
  const reading = books.filter((book) => book.status === 'reading').length
  const wishlist = Math.max(books.length - finished - reading, 0)

  return (
    <PageHeader title="书架" desc="读过的、正在读的、还没翻开的，都依次立在同一条光里。">
      <div className="border-line mb-10 flex flex-wrap items-baseline gap-x-7 gap-y-2 border-t border-b py-4 text-[13px] tabular-nums">
        <span className="text-ink">共 {books.length} 本</span>
        <span className="text-ink-3">读完 {finished}</span>
        <span className="text-ink-3">在读 {reading}</span>
        <span className="text-ink-3">想读 {wishlist}</span>
      </div>

      <Bookshelf books={books} />
    </PageHeader>
  )
}
