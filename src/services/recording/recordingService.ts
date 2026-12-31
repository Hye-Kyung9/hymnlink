import { VERSION_TYPES } from '@/constants/versions'
import { artistRepository } from '@/data/repositories/artistRepository'
import { recordingRepository } from '@/data/repositories/recordingRepository'
import { songRepository } from '@/data/repositories/songRepository'
import type { Artist } from '@/types/artist.types'
import type {
  ArtistVersions,
  Recording,
  RecordingVideo,
  SongVersions,
} from '@/types/recording.types'
import type { Song } from '@/types/song.types'
import { normalizeText } from '@/utils/normalizeText'

const MAX_RECENT_VIDEOS = 12
const MIN_ARTIST_QUERY_LENGTH = 2

/** 한 아티스트가 부른 한 찬양의 영상을 버전 종류별로 묶는다. */
function toRecordings(videos: RecordingVideo[]): Recording[] {
  return VERSION_TYPES.flatMap((versionType) => {
    const [first, ...rest] = videos.filter((video) => video.versionType === versionType)
    if (!first) return []
    const { songId, artistId } = first
    return [
      {
        id: `${songId}/${artistId}/${versionType}`,
        songId,
        artistId,
        versionType,
        videos: [first, ...rest],
      },
    ]
  })
}

/** 찬양 하나를 부른 아티스트들. 원곡 아티스트가 맨 앞이고 나머지는 영상이 많은 순서다. */
export async function getArtistVersions(songId: string): Promise<ArtistVersions[]> {
  const [song, artists, allVideos] = await Promise.all([
    songRepository.findById(songId),
    artistRepository.findAll(),
    recordingRepository.findVideos(),
  ])
  if (!song) return []

  const songVideos = allVideos.filter((video) => video.songId === songId)
  return artists
    .flatMap((artist): ArtistVersions[] => {
      const videos = songVideos.filter(({ artistId }) => artistId === artist.id)
      // 찬송가 작사자는 부른 아티스트가 아니다.
      const isOriginal = artist.id === song.originalArtistId && artist.type !== 'hymn_writer'
      if (videos.length === 0 && !isOriginal) return []
      return [{ artist, isOriginal, recordings: toRecordings(videos), videoCount: videos.length }]
    })
    .toSorted((a, b) => Number(b.isOriginal) - Number(a.isOriginal) || b.videoCount - a.videoCount)
}

export interface ArtistDetail {
  artist: Artist
  /** 원곡으로 발표했거나 작사한 찬양. 모은 영상이 없어도 포함한다. */
  originalSongs: SongVersions[]
  /** 다른 아티스트의 찬양이나 찬송가를 부른 것 */
  coverSongs: SongVersions[]
  recentVideos: RecordingVideo[]
}

function toArtistDetail(artist: Artist, songs: Song[], allVideos: RecordingVideo[]): ArtistDetail {
  const artistVideos = allVideos.filter(({ artistId }) => artistId === artist.id)
  const songVersions = songs.map((song): SongVersions => {
    const videos = artistVideos.filter(({ songId }) => songId === song.id)
    return { song, recordings: toRecordings(videos), videoCount: videos.length }
  })
  // 한 영상에 여러 찬양이 들어 있으면 한 번만 보여 준다.
  const recentVideos = new Map(
    artistVideos
      .filter(({ videoType }) => videoType !== 'instrument')
      .map((video) => [video.videoId, video]),
  )
  return {
    artist,
    originalSongs: songVersions.filter(({ song }) => song.originalArtistId === artist.id),
    coverSongs: songVersions
      .filter(({ song, videoCount }) => song.originalArtistId !== artist.id && videoCount > 0)
      .toSorted((a, b) => b.videoCount - a.videoCount),
    recentVideos: [...recentVideos.values()].slice(0, MAX_RECENT_VIDEOS),
  }
}

export async function getArtistDetail(artistId: string): Promise<ArtistDetail | null> {
  const [artist, songs, videos] = await Promise.all([
    artistRepository.findById(artistId),
    songRepository.findAll(),
    recordingRepository.findVideos(),
  ])
  return artist && toArtistDetail(artist, songs, videos)
}

/** 이름이나 영문 이름으로 아티스트를 찾는다. */
export async function searchArtists(query: string): Promise<ArtistDetail[]> {
  const phrase = normalizeText(query)
  if (phrase.length < MIN_ARTIST_QUERY_LENGTH) return []

  const [artists, songs, videos] = await Promise.all([
    artistRepository.findAll(),
    songRepository.findAll(),
    recordingRepository.findVideos(),
  ])
  return artists
    .filter(({ name, englishName }) =>
      [name, englishName ?? ''].some((value) => normalizeText(value).includes(phrase)),
    )
    .map((artist) => toArtistDetail(artist, songs, videos))
}

export interface VersionSummary {
  artistNames: string[]
  videoCount: number
}

/** 검색 결과 목록에 쓰는 찬양별 요약. 부른 영상이 없는 찬양은 빠진다. */
export async function getVersionSummaries(): Promise<Map<string, VersionSummary>> {
  const [artists, videos] = await Promise.all([
    artistRepository.findAll(),
    recordingRepository.findVideos(),
  ])
  const names = new Map(artists.map(({ id, name }) => [id, name]))
  const summaries = new Map<string, VersionSummary>()
  for (const { songId, artistId } of videos) {
    const summary = summaries.get(songId) ?? { artistNames: [], videoCount: 0 }
    const name = names.get(artistId)
    if (name && !summary.artistNames.includes(name)) summary.artistNames.push(name)
    summary.videoCount += 1
    summaries.set(songId, summary)
  }
  return summaries
}

/** 이 영상에서 부른 것으로 찾은 찬양과 확인 상태 */
export async function findVideoSongs(videoId: string): Promise<RecordingVideo[]> {
  return (await recordingRepository.findVideos()).filter((video) => video.videoId === videoId)
}
