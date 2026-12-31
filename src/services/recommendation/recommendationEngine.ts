import { findClosestReference, findDirectLink } from '@/services/recommendation/bibleSongMapper'
import {
  findKeywordsInText,
  matchKeywords,
  type KeywordMatch,
} from '@/services/recommendation/keywordMatcher'
import { matchThemes } from '@/services/recommendation/themeMatcher'
import type { RecommendationRequest, SongRecommendation } from '@/types/recommendation.types'
import type { Song } from '@/types/song.types'
import { formatReference } from '@/utils/formatReference'
import { getParticle } from '@/utils/particle'

/** 합계 100점. 직접 연결된 찬양이 항상 계산된 추천보다 앞에 온다. */
const SCORE_WEIGHTS = { DIRECT_LINK: 50, THEME: 20, KEYWORD: 20, MESSAGE: 10 }
const MAX_REASON_KEYWORDS = 2
/** 찬양 소개 문장에 늘 나오는 말이라 메시지가 같다는 근거가 되지 못한다. */
const COMMON_SUMMARY_WORDS = ['찬송', '찬양', '노래']

function toRatio(matchedCount: number, totalCount: number) {
  return totalCount === 0 ? 0 : matchedCount / totalCount
}

function toTerms(matches: KeywordMatch[]) {
  return [...new Set(matches.map(({ sharedTerm }) => sharedTerm))]
}

/** 직접 연결이 없는 찬양의 추천 이유. 실제로 겹친 키워드와 구절만 근거로 든다. */
function toRuleReason(
  { label }: RecommendationRequest,
  song: Song,
  songTerms: string[],
  closest: ReturnType<typeof findClosestReference>,
) {
  const isInSong = songTerms.length > 0 || !closest
  const terms = (isInSong ? songTerms : toTerms(closest.keywordMatches)).slice(
    0,
    MAX_REASON_KEYWORDS,
  )
  const quoted = terms.map((term) => `‘${term}’`).join(', ')

  if (isInSong) {
    const particle = getParticle(terms.at(-1) ?? '', '이/가')
    return `${label}에 담긴 ${quoted}${particle} 이 찬양에도 이어집니다. ${song.summary}`
  }

  const reference = formatReference(closest.reference)
  const particle = getParticle(reference, '과/와')
  return `${label}처럼 ${quoted}의 메시지를 담은 ${reference}${particle} 연결된 찬양입니다. ${song.summary}`
}

function evaluateSong(song: Song, request: RecommendationRequest): SongRecommendation | null {
  const directLink = findDirectLink(song, request.referenceIds)
  const closest = findClosestReference(song, request)

  const matchedThemes = matchThemes(request.themes, song.themes)
  const messageMatches = findKeywordsInText(
    request.keywords.filter((keyword) => !COMMON_SUMMARY_WORDS.includes(keyword)),
    song.summary,
  ).map((keyword) => ({ keyword, sharedTerm: keyword }))
  const songMatches = [...messageMatches, ...matchKeywords(request.keywords, song.keywords)]
  const allMatches = [...songMatches, ...(closest?.keywordMatches ?? [])]
  const matchedKeywordCount = new Set(allMatches.map(({ keyword }) => keyword)).size

  // 주제 이름만 같은 찬양은 추천하지 않는다. 구체적인 내용(키워드)도 함께 겹쳐야 한다.
  if (!directLink && (matchedThemes.length === 0 || matchedKeywordCount === 0)) return null

  const score =
    (directLink ? SCORE_WEIGHTS.DIRECT_LINK : 0) +
    SCORE_WEIGHTS.THEME * toRatio(matchedThemes.length, request.themes.length) +
    SCORE_WEIGHTS.KEYWORD * toRatio(matchedKeywordCount, request.keywords.length) +
    SCORE_WEIGHTS.MESSAGE * toRatio(messageMatches.length, request.keywords.length)

  return {
    song,
    score,
    source: directLink?.source ?? 'rule',
    reason: directLink?.reason ?? toRuleReason(request, song, toTerms(songMatches), closest),
    closestReference: directLink ?? closest?.reference ?? null,
    matchedThemes,
    matchedKeywords: toTerms(allMatches),
  }
}

/** 말씀과 관련 있는 찬양을 점수가 높은 순서로 반환한다. 근거 데이터가 부족한 찬양은 추천하지 않는다. */
export function rankSongs(songs: Song[], request: RecommendationRequest): SongRecommendation[] {
  return songs
    .filter(({ recommendationStatus }) => recommendationStatus === 'ready')
    .flatMap((song) => evaluateSong(song, request) ?? [])
    .toSorted((a, b) => b.score - a.score || a.song.title.localeCompare(b.song.title, 'ko'))
}
