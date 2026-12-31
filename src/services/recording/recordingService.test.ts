import { beforeEach, describe, expect, it, vi } from 'vitest'

import { recordingRepository } from '@/data/repositories/recordingRepository'
import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import {
  getArtistDetail,
  getArtistVersions,
  getVersionSummaries,
  searchArtists,
} from '@/services/recording/recordingService'
import { loadVersionVideos } from '@/services/recording/versionVideoService'
import { getVideoDetail } from '@/services/youtube/latestVideoService'
import { findOtherVersions } from '@/services/youtube/videoMatchService'
import type { RecordingVideo } from '@/types/recording.types'
import type { YoutubeVideoDetail } from '@/types/youtube.types'

vi.mock('@/data/repositories/recordingRepository', () => ({
  recordingRepository: { findVideos: vi.fn() },
}))
vi.mock('@/data/repositories/youtubeRepository', () => ({
  youtubeRepository: { isSample: false, searchVideos: vi.fn(), findVideos: vi.fn() },
}))

const findVideos = vi.mocked(recordingRepository.findVideos)
const youtube = vi.mocked(youtubeRepository)

function toVideo(
  songId: string,
  artistId: string,
  videoId: string,
  changes: Partial<RecordingVideo> = {},
): RecordingVideo {
  return {
    songId,
    artistId,
    videoId,
    versionType: 'cover',
    videoType: 'performance',
    isMedley: false,
    verificationStatus: 'pending',
    ...changes,
  }
}

function toInfo(id: string, publishedAt: string, title = id): YoutubeVideoDetail {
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

beforeEach(() => {
  youtube.searchVideos.mockReset()
  youtube.findVideos.mockReset()
  findVideos.mockResolvedValue([
    toVideo('place-you-called', 'isaiah6tyone', 'a', { versionType: 'live' }),
    toVideo('place-you-called', 'isaiah6tyone', 'b'),
    toVideo('place-you-called', 'markers', 'c', { versionType: 'original' }),
    toVideo('amazing-grace', 'markers', 'd'),
    toVideo('amazing-grace', 'markers', 'e', {
      videoType: 'instrument',
      versionType: 'instrumental',
    }),
  ])
})

describe('getArtistVersions', () => {
  it('원곡 아티스트를 맨 앞에 두고 버전 종류별로 묶는다', async () => {
    const versions = await getArtistVersions('place-you-called')
    expect(
      versions.map(({ artist, isOriginal, videoCount }) => [artist.id, isOriginal, videoCount]),
    ).toEqual([
      ['markers', true, 1],
      ['isaiah6tyone', false, 2],
    ])
    expect(versions[1]?.recordings.map(({ versionType }) => versionType)).toEqual(['cover', 'live'])
  })

  it('모은 영상이 없어도 원곡 아티스트는 보여 주고, 찬송가 작사자는 부른 사람으로 넣지 않는다', async () => {
    expect(await getArtistVersions('way-maker')).toMatchObject([
      { artist: { id: 'sinach' }, isOriginal: true, videoCount: 0 },
    ])
    expect((await getArtistVersions('amazing-grace')).map(({ artist }) => artist.id)).toEqual([
      'markers',
    ])
  })
})

describe('아티스트 조회', () => {
  it('원곡으로 발표한 찬양과 다시 부른 찬양을 나눈다', async () => {
    const detail = await getArtistDetail('markers')
    expect(detail?.originalSongs.map(({ song }) => song.id)).toContain('place-you-called')
    expect(detail?.coverSongs.map(({ song }) => song.id)).toEqual(['amazing-grace'])
    expect(detail?.recentVideos.map(({ videoId }) => videoId)).toEqual(['c', 'd'])
    expect(await getArtistDetail('nobody')).toBeNull()
  })

  it('영문 이름으로도 찾는다', async () => {
    expect((await searchArtists('matt redman')).map(({ artist }) => artist.id)).toEqual([
      'matt-redman',
    ])
    expect(await searchArtists('a')).toEqual([])
  })

  it('찬양마다 부른 아티스트와 영상 수를 센다', async () => {
    expect((await getVersionSummaries()).get('amazing-grace')).toEqual({
      artistNames: ['마커스워십'],
      videoCount: 2,
    })
  })
})

describe('loadVersionVideos', () => {
  it('사라진 영상을 빼고 부른 영상을 최신순으로 먼저 보여 준다', async () => {
    youtube.findVideos.mockResolvedValue([
      toInfo('e', '2026-12-01'),
      toInfo('a', '2026-01-01'),
      toInfo('b', '2026-05-01'),
    ])
    const videos = await loadVersionVideos(await recordingRepository.findVideos())
    expect(videos.map(({ videoId }) => videoId)).toEqual(['b', 'a', 'e'])
  })
})

describe('findOtherVersions', () => {
  it('이미 모은 영상과 다른 곡을 뺀다', async () => {
    const infos = [
      toInfo('d', '2026-01-01', 'Amazing Grace'),
      toInfo('x', '2026-01-01', 'Amazing Grace'),
      toInfo('y', '2026-01-01', 'This Is Amazing Grace'),
    ]
    youtube.searchVideos.mockResolvedValue({ videos: infos, nextPageToken: null })
    youtube.findVideos.mockResolvedValue(infos)
    const { matches } = await findOtherVersions('amazing-grace', null)
    expect(matches.map(({ video }) => video.id)).toEqual(['x'])
  })
})

describe('getVideoDetail', () => {
  it('자동으로 찾은 찬양은 후보로만, 사람이 확인한 찬양은 이어서 보여 준다', async () => {
    youtube.findVideos.mockResolvedValue([toInfo('d', '2026-01-01', '찬양 실황')])
    expect(await getVideoDetail('d')).toMatchObject({
      linkedSong: null,
      sameTitleSongs: [{ id: 'amazing-grace' }],
    })
    findVideos.mockResolvedValue([
      toVideo('amazing-grace', 'markers', 'd', { verificationStatus: 'reviewed' }),
    ])
    expect((await getVideoDetail('d'))?.linkedSong?.song.id).toBe('amazing-grace')
  })
})
