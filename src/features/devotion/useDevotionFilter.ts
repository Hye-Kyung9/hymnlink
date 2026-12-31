import { useSearchParams } from 'react-router'

import type { DevotionFilter } from '@/services/devotion/devotionService'
import { SEARCH_PARAMS } from '@/utils/paths'

/** 검색 조건을 주소에 담아, 묵상을 열었다가 돌아와도 같은 목록이 보이게 한다. */
export function useDevotionFilter() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get(SEARCH_PARAMS.STATUS)
  const filter: DevotionFilter = {
    query: searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? '',
    status: status === 'draft' || status === 'completed' ? status : null,
  }

  const changeFilter = (changes: Partial<DevotionFilter>) => {
    const next = { ...filter, ...changes }
    setSearchParams(
      {
        ...(next.query && { [SEARCH_PARAMS.QUERY]: next.query }),
        ...(next.status && { [SEARCH_PARAMS.STATUS]: next.status }),
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return { filter, changeFilter }
}
