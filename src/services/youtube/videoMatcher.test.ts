import { describe, expect, it } from 'vitest'

import { songRepository } from '@/data/repositories/songRepository'
import { filterVideos, findSameTitleSongs } from '@/services/youtube/videoMatcher'
import type { YoutubeVideo } from '@/types/youtube.types'

const songs = await songRepository.findAll()

function findIds(videoTitle: string) {
  return findSameTitleSongs(videoTitle, songs).map(({ id }) => id)
}

describe('findSameTitleSongs', () => {
  it('팀 이름과 인도자가 붙은 제목에서 곡명을 찾는다', () => {
    expect(findIds('마커스워십 - 부르신 곳에서 (심종호 인도)')).toEqual(['place-you-called'])
    expect(findIds('Still - Hillsong Worship')).toEqual(['still-hillsong'])
  })

  it('곡명이 다른 말의 일부이면 같은 제목으로 보지 않는다', () => {
    expect(findIds('주 은혜임을 - 소진영 인도 | 마커스워십')).toEqual([])
    expect(findIds('Be Still (Acoustic) - Hillsong Worship')).toEqual([])
  })
})

describe('filterVideos', () => {
  const video: YoutubeVideo = {
    id: 'v1',
    title: '주 은혜임을 - 소진영 인도',
    description: 'Living in Your grace',
    channelId: 'UC1',
    channelTitle: '마커스워십',
    publishedAt: '2026-12-01T00:00:00Z',
    thumbnailUrl: null,
    isEmbeddable: null,
  }

  it('제목, 채널, 설명에서 모든 단어를 찾는다', () => {
    expect(filterVideos([video], '마커스 은혜임을')).toEqual([video])
    expect(filterVideos([video], 'living GRACE')).toEqual([video])
    expect(filterVideos([video], '마커스 감사')).toEqual([])
    expect(filterVideos([video], ' ')).toEqual([video])
  })
})
