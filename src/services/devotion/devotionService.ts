import { DEVOTION_TEXT_FIELDS } from '@/constants/devotionSections'
import { WORSHIP_TYPE_LABELS } from '@/constants/worshipTypes'
import { devotionRepository } from '@/data/repositories/devotionRepository'
import type {
  Devotion,
  DevotionChanges,
  DevotionDraft,
  DevotionStatus,
} from '@/types/devotion.types'
import { createId } from '@/utils/createId'
import { toDateKey } from '@/utils/date'
import { toSearchText, toSearchWords } from '@/utils/searchText'

export interface DevotionFilter {
  query: string
  /** null이면 모든 상태 */
  status: DevotionStatus | null
}

export interface DevotionMonth {
  /** YYYY-MM */
  key: string
  devotions: Devotion[]
}

export function createDevotionDraft(): DevotionDraft {
  return {
    id: createId(),
    title: '',
    worshipDate: null,
    worshipType: null,
    worshipTopic: '',
    receivedWord: '',
    keyPoints: '',
    repeatedWords: '',
    strikingVerses: '',
    background: '',
    meditation: '',
    insight: '',
    application: '',
    receivedHeart: '',
    coreMessage: '',
    sharedWord: '',
    worshipDirection: '',
    worshipPrayer: '',
    intercession: '',
    status: 'draft',
    visibility: 'private',
  }
}

/** 최근에 작성한 순서 */
export async function getDevotions(): Promise<Devotion[]> {
  const devotions = await devotionRepository.findAll()
  return devotions.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getDevotion(id: string): Promise<Devotion | null> {
  return devotionRepository.findById(id)
}

export async function saveDevotion(
  draft: DevotionDraft,
  changes: DevotionChanges,
): Promise<Devotion> {
  return devotionRepository.save(draft, changes)
}

export async function deleteDevotion(id: string): Promise<void> {
  return devotionRepository.remove(id)
}

export function isBlankDevotion(devotion: DevotionDraft) {
  const texts = [
    devotion.title,
    devotion.worshipTopic,
    ...DEVOTION_TEXT_FIELDS.map((field) => devotion[field]),
  ]
  return (
    devotion.worshipDate === null &&
    devotion.worshipType === null &&
    texts.every((text) => text.trim() === '')
  )
}

/** 목록에 보여 줄 첫 글. 쓴 글이 없으면 빈 문자열 */
export function getDevotionExcerpt(devotion: DevotionDraft) {
  return DEVOTION_TEXT_FIELDS.map((field) => devotion[field].trim()).find(Boolean) ?? ''
}

/** 여러 단어를 입력하면 모두 들어 있는 묵상만 남긴다. */
export function filterDevotions(devotions: Devotion[], { query, status }: DevotionFilter) {
  const words = toSearchWords(query)
  return devotions.filter((devotion) => {
    if (status && devotion.status !== status) return false
    const searchText = [
      devotion.title,
      devotion.worshipTopic,
      devotion.worshipType ? WORSHIP_TYPE_LABELS[devotion.worshipType] : '',
      ...DEVOTION_TEXT_FIELDS.map((field) => devotion[field]),
    ].map(toSearchText)
    return words.every((word) => searchText.some((text) => text.includes(word)))
  })
}

/** 작성한 달끼리 묶는다. 받은 순서는 유지한다. */
export function groupByMonth(devotions: Devotion[]): DevotionMonth[] {
  const months = new Map<string, Devotion[]>()
  for (const devotion of devotions) {
    const key = toDateKey(new Date(devotion.createdAt)).slice(0, 'YYYY-MM'.length)
    months.set(key, [...(months.get(key) ?? []), devotion])
  }
  return [...months].map(([key, items]) => ({ key, devotions: items }))
}
