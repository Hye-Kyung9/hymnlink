import type { YoutubeVideoPage } from '@/types/youtube.types'

/*
 * 검색은 서비스 전체에서 하루 100번뿐이라, 새로고침해도 같은 검색을 다시 요청하지 않게 잠시 담아 둔다.
 * 브라우저 탭을 닫으면 지워진다. YouTube 정책의 보관 한도(30일)보다 훨씬 짧다.
 */
const KEY_PREFIX = 'hymnlink:youtube-search:'
const MAX_AGE_MS = 6 * 60 * 60 * 1000

interface CacheEntry {
  savedAt: number
  page: YoutubeVideoPage
}

export function readSearchCache(key: string, now = Date.now()): YoutubeVideoPage | null {
  try {
    const saved = sessionStorage.getItem(KEY_PREFIX + key)
    if (!saved) return null
    const { savedAt, page } = JSON.parse(saved) as CacheEntry
    if (now - savedAt < MAX_AGE_MS) return page
    sessionStorage.removeItem(KEY_PREFIX + key)
  } catch {
    // 저장 공간을 쓸 수 없으면 캐시 없이 동작한다.
  }
  return null
}

export function writeSearchCache(key: string, page: YoutubeVideoPage, now = Date.now()) {
  try {
    const entry: CacheEntry = { savedAt: now, page }
    sessionStorage.setItem(KEY_PREFIX + key, JSON.stringify(entry))
  } catch {
    // 저장 공간이 가득 찼거나 막혀 있어도 검색 결과는 그대로 보여 준다.
  }
}
