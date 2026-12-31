import type { ThemeId } from '@/constants/themes'
import type { BibleReference } from '@/types/bible.types'

export type CategoryIconName =
  | 'anchor'
  | 'sunrise'
  | 'heart'
  | 'gift'
  | 'hand-heart'
  | 'undo'
  | 'heart-handshake'
  | 'leaf'
  | 'flame'
  | 'life-buoy'
  | 'sun'
  | 'mountain'
  | 'hourglass'
  | 'sprout'
  | 'cloud-rain'
  | 'crown'

export interface CategoryRecord {
  id: ThemeId
  name: string
  description: string
  icon: CategoryIconName
  keywords: string[]
  relatedBibleReferenceIds: string[]
}

export interface Category extends Omit<CategoryRecord, 'relatedBibleReferenceIds'> {
  relatedBibleReferences: BibleReference[]
}
