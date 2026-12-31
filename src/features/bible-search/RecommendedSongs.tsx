import { Music } from 'lucide-react'
import { Link } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { SongRecommendationCard } from '@/components/song/SongRecommendationCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { useSongRecommendations } from '@/features/bible-search/useSongRecommendations'
import type { RecommendationRequest, SongRecommendation } from '@/types/recommendation.types'

const SKELETON_COUNT = 2

interface RecommendedSongsProps {
  request: RecommendationRequest
}

export function RecommendedSongs({ request }: RecommendedSongsProps) {
  const { data: recommendations, isPending, isError, refetch } = useSongRecommendations(request)

  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (isPending) return <RecommendedSongsSkeleton />
  if (recommendations.length === 0) {
    return (
      <EmptyState
        icon={Music}
        title="어울리는 찬양을 찾지 못했습니다"
        description="근거가 분명한 찬양만 추천합니다. 주제별 탐색에서 비슷한 찬양을 찾아보세요."
        action={
          <Button asChild variant="outline">
            <Link to={ROUTES.CATEGORIES}>주제별 탐색</Link>
          </Button>
        }
      />
    )
  }

  const linked = recommendations.filter(({ source }) => source !== 'rule')
  const similar = recommendations.filter(({ source }) => source === 'rule')

  return (
    <div className="space-y-10">
      <p role="status" className="sr-only">
        {request.label} 추천 찬양 {recommendations.length}곡
      </p>
      <SongGroup
        title="이 말씀과 이어진 찬양"
        description="말씀과 찬양의 내용을 직접 비교해 연결했습니다."
        recommendations={linked}
      />
      <SongGroup
        title="비슷한 메시지의 찬양"
        description="주제와 키워드가 함께 겹치는 찬양입니다."
        recommendations={similar}
      />
    </div>
  )
}

interface SongGroupProps {
  title: string
  description: string
  recommendations: SongRecommendation[]
}

function SongGroup({ title, description, recommendations }: SongGroupProps) {
  if (recommendations.length === 0) return null

  return (
    <section>
      <h2 className="text-xl font-semibold">
        {title}{' '}
        <span className="font-normal text-muted-foreground">{recommendations.length}곡</span>
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <ul className="mt-4 space-y-4">
        {recommendations.map((recommendation) => (
          <li key={recommendation.song.id}>
            <SongRecommendationCard recommendation={recommendation} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function RecommendedSongsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-7 w-52" />
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <Skeleton key={index} className="h-56 rounded-xl" />
      ))}
    </div>
  )
}
