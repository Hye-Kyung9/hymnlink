import type { DevotionTexts, DevotionStatus } from '@/types/devotion.types'
import type { SetlistSong } from '@/types/setlist.types'
import type { WorshipType } from '@/types/worship.types'

/** 예배 준비에 연결한 성경 본문. 원문은 저장하지 않고 성경 데이터에서 읽는다. */
export interface PreparationPassage {
  id: string
  bookId: string
  bookName: string
  chapter: number
  startVerse: number
  endVerse: number
  /** 마음에 남아 따로 표시한 절 */
  strikingVerses: number[]
}

export type PreparationStatus = DevotionStatus

/** 한 번의 예배 준비. 말씀, 묵상, 방향, 찬양 순서를 함께 담는다. */
export interface WorshipPreparation extends DevotionTexts {
  id: string
  title: string
  /** YYYY-MM-DD */
  worshipDate: string | null
  worshipType: WorshipType | null
  worshipTopic: string
  /** 예배 담당자. 비워 둘 수 있다. */
  leader: string
  /** 예전에 콘티에 직접 적은 중심 말씀. 본문을 고르기 전에도 남겨 둔다. */
  bibleReference: string
  passages: PreparationPassage[]
  /** 본문에서 발견한 것 */
  observation: string
  /** 이번 예배에서 나누고 싶은 메시지 */
  desiredMessage: string
  /** 예배 핵심 주제 */
  coreTheme: string
  /** 예배를 준비하며 기억할 사항 */
  reminders: string
  songs: SetlistSong[]
  status: PreparationStatus
  createdAt: string
  updatedAt: string
}

export type PreparationDraft = Omit<WorshipPreparation, 'createdAt' | 'updatedAt'>

export type PreparationChanges = Partial<Omit<PreparationDraft, 'id'>>

export type PreparationTextField =
  | 'observation'
  | 'strikingVerses'
  | 'meditation'
  | 'receivedHeart'
  | 'desiredMessage'
  | 'worshipPrayer'
  | 'intercession'
  | 'coreTheme'
  | 'coreMessage'
  | 'worshipDirection'
  | 'reminders'
  | 'receivedWord'
  | 'keyPoints'
  | 'repeatedWords'
  | 'background'
  | 'insight'
  | 'application'
  | 'sharedWord'
