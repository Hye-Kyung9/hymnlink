import { matchKeywords, type KeywordMatch } from '@/services/recommendation/keywordMatcher'
import { matchThemes } from '@/services/recommendation/themeMatcher'
import type { RecommendationRequest } from '@/types/recommendation.types'
import type { LinkedBibleReference, Song } from '@/types/song.types'

/** 검색한 범위에 든 구절과 찬양이 직접 연결되어 있으면 그 연결을 반환한다. */
export function findDirectLink(song: Song, referenceIds: string[]) {
  return song.bibleReferences.find(({ id }) => referenceIds.includes(id)) ?? null
}

/**
 * 찬양에 연결된 구절 중 검색한 말씀과 키워드, 주제가 가장 많이 겹치는 구절을 찾는다.
 * 검색한 구절 자신은 모든 키워드가 겹치는 것이 당연해 근거가 되지 못하므로 제외한다.
 */
export function findClosestReference(
  song: Song,
  { referenceIds, keywords, themes }: RecommendationRequest,
): { reference: LinkedBibleReference; keywordMatches: KeywordMatch[] } | null {
  const [closest] = song.bibleReferences
    .filter(({ id }) => !referenceIds.includes(id))
    .map((reference) => ({
      reference,
      keywordMatches: matchKeywords(keywords, reference.keywords),
      themeCount: matchThemes(themes, reference.themes).length,
    }))
    .toSorted(
      (a, b) => b.keywordMatches.length - a.keywordMatches.length || b.themeCount - a.themeCount,
    )

  return closest ?? null
}
