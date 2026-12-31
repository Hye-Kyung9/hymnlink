import { describe, expect, it } from 'vitest'

import {
  findChapterLocation,
  findQuickLinks,
  getAdjacentChapters,
} from '@/services/bible/bibleReaderService'
import { formatChapter } from '@/utils/formatReference'

function getNeighborLabels(bookId: string, chapter: string) {
  const location = findChapterLocation(bookId, chapter)
  if (!location) return null
  const { previous, next } = getAdjacentChapters(location)
  return [previous, next].map(
    (neighbor) => neighbor && formatChapter(neighbor.book.name, neighbor.chapter),
  )
}

describe('getAdjacentChapters', () => {
  it.each([
    ['PSA', '23', ['시편 22편', '시편 24편']],
    ['GEN', '1', [null, '창세기 2장']],
    ['MAT', '1', ['말라기 4장', '마태복음 2장']],
    ['REV', '22', ['요한계시록 21장', null]],
  ])('%s %s', (bookId, chapter, expected) => {
    expect(getNeighborLabels(bookId, chapter)).toEqual(expected)
  })
})

describe('findChapterLocation', () => {
  it('책 코드는 대소문자를 가리지 않고, 없는 장은 null이다', () => {
    expect(findChapterLocation('psa', '150')?.book.name).toBe('시편')
    for (const chapter of ['0', '151', '1.5', 'abc', '']) {
      expect(findChapterLocation('PSA', chapter), chapter).toBeNull()
    }
    expect(findChapterLocation('XYZ', '1')).toBeNull()
  })
})

describe('findQuickLinks', () => {
  it('구절 표기는 바로 열 위치를, 책 이름은 맞는 책을 반환한다', () => {
    expect(findQuickLinks('요 3:16').location).toMatchObject({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      label: '요한복음 3:16',
    })
    expect(findQuickLinks('요한').books).toHaveLength(5)
    expect(findQuickLinks('시편 200편')).toMatchObject({ location: null, isReference: true })
  })
})
