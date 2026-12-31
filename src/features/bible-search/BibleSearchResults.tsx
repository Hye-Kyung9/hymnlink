import { SearchX } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'

import { VerseMatches } from '@/components/bible/VerseMatches'
import { VerseText } from '@/components/bible/VerseText'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import type { BibleBook } from '@/constants/bibleBooks'
import { ChapterGrid } from '@/components/bible/ChapterGrid'
import { PassagePanel } from '@/features/bible-search/PassagePanel'
import { PassagePicker } from '@/features/bible-search/PassagePicker'
import {
  RecommendedSongs,
  RecommendedSongsSkeleton,
} from '@/features/bible-search/RecommendedSongs'
import { useBibleSearch } from '@/features/bible-search/useBibleSearch'
import type { VersesResult } from '@/services/bible/bibleSearchService'
import type { BibleReference, BibleVerse } from '@/types/bible.types'
import { formatChapter, formatReference } from '@/utils/formatReference'
import { toChapterPath } from '@/utils/paths'

const PASTED_TEXT_LABEL = '입력한 본문'
const MAX_PREVIEW_VERSES = 10

interface BibleSearchResultsProps {
  query: string
  selectedPassageId: string | null
}

export function BibleSearchResults({ query, selectedPassageId }: BibleSearchResultsProps) {
  const { data: result, isPending, isError, refetch } = useBibleSearch(query)

  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (isPending) {
    return <ResultLayout passage={<PassageSkeleton />} songs={<RecommendedSongsSkeleton />} />
  }

  switch (result.status) {
    case 'found':
      return (
        <FoundPassages
          query={query}
          passages={result.passages}
          isTextQuery={result.isTextQuery}
          selectedPassageId={selectedPassageId}
        />
      )
    case 'analyzed': {
      const { text, themes, keywords } = result
      return (
        <ResultLayout
          passage={
            <PassagePanel
              title={PASTED_TEXT_LABEL}
              text={text}
              summary="성경 본문과 일치하는 구절이 없어, 본문에 나온 단어로 주제를 추정했습니다."
              themes={themes}
              keywords={keywords}
            />
          }
          songs={
            <RecommendedSongs
              request={{ referenceId: null, label: PASTED_TEXT_LABEL, themes, keywords }}
            />
          }
        />
      )
    }
    case 'verses':
      return <UnlistedVerses result={result} />
    case 'book':
      return <BookResult book={result.book} />
    case 'matches':
      return <VerseMatches key={query} query={query} />
    case 'invalid':
      return (
        <EmptyState
          icon={SearchX}
          title={result.message}
          description="장과 절을 다시 확인해 주세요."
        />
      )
    case 'empty':
      return (
        <EmptyState
          icon={SearchX}
          title="맞는 말씀을 찾지 못했습니다"
          description="‘시편 23편’처럼 구절을 입력하거나, ‘염려’, ‘광야’처럼 본문의 핵심 단어로 검색해 보세요."
        />
      )
  }
}

interface FoundPassagesProps {
  query: string
  passages: BibleReference[]
  isTextQuery: boolean
  selectedPassageId: string | null
}

function FoundPassages({ query, passages, isTextQuery, selectedPassageId }: FoundPassagesProps) {
  const selected = passages.find(({ id }) => id === selectedPassageId) ?? passages[0]
  if (!selected) return null

  const label = formatReference(selected)
  const { id, bookId, bookName, chapter, verseStart, text, summary, themes, keywords } = selected

  return (
    <div className="space-y-8">
      {passages.length > 1 && (
        <PassagePicker query={query} passages={passages} selectedId={selected.id} />
      )}
      <ResultLayout
        passage={
          <PassagePanel
            title={label}
            text={text}
            summary={summary}
            themes={themes}
            keywords={keywords}
            chapterLink={toChapterLink(bookId, bookName, chapter, verseStart)}
          />
        }
        songs={<RecommendedSongs request={{ referenceId: id, label, themes, keywords }} />}
      />
      {isTextQuery && (
        <div className="border-t pt-10">
          <VerseMatches key={query} query={query} />
        </div>
      )}
    </div>
  )
}

interface UnlistedVersesProps {
  result: VersesResult
}

/** 추천 메타데이터가 없는 구절. 본문을 보여 주고, 추천 기준이 무엇인지 밝힌다. */
function UnlistedVerses({ result }: UnlistedVersesProps) {
  const { label, verses, themes, keywords, basis } = result
  const [first] = verses
  if (!first) return null

  const summary = basis
    ? `겹치는 구절인 ${formatReference(basis)}의 주제를 기준으로 찬양을 찾았습니다.`
    : themes.length > 0
      ? '아직 사람이 정리한 주제가 없어, 본문에 나온 단어로 주제를 추정했습니다.'
      : '아직 사람이 정리한 주제가 없고, 본문의 단어만으로는 주제를 추정하기 어렵습니다.'

  return (
    <ResultLayout
      passage={
        <PassagePanel
          title={label}
          text={<VersePreview verses={verses} />}
          summary={summary}
          themes={themes}
          keywords={keywords}
          chapterLink={toChapterLink(first.bookId, first.bookName, first.chapter, first.verse)}
        />
      }
      songs={
        <RecommendedSongs request={{ referenceId: basis?.id ?? null, label, themes, keywords }} />
      }
    />
  )
}

/** 여러 절이면 절 번호를 붙이고, 길면 앞부분만 보여 준다. */
function VersePreview({ verses }: { verses: BibleVerse[] }) {
  const hiddenCount = verses.length - MAX_PREVIEW_VERSES
  return (
    <>
      {verses.slice(0, MAX_PREVIEW_VERSES).map((verse) => (
        <Fragment key={verse.verse}>
          {verses.length > 1 && (
            <sup className="mr-1 font-sans text-xs font-semibold text-sage">{verse.verse}</sup>
          )}
          <VerseText verse={verse} />{' '}
        </Fragment>
      ))}
      {hiddenCount > 0 && (
        <span className="font-sans text-sm text-muted-foreground">… 외 {hiddenCount}절</span>
      )}
    </>
  )
}

function BookResult({ book }: { book: BibleBook }) {
  return (
    <section aria-labelledby="book-result-title">
      <h2 id="book-result-title" className="text-xl font-semibold">
        {book.name}
      </h2>
      <p className="mt-1 mb-4 text-muted-foreground">
        장을 골라 본문을 읽고, 구절에 어울리는 찬양을 찾아보세요.
      </p>
      <ChapterGrid book={book} />
    </section>
  )
}

/** 장의 처음부터 읽을 때는 특정 절을 가리키지 않는다. */
function toChapterLink(bookId: string, bookName: string, chapter: number, verse: number) {
  return {
    label: formatChapter(bookName, chapter),
    to: toChapterPath(bookId, chapter, verse > 1 ? verse : undefined),
  }
}

interface ResultLayoutProps {
  passage: ReactNode
  songs: ReactNode
}

function ResultLayout({ passage, songs }: ResultLayoutProps) {
  return (
    <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
      <div className="lg:sticky lg:top-24 lg:self-start">{passage}</div>
      <div className="min-w-0">{songs}</div>
    </div>
  )
}

function PassageSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-40" />
      <Skeleton className="h-6 w-48" />
    </div>
  )
}
