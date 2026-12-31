import type { BibleReference } from '@/types/bible.types'

type ReferenceLocation = Pick<BibleReference, 'bookName' | 'chapter' | 'verseStart' | 'verseEnd'>

/** 예: 시편 23:1-3, 이사야 40:31 */
export function formatReference({ bookName, chapter, verseStart, verseEnd }: ReferenceLocation) {
  const verses = verseStart === verseEnd ? verseStart : `${verseStart}-${verseEnd}`
  return `${bookName} ${chapter}:${verses}`
}

/** 시편만 장을 '편'으로 센다. */
export function getChapterUnit(bookName: string) {
  return bookName === '시편' ? '편' : '장'
}

/** 예: 시편 23편, 요한복음 3장 */
export function formatChapter(bookName: string, chapter: number) {
  return `${bookName} ${chapter}${getChapterUnit(bookName)}`
}
