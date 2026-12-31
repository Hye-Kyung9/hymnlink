import type { ThemeId } from '@/constants/themes'
import type { LinkSource } from '@/types/song.types'

/** 개역한글. 다른 번역본은 이용 조건을 확인한 뒤에 추가한다. */
export type TranslationCode = 'KRV'

export type Testament = 'OT' | 'NT'

/**
 * 절의 상태.
 * - text: 본문이 있는 절
 * - merged: 본문이 앞 절에 합쳐져 있는 절
 * - omitted: 이 번역본이 '없음'으로 표시한 절
 */
export type VerseStatus = 'text' | 'merged' | 'omitted'

/** 성경 본문 한 절. 추천에 쓰는 정보는 섞지 않는다. */
export interface BibleVerse {
  translation: TranslationCode
  bookId: string
  bookName: string
  testament: Testament
  chapter: number
  verse: number
  /** status가 text가 아니면 빈 문자열 */
  text: string
  status: VerseStatus
  /** 본문이 합쳐져 있는 절 번호 */
  mergedInto: number | null
}

/** 책별 JSON의 한 절. 책과 장에서 알 수 있는 값은 되풀이하지 않는다. */
export type BibleVerseRecord =
  | { verse: number; text: string }
  | { verse: number; mergedInto: number }
  | { verse: number; omitted: true }

export interface BibleChapterRecord {
  chapter: number
  verses: BibleVerseRecord[]
}

/** public/data/bible/krv/{bookId}.json */
export interface BibleBookFile {
  translation: TranslationCode
  bookId: string
  bookName: string
  testament: Testament
  chapters: BibleChapterRecord[]
}

export interface PassageLocation {
  bookId: string
  chapter: number
  verseStart: number
  verseEnd: number
}

/** 구절별 추천 메타데이터의 저장 형태. 찬양 연결은 SongBibleLink에 따로 있다. */
export interface PassageMetadataRecord extends PassageLocation {
  id: string
  themes: ThemeId[]
  keywords: string[]
  summary: string
}

export interface RelatedSong {
  songId: string
  reason: string
  source: LinkSource
}

export interface PassageMetadata extends PassageMetadataRecord {
  relatedSongs: RelatedSong[]
}

/** 화면과 추천에서 쓰는 형태. Repository가 메타데이터에 책 이름과 본문을 합쳐서 반환한다. */
export interface BibleReference extends PassageMetadata {
  bookName: string
  text: string
}
