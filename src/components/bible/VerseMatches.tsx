import { BookOpen, Music } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'

import { ErrorState } from '@/components/common/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { useVerseSearch } from '@/hooks/useVerseSearch'
import type { BibleVerse } from '@/types/bible.types'
import { formatReference } from '@/utils/formatReference'
import { toChapterPath, toSearchPath } from '@/utils/paths'
import { toHighlightPattern } from '@/utils/searchText'

const PAGE_SIZE = 20
const SKELETON_COUNT = 4

interface VerseMatchesProps {
  query: string
}

/** 성경 전체에서 검색어가 나오는 절. 검색어가 바뀌면 key로 새로 그려 처음부터 보여 준다. */
export function VerseMatches({ query }: VerseMatchesProps) {
  const titleId = useId()
  const [limit, setLimit] = useState(PAGE_SIZE)
  const { data, isPending, isError, isPlaceholderData, refetch } = useVerseSearch(query, limit)

  if (isError) {
    return <ErrorState title="성경 본문을 불러오지 못했습니다" onRetry={() => void refetch()} />
  }
  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-7 w-64" />
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-lg" />
        ))}
      </div>
    )
  }

  const { total, verses } = data
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="text-xl font-semibold">
        성경 본문에서 찾은 구절{' '}
        <span className="font-normal text-muted-foreground">{total.toLocaleString()}절</span>
      </h2>
      <p role="status" className="mt-1 text-sm text-muted-foreground">
        {total === 0
          ? `개역한글 본문에서 ‘${query}’에 맞는 절을 찾지 못했습니다. 다른 표현으로 찾아보세요.`
          : total > verses.length
            ? `‘${query}’ 검색 결과 중 ${verses.length}절을 먼저 보여 드립니다.`
            : `‘${query}’ 검색 결과입니다.`}
      </p>
      <ul className="mt-4 divide-y border-y">
        {verses.map((verse) => (
          <li key={`${verse.bookId}-${verse.chapter}-${verse.verse}`}>
            <VerseMatch verse={verse} query={query} />
          </li>
        ))}
      </ul>
      {total > verses.length && (
        <Button
          variant="outline"
          className="mt-6"
          disabled={isPlaceholderData}
          onClick={() => setLimit(limit + PAGE_SIZE)}
        >
          더 보기
        </Button>
      )}
    </section>
  )
}

interface VerseMatchProps {
  verse: BibleVerse
  query: string
}

function VerseMatch({ verse, query }: VerseMatchProps) {
  const { bookId, bookName, chapter, text } = verse
  const label = formatReference({
    bookName,
    chapter,
    verseStart: verse.verse,
    verseEnd: verse.verse,
  })

  return (
    <div className="py-5">
      <h3 className="font-semibold text-sage">{label}</h3>
      <p className="mt-1.5 font-serif leading-loose text-primary">
        <HighlightedText text={text} query={query} />
      </p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Link
          to={toChapterPath(bookId, chapter, verse.verse)}
          className="flex items-center gap-1.5 rounded-sm py-1 font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <BookOpen className="size-3.5" aria-hidden="true" />
          앞뒤 읽기
          <span className="sr-only">: {label}</span>
        </Link>
        <Link
          to={toSearchPath(ROUTES.BIBLE_SEARCH, label)}
          className="flex items-center gap-1.5 rounded-sm py-1 font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <Music className="size-3.5" aria-hidden="true" />
          찬양 찾기
          <span className="sr-only">: {label}</span>
        </Link>
      </div>
    </div>
  )
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const pattern = toHighlightPattern(query)
  if (!pattern) return text
  // 괄호로 묶은 정규식으로 나누면 홀수 번째가 검색어와 맞은 부분이다.
  return text.split(pattern).map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="rounded-xs bg-gold-soft text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}
