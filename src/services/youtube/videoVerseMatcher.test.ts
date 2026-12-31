import { describe, expect, it } from 'vitest'

import { findVideoVerseLinks, isSongVideo } from '@/services/youtube/videoVerseMatcher'
import type { YoutubeVideoDetail } from '@/types/youtube.types'

function createVideo(title: string, description = '', durationSeconds = 240): YoutubeVideoDetail {
  return {
    id: 'v',
    title,
    description,
    channelId: 'c',
    channelTitle: '채널',
    publishedAt: '2026-12-30',
    thumbnailUrl: null,
    isEmbeddable: true,
    durationSeconds,
  }
}

const MATTHEW = { bookId: 'MAT', chapter: 6, verseStart: 31, verseEnd: 34 }

async function findLabels(...args: Parameters<typeof findVideoVerseLinks>) {
  return (await findVideoVerseLinks(...args)).map(({ basis, label }) => `${basis} ${label}`)
}

describe('findVideoVerseLinks', () => {
  it('적힌 구절이 요청한 범위와 겹치면 잇고, 겹치지 않으면 잇지 않는다', async () => {
    const video = createVideo('먼저 그 나라와 (마태복음 6:33)')
    expect(await findLabels(video, MATTHEW)).toEqual(['citation 마태복음 6:33'])
    expect(await findLabels(video, { ...MATTHEW, verseEnd: 32 })).toEqual([])
  })

  it('절까지 적혀 있으면 같은 장만 적은 표기보다 우선한다', async () => {
    const video = createVideo('사랑이 없으면 | 고린도전서 13장 1~3절', '#고린도전서13장')
    expect(await findLabels(video)).toEqual(['citation 고린도전서 13:1-3'])
    expect(
      await findLabels(video, { bookId: '1CO', chapter: 13, verseStart: 4, verseEnd: 7 }),
    ).toEqual([])
  })

  it('구절이 없어도 제목이 말씀과 같은 표현이면 잇는다', async () => {
    expect(await findLabels(createVideo('여호와는 나의 목자시니 - 김수진'))).toEqual([
      'quote 시편 23:1',
    ])
  })

  it('설명에 흔한 표현 하나가 겹친 것만으로는 잇지 않는다', async () => {
    expect(await findLabels(createVideo('주일 찬양', '모든 것을 너희에게 나눕니다'))).toEqual([])
  })
})

describe('isSongVideo', () => {
  it('곡 길이가 아니거나 찬양이 아닌 영상을 뺀다', () => {
    expect(isSongVideo(createVideo('은혜'))).toBe(true)
    expect(isSongVideo(createVideo('은혜', '', 40))).toBe(false)
    expect(isSongVideo(createVideo('은혜 1시간 연속 듣기'))).toBe(false)
    expect(isSongVideo(createVideo('주일 설교 | 시편 23편'))).toBe(false)
  })
})
