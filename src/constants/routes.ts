export const ROUTES = {
  HOME: '/',
  BIBLE_SEARCH: '/bible',
  BIBLE_BOOKS: '/bible/books',
  BIBLE_BOOK: '/bible/books/:bookId',
  BIBLE_CHAPTER: '/bible/books/:bookId/:chapter',
  SONG_SEARCH: '/songs',
  SONG_DETAIL: '/songs/:id',
  ARTIST: '/artists/:id',
  CATEGORIES: '/categories',
  CATEGORY_DETAIL: '/categories/:id',
  LATEST: '/latest',
  LATEST_VIDEO: '/latest/:videoId',
  DEVOTIONS: '/devotion',
  DEVOTION_DETAIL: '/devotion/:id',
  SETLISTS: '/setlists',
  SETLIST_DETAIL: '/setlists/:id',
  PRIVACY: '/privacy',
} as const

interface NavItem {
  label: string
  to: string
  /** 이 메뉴 안에서 여는 다른 주소. 여기에 있을 때도 메뉴를 선택된 것으로 표시한다. */
  relatedPaths?: string[]
}

export const NAV_ITEMS: NavItem[] = [
  { label: '홈', to: ROUTES.HOME },
  { label: '말씀 탐색', to: ROUTES.BIBLE_SEARCH },
  { label: '묵상 노트', to: ROUTES.DEVOTIONS },
  { label: '찬양 탐색', to: ROUTES.SONG_SEARCH, relatedPaths: [ROUTES.CATEGORIES, '/artists'] },
  { label: '콘티 만들기', to: ROUTES.SETLISTS },
  { label: '워십팀 최신 영상', to: ROUTES.LATEST },
]
