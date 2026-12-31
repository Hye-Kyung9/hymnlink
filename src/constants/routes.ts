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
  SETLISTS: '/setlists',
  SETLIST_DETAIL: '/setlists/:id',
  PRIVACY: '/privacy',
} as const

export const NAV_ITEMS = [
  { label: '말씀으로 찬양 찾기', to: ROUTES.BIBLE_SEARCH },
  { label: '찬양으로 말씀 찾기', to: ROUTES.SONG_SEARCH },
  { label: '주제별 탐색', to: ROUTES.CATEGORIES },
  { label: '워십팀 최신 영상', to: ROUTES.LATEST },
  { label: '나의 콘티', to: ROUTES.SETLISTS },
] as const
