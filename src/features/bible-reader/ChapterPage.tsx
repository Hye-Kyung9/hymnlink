import { cn } from 'cn'
import { ChevronLeft, ChevronRight, Music } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'

import { BibleSourceNote } from '@/components/bible/BibleSourceNote'
import { VerseText } from '@/components/bible/VerseText'
import { ErrorState } from '@/components/common/ErrorState'
import { NotFoundPage } from '@/components/common/NotFoundPage'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { BibleBackLink } from '@/features/bible-reader/BibleBackLink'
import { useChapterVerses } from '@/features/bible-reader/useChapterVerses'
import {
  findChapterLocation,
  getAdjacentChapters,
  type ChapterLocation,
} from '@/services/bible/bibleReaderService'
import { formatChapter, formatReference } from '@/utils/formatReference'
import {
  parseVerseHash,
  toBookPath,
  toChapterPath,
  toSearchPath,
  toVerseAnchor,
} from '@/utils/paths'

const SKELETON_COUNT = 8

export function ChapterPage() {
  const { bookId = '', chapter = '' } = useParams()
  const location = findChapterLocation(bookId, chapter)
  if (!location) return <NotFoundPage />

  const label = formatChapter(location.book.name, location.chapter)
  return (
    <>
      <PageHeader
        eyebrow={
          <BibleBackLink
            to={toBookPath(location.book.id)}
            label={`${location.book.name} 장 목록`}
          />
        }
        title={label}
      />
      <div className="page-container pb-20">
        <div className="max-w-3xl">
          <ChapterNav location={location} label="장 이동" />
          <ChapterVerses key={label} location={location} />
          <div className="mt-10 rounded-xl border bg-card p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
            <p className="leading-relaxed">절 번호를 누르면 그 구절에 어울리는 찬양을 찾습니다.</p>
            <Button asChild className="mt-4 shrink-0 sm:mt-0">
              <Link to={toSearchPath(ROUTES.BIBLE_SEARCH, label)}>
                <Music aria-hidden="true" />
                {label} 찬양 찾기
              </Link>
            </Button>
          </div>
          <div className="mt-8">
            <ChapterNav location={location} label="장 이동 (본문 아래)" />
          </div>
          <div className="mt-10 border-t pt-6">
            <BibleSourceNote />
          </div>
        </div>
      </div>
    </>
  )
}

function scrollToElement(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'center' })
}

function ChapterVerses({ location: { book, chapter } }: { location: ChapterLocation }) {
  const { hash } = useLocation()
  const target = parseVerseHash(hash)
  const { data: verses, isPending, isError, refetch } = useChapterVerses(book.id, chapter)

  if (isError) {
    return (
      <div className="mt-8">
        <ErrorState title="성경 본문을 불러오지 못했습니다" onRetry={() => void refetch()} />
      </div>
    )
  }
  if (isPending) {
    return (
      <div aria-busy="true" className="mt-8 space-y-5">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-14" />
        ))}
      </div>
    )
  }

  return (
    <ol className="mt-6">
      {verses.map((verse) => {
        const anchor = toVerseAnchor(verse.verse)
        const isTarget = target !== null && verse.verse >= target.start && verse.verse <= target.end
        const label = formatReference({
          bookName: book.name,
          chapter,
          verseStart: verse.verse,
          verseEnd: verse.verse,
        })
        return (
          <li
            key={verse.verse}
            id={anchor}
            // 본문을 받은 뒤에야 절이 생기므로, 주소가 가리키는 절이 그려질 때 그 자리로 옮긴다.
            ref={verse.verse === target?.start ? scrollToElement : undefined}
            className={cn(
              '-mx-3 flex scroll-mt-24 gap-3 rounded-lg px-3 py-2 sm:gap-4',
              isTarget && 'bg-gold-soft',
            )}
          >
            <Link
              to={toSearchPath(ROUTES.BIBLE_SEARCH, label)}
              aria-label={`${label} 찬양 찾기`}
              className="mt-0.5 flex h-8 min-w-8 shrink-0 items-center justify-center rounded-md text-sm font-semibold text-sage tabular-nums transition-colors hover:bg-sage-soft"
            >
              {verse.verse}
            </Link>
            <p className="font-serif text-lg leading-loose text-primary">
              <VerseText verse={verse} />
            </p>
          </li>
        )
      })}
    </ol>
  )
}

function ChapterNav({ location, label }: { location: ChapterLocation; label: string }) {
  const { previous, next } = getAdjacentChapters(location)

  return (
    <nav aria-label={label} className="flex flex-wrap justify-between gap-2">
      {previous ? (
        <Button asChild variant="outline">
          <Link to={toChapterPath(previous.book.id, previous.chapter)}>
            <ChevronLeft aria-hidden="true" />
            <span className="sr-only">이전 장: </span>
            {formatChapter(previous.book.name, previous.chapter)}
          </Link>
        </Button>
      ) : (
        <span />
      )}
      {next && (
        <Button asChild variant="outline">
          <Link to={toChapterPath(next.book.id, next.chapter)}>
            <span className="sr-only">다음 장: </span>
            {formatChapter(next.book.name, next.chapter)}
            <ChevronRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </nav>
  )
}
