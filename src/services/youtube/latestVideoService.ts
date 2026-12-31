import { songRepository } from '@/data/repositories/songRepository'
import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import { findVideoSongs } from '@/services/recording/recordingService'
import { getSongDetail, type SongDetail } from '@/services/song/songService'
import { findSameTitleSongs } from '@/services/youtube/videoMatcher'
import { findVideoVerseLinks, type VideoVerseLink } from '@/services/youtube/videoVerseMatcher'
import { loadChannels } from '@/services/youtube/worshipTeamService'
import type { Song } from '@/types/song.types'
import type { YoutubeSearchRequest, YoutubeVideo, YoutubeVideoPage } from '@/types/youtube.types'

/** 개발용 예시 데이터를 쓰고 있는지. 화면에 반드시 표시한다. */
export const IS_SAMPLE_YOUTUBE = youtubeRepository.isSample

export interface LatestVideos {
  videos: YoutubeVideo[]
  /** 영상을 불러오지 못한 채널 이름 */
  failedChannels: string[]
}

/** 등록된 모든 팀의 최근 영상을 업로드 순으로 합친다. 일부 채널이 실패해도 나머지는 보여 준다. */
export async function getLatestVideos(): Promise<LatestVideos> {
  const channels = await loadChannels()
  const results = await Promise.allSettled(
    channels.map(({ uploadsPlaylistId }) => youtubeRepository.findUploads(uploadsPlaylistId, null)),
  )

  const failure = results.find((result) => result.status === 'rejected')
  if (failure && results.every(({ status }) => status === 'rejected')) throw failure.reason

  return {
    videos: results
      .flatMap((result) => (result.status === 'fulfilled' ? result.value.videos : []))
      .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    failedChannels: channels
      .filter((_, index) => results[index]?.status === 'rejected')
      .map(({ title }) => title),
  }
}

export async function getChannelVideos(
  channelId: string,
  pageToken: string | null,
): Promise<YoutubeVideoPage> {
  const channel = (await loadChannels()).find(({ id }) => id === channelId)
  if (!channel) return { videos: [], nextPageToken: null }
  return youtubeRepository.findUploads(channel.uploadsPlaylistId, pageToken)
}

/** 하루 100번뿐인 검색을 쓴다. 이용자가 직접 요청했을 때만 부른다. */
export async function searchYoutube(request: YoutubeSearchRequest): Promise<YoutubeVideoPage> {
  return youtubeRepository.searchVideos(request)
}

/** 삭제되거나 비공개로 바뀐 영상은 빠진다. */
export async function getVideosByIds(videoIds: string[]): Promise<YoutubeVideo[]> {
  return youtubeRepository.findVideos(videoIds)
}

export interface VideoDetail {
  video: YoutubeVideo
  /** 이 영상이 공식 영상으로 등록된 찬양 */
  linkedSong: SongDetail | null
  /** 등록된 영상은 아니지만 제목이 같은 찬양. 같은 곡인지는 확인되지 않았다. */
  sameTitleSongs: Song[]
  /** 등록되지 않은 영상의 제목과 설명에서 찾은 말씀 */
  verseLinks: VideoVerseLink[]
}

export async function getVideoDetail(videoId: string): Promise<VideoDetail | null> {
  const [[video], songs, versions] = await Promise.all([
    youtubeRepository.findVideos([videoId]),
    songRepository.findAll(),
    findVideoSongs(videoId),
  ])
  if (!video) return null

  const [version, ...otherVersions] = versions
  // 자동으로 찾기만 한 연결은 확정하지 않고 아래의 후보로만 보여 준다.
  const reviewedSongId =
    version && otherVersions.length === 0 && version.verificationStatus !== 'pending'
      ? version.songId
      : null
  const linkedSong = songs.find(
    ({ id, youtubeVideoId }) => youtubeVideoId === videoId || id === reviewedSongId,
  )
  const candidates = new Set([
    ...songs.filter(({ id }) => versions.some(({ songId }) => songId === id)),
    ...findSameTitleSongs(video.title, songs),
  ])
  return {
    video,
    linkedSong: linkedSong ? await getSongDetail(linkedSong.id) : null,
    sameTitleSongs: linkedSong ? [] : [...candidates],
    verseLinks: linkedSong ? [] : await findVideoVerseLinks(video),
  }
}
