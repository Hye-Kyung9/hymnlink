import type { ThemeId } from '@/constants/themes'
import type { BibleReference } from '@/types/bible.types'

/**
 * 연결의 출처.
 * - editor: 사람이 직접 검토해 승인한 연결
 * - ai: AI가 추론했고 아직 사람이 검토하지 않은 연결
 */
export type LinkSource = 'editor' | 'ai'

/** 찬양과 성경 구절의 다대다 관계를 담는 연결 레코드 */
export interface SongBibleLink {
  songId: string
  bibleReferenceId: string
  /** 말씀의 문맥과 찬양의 메시지가 이어지는 이유 */
  reason: string
  source: LinkSource
}

/** 가사 데이터를 가지고 있는지. pending은 이용 허락을 기다리는 상태다. */
export type LyricsStatus = 'available' | 'unavailable' | 'pending'

export type LyricsPermissionStatus =
  'licensed' | 'public_domain' | 'user_supplied_pending_review' | 'unavailable'

/**
 * 추천에 쓸 근거가 있는지.
 * - ready: 등록된 주제·키워드·메시지가 있어 추천한다.
 * - insufficient_data: 근거가 부족해 추천하지 않는다.
 */
export type RecommendationStatus = 'ready' | 'insufficient_data'

/** 저장 형태. 성경 구절은 포함하지 않고 SongBibleLink로 연결한다. */
export interface SongRecord {
  id: string
  title: string
  /** 영문 제목 등 같은 곡을 부르는 다른 제목 */
  alternateTitles: string[]
  /** 원곡 아티스트. 찬송가는 작사자다. */
  originalArtistId: string
  /** 확인되지 않은 정보는 추측하지 않고 null로 둔다. */
  album: string | null
  releaseYear: number | null
  themes: ThemeId[]
  keywords: string[]
  summary: string
  /**
   * 공식 채널에서 확인한 영상만 등록한다.
   * 썸네일과 업로드 날짜는 YouTube 정책상 30일 넘게 보관할 수 없어 저장하지 않고 그때그때 조회한다.
   */
  youtubeVideoId: string | null
  /** 가사 원문은 이용 권한이 확인되기 전까지 저장하거나 보여 주지 않는다. */
  lyricsStatus: LyricsStatus
  lyricsSource: string | null
  lyricsPermissionStatus: LyricsPermissionStatus
  recommendationStatus: RecommendationStatus
  spotifyUrl: string | null
  createdAt: string
}

export interface LinkedBibleReference extends BibleReference {
  reason: string
  source: LinkSource
}

/** 화면에서 사용하는 형태. Repository가 아티스트 이름과 연결된 구절을 합쳐서 반환한다. */
export interface Song extends SongRecord {
  /** 원곡 아티스트의 이름 */
  artist: string
  youtubeUrl: string | null
  bibleReferences: LinkedBibleReference[]
}
