import { describe, expect, it } from 'vitest'

import { searchVerses } from '@/services/bible/verseSearchService'
import { formatReference } from '@/utils/formatReference'
import { toHighlightPattern } from '@/utils/searchText'

async function findLabels(query: string, limit = 100) {
  const { verses } = await searchVerses(query, limit)
  return verses.map(({ bookName, chapter, verse }) =>
    formatReference({ bookName, chapter, verseStart: verse, verseEnd: verse }),
  )
}

describe('searchVerses', () => {
  it('성경 첫 절과 마지막 절까지 찾는다', async () => {
    expect(await findLabels('태초에 하나님이 천지를')).toEqual(['창세기 1:1'])
    expect(await findLabels('주 예수의 은혜가 모든 자들에게')).toEqual(['요한계시록 22:21'])
  })

  it('띄어쓰기와 현행 맞춤법이 달라도 찾는다', async () => {
    expect(await findLabels('여호와는나의목자시니')).toEqual(['시편 23:1'])
    expect(await findLabels('파수꾼이 아침을')).toContain('시편 130:6')
  })

  it('이어진 표현을 앞에 두고, 떨어져 있는 단어도 찾는다', async () => {
    const labels = await findLabels('독생자 영생', 10)
    expect(labels).toContain('요한복음 3:16')
  })

  it("'필요한'보다 '요한'으로 시작하는 말을 앞에 둔다", async () => {
    const { verses } = await searchVerses('요한', 100)
    expect(verses.filter(({ text }) => !/(^|\s)요한/.test(text))).toEqual([])
  })

  it('전체 개수와 요청한 만큼의 절을 반환한다', async () => {
    const { total, verses } = await searchVerses('여호와', 20)
    expect(verses).toHaveLength(20)
    expect(total).toBeGreaterThan(5000)
  })

  it('한 글자와 없는 표현은 결과가 없다', async () => {
    expect(await searchVerses('왕', 20)).toEqual({ total: 0, verses: [] })
    expect(await searchVerses('김치찌개', 20)).toEqual({ total: 0, verses: [] })
  })
})

describe('toHighlightPattern', () => {
  it.each([
    ['찬송할지어다', '여호와를 찬송할찌어다', ['찬송할찌어다']],
    ['나의 목자', '여호와는 나의 목자시니', ['나의 목자']],
    ['파수꾼', '파숫군이 아침을', ['파숫군']],
  ])('%s', (query, text, expected) => {
    expect(text.match(toHighlightPattern(query) ?? /$^/)).toEqual(expected)
  })
})
