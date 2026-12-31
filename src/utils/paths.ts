import { generatePath } from 'react-router'

import { ROUTES } from '@/constants/routes'

export function toSongPath(songId: string) {
  return generatePath(ROUTES.SONG_DETAIL, { id: songId })
}

export function toCategoryPath(categoryId: string) {
  return generatePath(ROUTES.CATEGORY_DETAIL, { id: categoryId })
}

/** 검색어가 비어 있으면 안내 화면이 보이도록 검색 페이지 주소만 반환한다. */
export function toSearchPath(
  route: typeof ROUTES.BIBLE_SEARCH | typeof ROUTES.SONG_SEARCH,
  query: string,
) {
  const trimmedQuery = query.trim()
  return trimmedQuery ? `${route}?${new URLSearchParams({ q: trimmedQuery })}` : route
}
