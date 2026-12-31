import { useQuery } from '@tanstack/react-query'

import { getSongRecommendations } from '@/services/recommendation/recommendationService'
import type { RecommendationRequest } from '@/types/recommendation.types'

export function useSongRecommendations(request: RecommendationRequest) {
  return useQuery({
    queryKey: ['song-recommendations', request],
    queryFn: () => getSongRecommendations(request),
  })
}
