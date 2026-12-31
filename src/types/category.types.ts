import type { ThemeId } from '@/constants/themes'
import type { BibleReference } from '@/types/bible.types'

export interface CategoryRecord {
  id: ThemeId
  name: string
  description: string
  /** Lucide 아이콘 이름 */
  icon: string
  keywords: string[]
  relatedBibleReferenceIds: string[]
}

export interface Category extends Omit<CategoryRecord, 'relatedBibleReferenceIds'> {
  relatedBibleReferences: BibleReference[]
}
