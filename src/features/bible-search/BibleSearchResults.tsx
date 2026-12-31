import { BookOpen, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { PassagePanel } from '@/features/bible-search/PassagePanel'
import { PassagePicker } from '@/features/bible-search/PassagePicker'
import {
  RecommendedSongs,
  RecommendedSongsSkeleton,
} from '@/features/bible-search/RecommendedSongs'
import { useBibleSearch } from '@/features/bible-search/useBibleSearch'
import type { BibleReference } from '@/types/bible.types'
import { formatReference } from '@/utils/formatReference'
import { toSearchPath } from '@/utils/paths'

const PASTED_TEXT_LABEL = '입력한 본문'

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
          notice={result.notice}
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
              summary="등록된 구절과 일치하지 않아, 본문에 나온 단어로 주제를 추정했습니다."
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
    case 'unregistered':
      return <UnregisteredPassage label={result.label} passages={result.sameBookPassages} />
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
  notice: string | null
  selectedPassageId: string | null
}

function FoundPassages({ query, passages, notice, selectedPassageId }: FoundPassagesProps) {
  const selected = passages.find(({ id }) => id === selectedPassageId) ?? passages[0]
  if (!selected) return null

  const label = formatReference(selected)
  const { id, text, summary, themes, keywords } = selected

  return (
    <div className="space-y-8">
      {notice && <p className="rounded-lg bg-gold-soft px-4 py-3 text-sm">{notice}</p>}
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
          />
        }
        songs={<RecommendedSongs request={{ referenceId: id, label, themes, keywords }} />}
      />
    </div>
  )
}

interface UnregisteredPassageProps {
  label: string
  passages: BibleReference[]
}

function UnregisteredPassage({ label, passages }: UnregisteredPassageProps) {
  return (
    <EmptyState
      icon={BookOpen}
      title={`${label} 말씀은 아직 준비 중입니다`}
      description={
        passages.length > 0
          ? '본문을 직접 붙여 넣어 검색하거나, 같은 책의 다른 말씀을 살펴보세요.'
          : '본문을 직접 붙여 넣으면 주제에 맞는 찬양을 찾아드립니다.'
      }
      action={
        passages.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-2">
            {passages.map((passage) => (
              <li key={passage.id}>
                <Button asChild variant="outline" size="sm">
                  <Link to={toSearchPath(ROUTES.BIBLE_SEARCH, formatReference(passage))}>
                    {formatReference(passage)}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        )
      }
    />
  )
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
