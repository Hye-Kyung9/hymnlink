import { useSearchParams } from 'react-router'

import { SEARCH_PARAMS } from '@/utils/paths'

const ALL = 'all'

/** 고른 아티스트를 주소에 남겨 영상을 보고 돌아와도 같은 목록이 보이게 한다. */
export function useVersionFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const update = (key: string, value: string | null) => {
    setSearchParams(
      (params) => {
        if (value === null) params.delete(key)
        else params.set(key, value)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return {
    artistId: searchParams.get(SEARCH_PARAMS.ARTIST),
    isExpanded: searchParams.get(SEARCH_PARAMS.VIEW) === ALL,
    selectArtist: (artistId: string | null) => update(SEARCH_PARAMS.ARTIST, artistId),
    expand: () => update(SEARCH_PARAMS.VIEW, ALL),
  }
}
