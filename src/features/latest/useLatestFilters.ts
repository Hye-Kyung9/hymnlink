import { useSearchParams } from 'react-router'

import { SEARCH_PARAMS } from '@/utils/paths'

/** 한 번에 펼치는 영상 수. 2열과 3열 모두에서 줄이 꽉 찬다. */
const PAGE_SIZE = 12
const YOUTUBE_SOURCE = 'youtube'

interface LatestFilters {
  teamId: string | null
  query: string
  /** YouTube 전체에서 찾은 결과를 보고 있는지 */
  isYoutubeSearch: boolean
  visibleCount: number
}

/** 고른 팀, 검색어, 펼친 개수를 주소에 남겨 뒤로 가기와 공유에서도 같은 목록이 보이게 한다. */
export function useLatestFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? ''

  const filters: LatestFilters = {
    teamId: searchParams.get(SEARCH_PARAMS.TEAM),
    query,
    isYoutubeSearch: query !== '' && searchParams.get(SEARCH_PARAMS.SOURCE) === YOUTUBE_SOURCE,
    visibleCount: Math.max(PAGE_SIZE, Number(searchParams.get(SEARCH_PARAMS.COUNT)) || 0),
  }

  const update = (changes: Partial<LatestFilters>, replace: boolean) => {
    // 조건이 바뀌면 목록도 처음부터 다시 보여 준다.
    const next = { ...filters, visibleCount: PAGE_SIZE, ...changes }
    const params = new URLSearchParams()
    if (next.teamId) params.set(SEARCH_PARAMS.TEAM, next.teamId)
    if (next.query) params.set(SEARCH_PARAMS.QUERY, next.query)
    if (next.query && next.isYoutubeSearch) params.set(SEARCH_PARAMS.SOURCE, YOUTUBE_SOURCE)
    if (next.visibleCount > PAGE_SIZE) params.set(SEARCH_PARAMS.COUNT, String(next.visibleCount))
    setSearchParams(params, { replace, preventScrollReset: true })
  }

  return {
    ...filters,
    // 팀을 바꾸면 불러온 영상부터 찾는다. YouTube 검색은 다시 눌렀을 때만 한다.
    selectTeam: (teamId: string | null) => update({ teamId, isYoutubeSearch: false }, false),
    filterByQuery: (nextQuery: string) =>
      update({ query: nextQuery, isYoutubeSearch: false }, true),
    searchYoutube: (nextQuery: string) =>
      update({ query: nextQuery, isYoutubeSearch: true }, false),
    showMore: () => update({ visibleCount: filters.visibleCount + PAGE_SIZE }, true),
  }
}
