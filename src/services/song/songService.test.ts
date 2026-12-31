import { describe, expect, it } from 'vitest'

import { getSongDetail, getSongs } from '@/services/song/songService'

describe('getSongDetail', () => {
  it('모든 찬양에 자신을 뺀 비슷한 찬양이 있고 주제가 겹친다', async () => {
    for (const { id, themes } of await getSongs()) {
      const similarSongs = (await getSongDetail(id))?.similarSongs ?? []
      expect(similarSongs.length, id).toBeGreaterThan(0)
      expect(
        similarSongs.filter(
          (similar) => similar.id === id || !similar.themes.some((theme) => themes.includes(theme)),
        ),
        id,
      ).toEqual([])
    }
  })

  it('같은 말씀을 나누는 찬양을 앞에 둔다', async () => {
    const detail = await getSongDetail('gods-grace-park-jongho')
    expect(detail?.similarSongs[0]?.id).toBe('grace-son-kyungmin')
  })

  it('없는 찬양은 null을 반환한다', async () => {
    expect(await getSongDetail('unknown')).toBeNull()
  })
})
