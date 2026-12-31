import { PASSAGE_METADATA } from '../../src/data/mock/passageMetadata.ts'
import type { BibleBookFile } from '../../src/types/bible.types.ts'

/**
 * 추천 구절의 본문만 뽑는다.
 * 홈이나 찬양 화면이 짧은 구절을 보여 주려고 책 파일을 통째로 받지 않게 하기 위해서다.
 */
export function extractPassageTexts(books: BibleBookFile[]): Record<string, string> {
  return Object.fromEntries(
    PASSAGE_METADATA.map(({ id, bookId, chapter, verseStart, verseEnd }) => {
      const verses = books
        .find((book) => book.bookId === bookId)
        ?.chapters.find((record) => record.chapter === chapter)
        ?.verses.filter(({ verse }) => verse >= verseStart && verse <= verseEnd)
      if (verses?.length !== verseEnd - verseStart + 1) throw new Error(`본문이 없는 구절: ${id}`)
      return [id, verses.flatMap((verse) => ('text' in verse ? verse.text : [])).join(' ')]
    }),
  )
}
