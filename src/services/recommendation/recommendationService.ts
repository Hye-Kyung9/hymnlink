import { songRepository } from '@/data/repositories/songRepository'
import { rankSongs } from '@/services/recommendation/recommendationEngine'
import type { RecommendationRequest, SongRecommendation } from '@/types/recommendation.types'

const MAX_RECOMMENDATIONS = 10

/** 화면은 이 함수만 사용한다. AI 추천을 도입할 때는 이 안의 구현만 바꾼다. */
export async function getSongRecommendations(
  request: RecommendationRequest,
): Promise<SongRecommendation[]> {
  const songs = await songRepository.findAll()
  return rankSongs(songs, request).slice(0, MAX_RECOMMENDATIONS)
}
