import type { ThemeId } from '@/constants/themes'
import type { LinkedBibleReference, LinkSource, Song } from '@/types/song.types'

/**
 * 추천의 출처.
 * - editor / ai: 말씀과 찬양을 직접 이은 연결 (LinkSource)
 * - rule: 직접 연결은 없고 주제와 키워드가 겹쳐 계산된 추천
 */
export type RecommendationSource = LinkSource | 'rule'

/** 추천의 기준이 되는 말씀 정보. AI 추천으로 바꿔도 이 형태는 유지한다. */
export interface RecommendationRequest {
  /** 검색한 범위와 겹치는 등록 구절. 없으면(직접 입력한 본문 등) 빈 배열 */
  referenceIds: string[]
  /** 추천 이유에 표시할 이름. 예: 시편 23:1-3 */
  label: string
  themes: ThemeId[]
  keywords: string[]
}

export interface SongRecommendation {
  song: Song
  score: number
  source: RecommendationSource
  reason: string
  /** 이 찬양과 연결된 구절 중 검색한 말씀과 가장 가까운 구절 */
  closestReference: LinkedBibleReference | null
  matchedThemes: ThemeId[]
  matchedKeywords: string[]
}
