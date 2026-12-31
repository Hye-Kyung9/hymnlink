import { generatePath } from 'react-router'

import { ROUTES } from '@/constants/routes'

export function toSongPath(songId: string) {
  return generatePath(ROUTES.SONG_DETAIL, { id: songId })
}

export function toArtistPath(artistId: string) {
  return generatePath(ROUTES.ARTIST, { id: artistId })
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

/** #v31-34처럼 범위를 적으면 그 절들을 함께 강조한다. */
export function parseVerseHash(hash: string): { start: number; end: number } | null {
  const match = /^#v(\d+)(?:-(\d+))?$/.exec(hash)
  if (!match) return null
  const start = Number(match[1])
  return { start, end: Number(match[2] ?? start) }
}

export function toChapterPath(
  bookId: string,
  chapter: number,
  verse?: number,
  verseEnd: number | undefined = verse,
) {
  const path = generatePath(ROUTES.BIBLE_CHAPTER, { bookId, chapter: String(chapter) })
  if (verse === undefined) return path
  const end = verseEnd !== undefined && verseEnd > verse ? `-${verseEnd}` : ''
  return `${path}#${toVerseAnchor(verse)}${end}`
}

/** 콘티 id 자리에 쓰면 새 콘티 화면이 열린다. */
export const NEW_SETLIST_ID = 'new'

export function toSetlistPath(setlistId: string) {
  return generatePath(ROUTES.SETLIST_DETAIL, { id: setlistId })
}

/** 묵상 id 자리에 쓰면 새 묵상 화면이 열린다. */
export const NEW_DEVOTION_ID = 'new'

export function toDevotionPath(devotionId: string) {
  return generatePath(ROUTES.DEVOTION_DETAIL, { id: devotionId })
}

export function toLatestVideoPath(videoId: string) {
  return generatePath(ROUTES.LATEST_VIDEO, { videoId })
}

export const SEARCH_PARAMS = {
  QUERY: 'q',
  /** 검색된 여러 구절 중 선택한 구절의 id */
  PASSAGE: 'passage',
  /** 최신 찬양에서 고른 워십팀의 id */
  TEAM: 'team',
  /** 'youtube'이면 불러온 영상이 아니라 YouTube 전체에서 찾은 결과를 보여 준다. */
  SOURCE: 'source',
  /** 목록에서 펼쳐 둔 영상 수. 상세 화면에서 돌아와도 같은 위치가 보이게 한다. */
  COUNT: 'count',
  /** 찬양 상세에서 고른 아티스트의 id */
  ARTIST: 'artist',
  /** 찬양 상세에서 고른 버전 종류 */
  VERSION: 'version',
  /** 'all'이면 찬양 상세에서 모든 버전을 펼친다. */
  VIEW: 'view',
  /** 묵상 목록에서 고른 작성 상태 */
  STATUS: 'status',
} as const

/** 찬양 상세를 열면서 한 아티스트의 영상만 고른다. */
export function toSongVersionsPath(songId: string, artistId: string | null) {
  const path = toSongPath(songId)
  return artistId ? `${path}?${SEARCH_PARAMS.ARTIST}=${artistId}` : path
}

export function toTeamVideosPath(teamId: string) {
  return `${ROUTES.LATEST}?${SEARCH_PARAMS.TEAM}=${teamId}`
}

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
