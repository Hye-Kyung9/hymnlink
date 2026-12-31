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
import { MatchedVideos } from '@/features/youtube/MatchedVideos'
import type { VersesResult } from '@/services/bible/bibleSearchService'
import type { VerseRange } from '@/services/youtube/videoVerseMatcher'
import type { BibleReference, BibleVerse } from '@/types/bible.types'
import type { RecommendationRequest } from '@/types/recommendation.types'
import { formatChapter, formatReference } from '@/utils/formatReference'
import { getParticle } from '@/utils/particle'
import { toChapterPath } from '@/utils/paths'

const PASTED_TEXT_LABEL = '입력한 본문'
const MAX_CHAPTER_PREVIEW_VERSES = 10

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
              request={{ referenceIds: [], label: PASTED_TEXT_LABEL, themes, keywords }}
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
  const { id, bookId, bookName, chapter, verseStart, verseEnd, text, summary, themes, keywords } =
    selected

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
            chapterLink={toChapterLink(bookId, bookName, chapter, verseStart, verseEnd)}
          />
        }
        songs={
          <SongsAndVideos
            request={{ referenceIds: [id], label, themes, keywords }}
            range={{ bookId, chapter, verseStart, verseEnd }}
          />
        }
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

function getVersesSummary({ bases, themes }: VersesResult) {
  if (bases.length > 0) {
    return `${bases.map(formatReference).join(', ')}의 주제와 검색한 절의 내용을 기준으로 찬양을 찾았습니다.`
  }
  return themes.length > 0
    ? '아직 사람이 정리한 주제가 없어, 본문에 나온 단어로 주제를 추정했습니다.'
    : '아직 사람이 정리한 주제가 없고, 본문의 단어만으로는 주제를 추정하기 어렵습니다.'
}

/** 등록된 구절과 범위가 다른 구절. 요청한 절을 보여 주고, 추천 기준이 무엇인지 밝힌다. */
function UnlistedVerses({ result }: UnlistedVersesProps) {
  const { label, verses, themes, keywords, bases, isWholeChapter, notice } = result
  const [first, last] = [verses[0], verses.at(-1)]
  if (!first || !last) return null
  const { bookId, bookName, chapter } = first

  return (
    <ResultLayout
      passage={
        <PassagePanel
          title={label}
          notice={notice}
          text={
            <VersePreview
              verses={verses}
              maxVerses={isWholeChapter ? MAX_CHAPTER_PREVIEW_VERSES : verses.length}
            />
          }
          summary={getVersesSummary(result)}
          themes={themes}
          keywords={keywords}
          chapterLink={toChapterLink(
            bookId,
            bookName,
            chapter,
            first.verse,
            isWholeChapter ? undefined : last.verse,
          )}
        />
      }
      songs={
        <SongsAndVideos
          request={{ referenceIds: bases.map(({ id }) => id), label, themes, keywords }}
          range={{ bookId, chapter, verseStart: first.verse, verseEnd: last.verse }}
        />
      }
    />
  )
}

interface SongsAndVideosProps {
  request: RecommendationRequest
  range: VerseRange
}

/** 등록된 찬양을 먼저 추천하고, 이어서 YouTube에서 같은 말씀의 찬양을 찾는다. */
function SongsAndVideos({ request, range }: SongsAndVideosProps) {
  return (
    <div className="space-y-12">
      <RecommendedSongs request={request} />
      <MatchedVideos
        title="YouTube에서 찾은 찬양"
        description={`영상의 제목과 설명에 ${request.label}${getParticle(request.label, '과/와')} 겹치는 구절이나 같은 표현이 있는 찬양만 보여 줍니다. HymnLink가 자동으로 비교한 결과이며, 공식 채널이 아닌 영상도 있습니다.`}
        buttonLabel="이 말씀의 찬양을 YouTube에서 찾기"
        emptyMessage={`찾은 영상 중에는 ${request.label}${getParticle(request.label, '과/와')} 이어지는 근거가 분명한 찬양이 없습니다.`}
        target={{ range }}
      />
    </div>
  )
}

interface VersePreviewProps {
  verses: BibleVerse[]
  maxVerses: number
}

/** 여러 절이면 절 번호를 붙인다. 장 전체는 길어서 앞부분만 보여 준다. */
function VersePreview({ verses, maxVerses }: VersePreviewProps) {
  const hiddenCount = verses.length - maxVerses
  return (
    <>
      {verses.slice(0, maxVerses).map((verse) => (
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

/** 장 전체를 찾았을 때는 특정 절을 가리키지 않는다. */
function toChapterLink(
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  verseEnd?: number,
) {
  const isFromStart = verse === 1 && verseEnd === undefined
  return {
    label: formatChapter(bookName, chapter),
    to: toChapterPath(bookId, chapter, isFromStart ? undefined : verse, verseEnd),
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
