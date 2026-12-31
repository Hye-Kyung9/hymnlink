import type { WorshipType } from '@/types/worship.types'

export const WORSHIP_TYPE_LABELS: Record<WorshipType, string> = {
  sunday: '주일예배',
  wednesday: '수요예배',
  friday: '금요예배',
  young_adult: '청년부 예배',
  other: '기타',
}

export const WORSHIP_TYPES = Object.keys(WORSHIP_TYPE_LABELS) as WorshipType[]
