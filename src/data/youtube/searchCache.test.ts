import { beforeEach, describe, expect, it, vi } from 'vitest'

import { readSearchCache, writeSearchCache } from '@/data/youtube/searchCache'

const page = { videos: [], nextPageToken: 'NEXT' }
const HOUR_MS = 60 * 60 * 1000

describe('searchCache', () => {
  beforeEach(() => {
    const items = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    })
  })

  it('같은 검색은 다시 쓰고, 시간이 지나면 버린다', () => {
    writeSearchCache('은혜', page, 0)
    expect(readSearchCache('은혜', HOUR_MS)).toEqual(page)
    expect(readSearchCache('감사', HOUR_MS)).toBeNull()
    expect(readSearchCache('은혜', 7 * HOUR_MS)).toBeNull()
  })

  it('저장 공간을 쓸 수 없어도 오류를 내지 않는다', () => {
    vi.stubGlobal('sessionStorage', undefined)
    writeSearchCache('은혜', page)
    expect(readSearchCache('은혜')).toBeNull()
  })
})
