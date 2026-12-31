import { describe, expect, it } from 'vitest'

import { searchBible } from '@/services/bible/bibleSearchService'

async function findPassageIds(query: string) {
  const result = await searchBible(query)
  return result.status === 'found' ? result.passages.map(({ id }) => id) : []
}

describe('searchBible', () => {
  it('구절이 일부만 겹쳐도 찾는다', async () => {
    expect(await findPassageIds('시편 23편 1절')).toEqual(['psalm-23-1-3'])
    expect(await findPassageIds('시편 46:10')).toEqual(['psalm-46-10'])
  })

  it('등록되지 않은 절은 같은 장의 말씀과 안내를 함께 보여 준다', async () => {
    const result = await searchBible('시 23:5')
    expect(result).toMatchObject({ status: 'found', passages: [{ id: 'psalm-23-1-3' }] })
    expect(result.status === 'found' && result.notice).toContain('시편 23:5')
  })

  it('데이터가 없는 구절과 존재하지 않는 장을 구분한다', async () => {
    expect(await searchBible('요 3:16')).toMatchObject({
      status: 'unregistered',
      label: '요한복음 3:16',
    })
    expect(await searchBible('시편 200편')).toMatchObject({ status: 'invalid' })
  })

  it('본문 표현과 키워드로 찾는다', async () => {
    expect(await findPassageIds('두려워 말라')).toEqual(['isaiah-41-10', 'isaiah-43-1-2'])
    expect(await findPassageIds('두려워하지 말라')).toContain('isaiah-41-10')
    expect(await findPassageIds('물과 불')).toEqual(['isaiah-43-1-2'])
  })

  it('다른 번역본으로 붙여 넣은 본문도 찾는다', async () => {
    const text =
      '여호와는 나의 목자시니 내게 부족함이 없으리로다 그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다'
    expect(await findPassageIds(text)).toEqual(['psalm-23-1-3'])
  })

  it('등록되지 않은 본문은 주제를 추정하고, 무관한 글은 추정하지 않는다', async () => {
    expect(
      await searchBible(
        '하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 그를 믿는 자마다 멸망하지 않고 영생을 얻게 하려 하심이라',
      ),
    ).toMatchObject({ status: 'analyzed', themes: ['love', 'salvation'] })
    expect(
      await searchBible('오늘 점심에는 김치찌개를 먹고 회사 근처 카페에서 커피를 마셨다'),
    ).toEqual({ status: 'empty' })
  })
})
