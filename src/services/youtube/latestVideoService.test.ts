import { beforeEach, describe, expect, it, vi } from 'vitest'

import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import { WORSHIP_TEAMS } from '@/data/worshipTeams'
import { getLatestVideos, getVideoDetail } from '@/services/youtube/latestVideoService'
import { getWorshipTeams } from '@/services/youtube/worshipTeamService'
import type { YoutubeVideo, YoutubeVideoDetail } from '@/types/youtube.types'
import { YoutubeError } from '@/utils/youtubeError'

vi.mock('@/data/repositories/youtubeRepository', () => ({
  youtubeRepository: {
    isSample: false,
    findChannels: vi.fn(),
    findUploads: vi.fn(),
    searchVideos: vi.fn(),
    findVideos: vi.fn(),
  },
}))

const repository = vi.mocked(youtubeRepository)

function createVideo(id: string, publishedAt: string, title = id): YoutubeVideoDetail {
  return {
    id,
    title,
    description: '',
    channelId: 'UC1',
    channelTitle: '팀',
    publishedAt,
    thumbnailUrl: null,
    isEmbeddable: true,
    durationSeconds: 240,
  }
}

function toPage(...videos: YoutubeVideo[]) {
  return { videos, nextPageToken: null }
}

function toChannel(id: string) {
  return {
    id,
    title: id,
    description: '소개',
    thumbnailUrl: 'a.jpg',
    uploadsPlaylistId: `up-${id}`,
  }
}

beforeEach(() => {
  repository.findUploads.mockReset()
})

// 채널 정보는 한 번 성공하면 다시 쓰므로 실패하는 경우를 먼저 확인한다.
describe('getWorshipTeams', () => {
  it('채널 정보를 받지 못해도 팀 목록은 보여 주고, 다음에 다시 요청한다', async () => {
    repository.findChannels.mockRejectedValueOnce(new YoutubeError('quota'))
    const teams = await getWorshipTeams()
    expect(teams.map(({ name }) => name)).toEqual(WORSHIP_TEAMS.map(({ name }) => name))

    repository.findChannels.mockResolvedValue([toChannel('UC1'), toChannel('UC2')])
    repository.findUploads.mockResolvedValue(toPage())
    await expect(getLatestVideos()).resolves.toEqual({ videos: [], failedChannels: [] })
  })
})

describe('getLatestVideos', () => {
  it('여러 채널의 영상을 최신순으로 합친다', async () => {
    repository.findUploads
      .mockResolvedValueOnce(toPage(createVideo('a', '2026-12-30'), createVideo('b', '2026-12-10')))
      .mockResolvedValueOnce(toPage(createVideo('c', '2026-12-20')))
    expect((await getLatestVideos()).videos.map(({ id }) => id)).toEqual(['a', 'c', 'b'])
  })

  it('일부 채널이 실패하면 나머지를 보여 주고, 모두 실패하면 오류를 알린다', async () => {
    repository.findUploads
      .mockResolvedValueOnce(toPage(createVideo('a', '2026-12-30')))
      .mockRejectedValueOnce(new YoutubeError('unavailable'))
    expect(await getLatestVideos()).toMatchObject({
      videos: [{ id: 'a' }],
      failedChannels: ['UC2'],
    })

    repository.findUploads.mockRejectedValue(new YoutubeError('quota'))
    await expect(getLatestVideos()).rejects.toMatchObject({ kind: 'quota' })
  })
})

describe('getVideoDetail', () => {
  it('공식 영상으로 등록된 찬양이면 말씀과 비슷한 찬양을 함께 반환한다', async () => {
    repository.findVideos.mockResolvedValue([createVideo('PO4Z8mr6yyk', '2021-07-19')])
    const detail = await getVideoDetail('PO4Z8mr6yyk')
    expect(detail?.linkedSong?.song.id).toBe('place-you-called')
    expect(detail?.linkedSong?.song.bibleReferences.length).toBeGreaterThan(0)
    expect(detail?.sameTitleSongs).toEqual([])
  })

  it('등록되지 않은 영상에 근거가 없으면 말씀을 붙이지 않고, 제목이 같은 찬양만 후보로 알린다', async () => {
    repository.findVideos.mockResolvedValue([createVideo('x', '2026-12-30', '은혜 | 주일 예배')])
    const detail = await getVideoDetail('x')
    expect(detail?.linkedSong).toBeNull()
    expect(detail?.verseLinks).toEqual([])
    expect(detail?.sameTitleSongs.map(({ id }) => id)).toContain('grace-son-kyungmin')
  })

  it('없는 영상은 null을 반환한다', async () => {
    repository.findVideos.mockResolvedValue([])
    expect(await getVideoDetail('none')).toBeNull()
  })
})
