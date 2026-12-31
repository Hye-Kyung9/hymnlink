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

/** 저장 형태. 성경 구절은 포함하지 않고 SongBibleLink로 연결한다. */
export interface SongRecord {
  id: string
  title: string
  artist: string
  /** 확인되지 않은 정보는 추측하지 않고 null로 둔다. */
  album: string | null
  releaseYear: number | null
  themes: ThemeId[]
  keywords: string[]
  summary: string
  youtubeUrl: string | null
  spotifyUrl: string | null
  createdAt: string
}

export interface LinkedBibleReference extends BibleReference {
  reason: string
  source: LinkSource
}

/** 화면에서 사용하는 형태. Repository가 연결된 구절을 합쳐서 반환한다. */
export interface Song extends SongRecord {
  bibleReferences: LinkedBibleReference[]
}
