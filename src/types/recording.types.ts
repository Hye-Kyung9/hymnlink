import type { Artist } from '@/types/artist.types'
import type { Song } from '@/types/song.types'

export type VersionType =
  'original' | 'cover' | 'live' | 'acoustic' | 'arrangement' | 'instrumental'

/**
 * 영상과 찬양의 연결을 확인한 정도.
 * - pending: 공식 채널에서 제목과 설명으로 자동으로 찾았고 사람이 아직 보지 않음
 * - reviewed: 사람이 같은 곡인지 확인함
 * - verified: 곡과 버전 종류까지 확인함
 * - rejected: 잘못된 연결. 화면에 보여 주지 않고 다시 수집해도 되살리지 않는다.
 */
export type VerificationStatus = 'pending' | 'reviewed' | 'verified' | 'rejected'

export type RecordingVideoType = 'performance' | 'lyric' | 'instrument'

/**
 * 수집 스크립트가 적는 형태. YouTube 정책상 30일 넘게 보관할 수 없는
 * 제목, 썸네일, 업로드 날짜는 적지 않고 화면을 열 때 조회한다.
 */
export interface CollectedVideo {
  songId: string
  artistId: string
  videoId: string
  versionType: VersionType
  videoType: RecordingVideoType
  /** 다른 곡과 이어서 부른 영상 */
  isMedley: boolean
  addedAt: string
}

export interface RecordingVideo extends Omit<CollectedVideo, 'addedAt'> {
  verificationStatus: Exclude<VerificationStatus, 'rejected'>
}

/** 한 찬양을 한 아티스트가 부른 버전. 같은 종류의 영상이 여러 개 달릴 수 있다. */
export interface Recording {
  id: string
  songId: string
  artistId: string
  versionType: VersionType
  videos: RecordingVideo[]
}

/** 한 찬양을 부른 아티스트와 그 버전들 */
export interface ArtistVersions {
  artist: Artist
  isOriginal: boolean
  recordings: Recording[]
  videoCount: number
}

/** 한 아티스트가 부른 찬양과 그 버전들 */
export interface SongVersions {
  song: Song
  recordings: Recording[]
  videoCount: number
}
