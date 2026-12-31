import { SearchX } from 'lucide-react'
import { Link } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { useArtistSearch } from '@/features/recordings/useRecordings'
import { SongSearchResultCard } from '@/features/song-search/SongSearchResultCard'
import { useSongSearch } from '@/hooks/useSongSearch'

const SKELETON_COUNT = 3

interface SongSearchResultsProps {
  query: string
}

export function SongSearchResults({ query }: SongSearchResultsProps) {
  const { data: results, isPending, isError, refetch } = useSongSearch(query)
  const { data: artists = [] } = useArtistSearch(query)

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
    // 아티스트를 찾았으면 위에 그 아티스트의 찬양이 있다.
    if (artists.length > 0) return null
    return (
      <EmptyState
        icon={SearchX}
        title={`등록된 찬양 중에는 ‘${query}’에 맞는 곡이 없습니다`}
        description="아래에서 YouTube 영상을 찾거나, 제목, 아티스트, 주제를 바꿔 검색해 보세요."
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
