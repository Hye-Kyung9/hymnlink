import { describe, expect, it } from 'vitest'

import { searchBible } from '@/services/bible/bibleSearchService'

async function findPassageIds(query: string) {
  const result = await searchBible(query)
  return result.status === 'found' ? result.passages.map(({ id }) => id) : []
}

describe('searchBible', () => {
  it('추천 정보가 있는 구절과 범위가 같거나 장만 적으면 그 구절을 보여 준다', async () => {
    expect(await findPassageIds('시편 23편 1-3절')).toEqual(['psalm-23-1-3'])
    expect(await findPassageIds('시편 46:10')).toEqual(['psalm-46-10'])
    expect(await findPassageIds('시편 23편')).toEqual(['psalm-23-1-3'])
  })

  it.each([
    ['창세기 1장 1절', '창세기 1:1', '태초에 하나님이 천지를 창조하시니라'],
    ['창세기 1:1', '창세기 1:1', '태초에 하나님이 천지를 창조하시니라'],
    ['계 22:21', '요한계시록 22:21', '주 예수의 은혜가 모든 자들에게 있을찌어다 아멘'],
  ])('추천 정보가 없는 절도 본문을 찾는다: %s', async (query, label, text) => {
    const result = await searchBible(query)
    expect(result).toMatchObject({ status: 'verses', label, bases: [], verses: [{ text }] })
  })

  it('추천 정보가 없는 절은 본문의 단어로 주제를 추정한다', async () => {
    expect(await searchBible('요 3:16')).toMatchObject({
      status: 'verses',
      label: '요한복음 3:16',
      themes: expect.arrayContaining(['love']) as unknown,
    })
  })

  it('추천 구절의 일부만 찾으면 요청한 절만 보여 주고 추천은 그 구절을 기준으로 한다', async () => {
    const result = await searchBible('시편 23편 1절')
    expect(result).toMatchObject({ label: '시편 23:1', bases: [{ id: 'psalm-23-1-3' }] })
    expect(result.status === 'verses' && result.verses).toHaveLength(1)
  })

  it('장의 끝을 넘는 범위는 있는 절까지 보여 주고 알려 준다', async () => {
    expect(await searchBible('마 6:31-35')).toMatchObject({
      label: '마태복음 6:31-34',
      bases: [{ id: 'matthew-6-33' }],
      notice: '마태복음 6장은 34절까지 있습니다.',
    })
  })

  it('범위에 든 추천 구절을 모두 반영하고, 나머지 절의 주제도 더한다', async () => {
    const result = await searchBible('시 46:1-11')
    expect(result).toMatchObject({ bases: [{ id: 'psalm-46-1-3' }, { id: 'psalm-46-10' }] })
    expect(result.status === 'verses' && result.verses).toHaveLength(11)
  })

  it('추천 구절보다 넓은 범위는 요청한 절을 모두 보여 주고 기준 구절을 밝힌다', async () => {
    const result = await searchBible('시 23:1-6')
    expect(result).toMatchObject({ label: '시편 23:1-6', bases: [{ id: 'psalm-23-1-3' }] })
    expect(result.status === 'verses' && result.verses).toHaveLength(6)
  })

  it('추천 정보가 없는 장과 책도 찾는다', async () => {
    const chapter = await searchBible('시편 1편')
    expect(chapter).toMatchObject({ status: 'verses', label: '시편 1편' })
    expect(chapter.status === 'verses' && chapter.verses).toHaveLength(6)
    expect(await searchBible('룻기')).toMatchObject({ status: 'book', book: { id: 'RUT' } })
  })

  it('앞 절에 합쳐진 절은 본문이 있는 절부터 보여 준다', async () => {
    expect(await searchBible('신 6:19')).toMatchObject({
      label: '신명기 6:18-19',
      verses: [{ status: 'text' }, { status: 'merged', mergedInto: 18 }],
    })
  })

  it('존재하지 않는 장과 절을 알려 준다', async () => {
    expect(await searchBible('시편 200편')).toMatchObject({
      status: 'invalid',
      message: '시편은 150편까지 있습니다.',
    })
    expect(await searchBible('요 3:99')).toMatchObject({
      status: 'invalid',
      message: '요한복음 3장은 36절까지 있습니다.',
    })
  })

  it('본문 표현과 키워드로 찾는다', async () => {
    expect(await findPassageIds('두려워 말라')).toEqual(['isaiah-41-10', 'isaiah-43-1-2'])
    expect(await findPassageIds('두려워하지 말라')).toContain('isaiah-41-10')
    expect(await findPassageIds('물과 불')).toEqual(['isaiah-43-1-2'])
  })

  it('추천 구절에 없는 단어는 성경 전체 본문에서 찾는다', async () => {
    expect(await searchBible('므두셀라')).toEqual({ status: 'matches' })
  })

  it('다른 번역본으로 붙여 넣은 본문도 찾는다', async () => {
    const psalm =
      '여호와는 나의 목자시니 내게 부족함이 없으리로다 그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다'
    expect(await findPassageIds(psalm)).toEqual(['psalm-23-1-3'])

    const john =
      '하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 그를 믿는 자마다 멸망하지 않고 영생을 얻게 하려 하심이라'
    expect(await searchBible(john)).toMatchObject({ status: 'verses', label: '요한복음 3:16' })
  })

  it('여러 절을 붙여 넣으면 이어진 절을 모두 찾는다', async () => {
    const text =
      '태초에 하나님이 천지를 창조하시니라 땅이 혼돈하고 공허하며 흑암이 깊음 위에 있고 하나님의 영은 수면 위에 운행하시니라 하나님이 이르시되 빛이 있으라 하시니 빛이 있었고'
    expect(await searchBible(text)).toMatchObject({ status: 'verses', label: '창세기 1:1-3' })
  })

  it('성경에 없는 글은 주제를 추정하고, 무관한 글은 추정하지 않는다', async () => {
    expect(
      await searchBible(
        '십자가에서 보여 주신 그 사랑과 복음을 이번 주 청년 예배에서 함께 나누려고 합니다',
      ),
    ).toMatchObject({ status: 'analyzed' })
    expect(
      await searchBible('오늘 점심에는 김치찌개를 먹고 회사 근처 카페에서 커피를 마셨다'),
    ).toEqual({ status: 'empty' })
  })
})
