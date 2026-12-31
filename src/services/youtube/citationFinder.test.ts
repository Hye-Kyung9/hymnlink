import { describe, expect, it } from 'vitest'

import { findCitations } from '@/services/youtube/citationFinder'

function find(text: string) {
  return findCitations(text).map(({ book, chapter, verses }) =>
    [book.id, chapter, verses?.start, verses?.end].filter(Boolean).join(' '),
  )
}

describe('findCitations', () => {
  it.each([
    ['먼저 그 나라와 의를 (마 6:33)', 'MAT 6 33 33'],
    ['고린도전서 13장 4절~7절', '1CO 13 4 7'],
    ['고린도 전서 13장', '1CO 13'],
    ['#시편23편 #찬양', 'PSA 23'],
    ['Psalm 23 / worship', 'PSA 23'],
    ['1 Corinthians 13:4-7', '1CO 13 4 7'],
  ])('%s', (text, expected) => {
    expect(find(text)).toEqual([expected])
  })

  it('재생 시각, 일상어, 없는 장은 구절로 보지 않는다', () => {
    expect(find('02 은혜 3:45\n나 4:10\nJohn 3:05\nMark 2 / 룻기 9장 / 주말 3:30')).toEqual([])
  })
})
