import { useSearchParams } from 'react-router'

import { VERSION_TYPES } from '@/constants/versions'
import type { VersionType } from '@/types/recording.types'
import { SEARCH_PARAMS } from '@/utils/paths'

const ALL = 'all'

/** 고른 아티스트와 종류를 주소에 남겨 영상을 보고 돌아와도 같은 목록이 보이게 한다. */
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
    versionType:
      VERSION_TYPES.find((type) => type === searchParams.get(SEARCH_PARAMS.VERSION)) ?? null,
    isExpanded: searchParams.get(SEARCH_PARAMS.VIEW) === ALL,
    selectArtist: (artistId: string | null) => update(SEARCH_PARAMS.ARTIST, artistId),
    selectVersionType: (type: VersionType | null) => update(SEARCH_PARAMS.VERSION, type),
    expand: () => update(SEARCH_PARAMS.VIEW, ALL),
  }
}
