import { Link } from 'react-router'

import type { BibleBook } from '@/constants/bibleBooks'
import { formatChapter } from '@/utils/formatReference'
import { toChapterPath } from '@/utils/paths'

interface ChapterGridProps {
  book: BibleBook
}

export function ChapterGrid({ book: { id, name, chapterCount } }: ChapterGridProps) {
  return (
    <ul
      aria-label={`${name} 장 목록`}
      className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2"
    >
      {Array.from({ length: chapterCount }, (_, index) => index + 1).map((chapter) => (
        <li key={chapter}>
          <Link
            to={toChapterPath(id, chapter)}
            aria-label={formatChapter(name, chapter)}
            className="flex h-11 items-center justify-center rounded-md border bg-card text-sm tabular-nums transition-colors hover:border-sage hover:bg-sage-soft active:bg-sage-soft/70"
          >
            {chapter}
          </Link>
        </li>
      ))}
    </ul>
  )
}
