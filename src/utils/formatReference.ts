import type { BibleReference } from '@/types/bible.types'

type ReferenceLocation = Pick<BibleReference, 'book' | 'chapter' | 'verseStart' | 'verseEnd'>

/** 예: 시편 23:1-3, 이사야 40:31 */
export function formatReference({ book, chapter, verseStart, verseEnd }: ReferenceLocation) {
  const verses = verseStart === verseEnd ? verseStart : `${verseStart}-${verseEnd}`
  return `${book} ${chapter}:${verses}`
}
