import { SearchX } from 'lucide-react'
import { Link } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { SongSearchResultCard } from '@/features/song-search/SongSearchResultCard'
import { useSongSearch } from '@/features/song-search/useSongSearch'

const SKELETON_COUNT = 3

interface SongSearchResultsProps {
  query: string
}

export function SongSearchResults({ query }: SongSearchResultsProps) {
  const { data: results, isPending, isError, refetch } = useSongSearch(query)

  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-4">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-64 rounded-xl" />
        ))}
      </div>
    )
  }
  if (results.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={`‘${query}’에 맞는 찬양이 없습니다`}
        description="아직 등록되지 않은 찬양일 수 있습니다. 가사 검색은 지원하지 않으니 제목, 아티스트, 주제로 찾아보세요."
        action={
          <Button asChild variant="outline">
            <Link to={ROUTES.CATEGORIES}>주제별 탐색</Link>
          </Button>
        }
      />
    )
  }

  return (
    <section aria-labelledby="song-results-title">
      <p role="status" className="sr-only">
        {query} 검색 결과 {results.length}곡
      </p>
      <h2 id="song-results-title" className="text-xl font-semibold">
        찬양 {results.length}곡
      </h2>
      <ul className="mt-4 space-y-4">
        {results.map((result) => (
          <li key={result.song.id}>
            <SongSearchResultCard result={result} />
          </li>
        ))}
      </ul>
    </section>
  )
}
