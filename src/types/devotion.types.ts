import type { WorshipType } from '@/types/worship.types'

/** 사용자가 직접 쓰는 글. 모두 비워 둘 수 있다. */
export interface DevotionTexts {
  /** 목사님이나 예배 담당자에게 받은 말씀 */
  receivedWord: string
  keyPoints: string
  repeatedWords: string
  strikingVerses: string
  background: string
  meditation: string
  insight: string
  application: string
  /** 하나님께서 주시는 마음 */
  receivedHeart: string
  coreMessage: string
  sharedWord: string
  worshipDirection: string
  worshipPrayer: string
  intercession: string
}

export type DevotionTextField = keyof DevotionTexts

export type DevotionStatus = 'draft' | 'completed'

export interface Devotion extends DevotionTexts {
  id: string
  title: string
  /** YYYY-MM-DD */
  worshipDate: string | null
  worshipType: WorshipType | null
  worshipTopic: string
  status: DevotionStatus
  /** 지금은 모두 private이다. 공유 기능을 만들 때 사용자가 직접 고른 묵상만 shared로 바꾼다. */
  visibility: 'private' | 'shared'
  createdAt: string
  updatedAt: string
}

/** 저장 시각이 정해지기 전의 묵상 */
export type DevotionDraft = Omit<Devotion, 'createdAt' | 'updatedAt'>

export type DevotionChanges = Partial<Omit<DevotionDraft, 'id'>>
