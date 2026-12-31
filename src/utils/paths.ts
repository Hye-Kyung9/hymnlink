import { generatePath } from 'react-router'

import { ROUTES } from '@/constants/routes'

export function toSongPath(songId: string) {
  return generatePath(ROUTES.SONG_DETAIL, { id: songId })
}

export function toCategoryPath(categoryId: string) {
  return generatePath(ROUTES.CATEGORY_DETAIL, { id: categoryId })
}

export function toBookPath(bookId: string) {
  return generatePath(ROUTES.BIBLE_BOOK, { bookId })
}

/** 장 화면에서 절마다 붙는 id. 주소 끝의 #v16으로 그 절을 바로 연다. */
export function toVerseAnchor(verse: number) {
  return `v${verse}`
}

export function toChapterPath(bookId: string, chapter: number, verse?: number) {
  const path = generatePath(ROUTES.BIBLE_CHAPTER, { bookId, chapter: String(chapter) })
  return verse === undefined ? path : `${path}#${toVerseAnchor(verse)}`
}

/** 콘티 id 자리에 쓰면 새 콘티 화면이 열린다. */
export const NEW_SETLIST_ID = 'new'

export function toSetlistPath(setlistId: string) {
  return generatePath(ROUTES.SETLIST_DETAIL, { id: setlistId })
}

export const SEARCH_PARAMS = {
  QUERY: 'q',
  /** 검색된 여러 구절 중 선택한 구절의 id */
  PASSAGE: 'passage',
} as const

export type SearchRoute = typeof ROUTES.BIBLE_SEARCH | typeof ROUTES.SONG_SEARCH

/** 검색어가 비어 있으면 안내 화면이 보이도록 검색 페이지 주소만 반환한다. */
export function toSearchPath(route: SearchRoute, query: string) {
  const trimmedQuery = query.trim()
  return trimmedQuery
    ? `${route}?${new URLSearchParams({ [SEARCH_PARAMS.QUERY]: trimmedQuery })}`
    : route
}

export function toPassagePath(query: string, passageId: string) {
  return `${toSearchPath(ROUTES.BIBLE_SEARCH, query)}&${SEARCH_PARAMS.PASSAGE}=${passageId}`
}
