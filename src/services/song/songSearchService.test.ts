import { describe, expect, it } from 'vitest'

import { searchSongs } from '@/services/song/songSearchService'

async function findSongIds(query: string) {
  return (await searchSongs(query)).map(({ song }) => song.id)
}

describe('searchSongs', () => {
  it('제목이 같은 찬양을 가장 먼저 보여 준다', async () => {
    expect((await findSongIds('은혜'))[0]).toBe('grace-son-kyungmin')
    expect(await findSongIds('way maker')).toEqual(['way-maker'])
    expect(await findSongIds('목마른사슴')).toEqual(['as-the-deer'])
  })

  it('한 글자가 섞인 아티스트 이름도 찾는다', async () => {
    expect((await findSongIds('맷 레드먼')).toSorted()).toEqual([
      'bless-the-lord-10000-reasons',
      'blessed-be-your-name',
    ])
  })

  it('찬송가 장 번호는 정확히 일치하는 곡만 찾는다', async () => {
    expect(await findSongIds('찬송가 305장')).toEqual(['amazing-grace'])
    expect(await findSongIds('5장')).toEqual([])
  })

  it('주제로 찾고 일치한 항목을 알려 준다', async () => {
    const results = await searchSongs('하나님 나라')
    expect(results.length).toBeGreaterThan(0)
    expect(results[0]?.matchedFields).toContain('theme')
  })

  it('맞는 찬양이 없으면 빈 목록을 반환한다', async () => {
    expect(await searchSongs('없는노래')).toEqual([])
    expect(await searchSongs('!!!')).toEqual([])
  })
})
