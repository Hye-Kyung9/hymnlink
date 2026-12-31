import type { ThemeId } from '@/constants/themes'

export interface BibleReference {
  id: string
  book: string
  chapter: number
  verseStart: number
  verseEnd: number
  text: string
  themes: ThemeId[]
  keywords: string[]
  summary: string
}
