import { z } from 'zod'

import { BIBLE_BOOKS } from '../../src/constants/bibleBooks.ts'
import type { BibleBookFile, BibleVerseRecord } from '../../src/types/bible.types.ts'

/** 원본은 책 66개가 성경 순서대로 있고, 장과 절은 배열 순서가 곧 번호다. */
const sourceSchema = z.array(z.object({ name: z.string(), chapters: z.array(z.array(z.string())) }))

const MERGED_PATTERN = /^\((\d+)절에 포함되어 있음\)$/
const OMITTED_MARK = '(없음)'

/** 본문은 한 글자도 고치지 않는다. 본문이 아닌 안내 표시만 상태로 바꾼다. */
function toVerseRecord(text: string, index: number): BibleVerseRecord {
  const verse = index + 1
  if (text === OMITTED_MARK) return { verse, omitted: true }
  const merged = MERGED_PATTERN.exec(text)
  return merged ? { verse, mergedInto: Number(merged[1]) } : { verse, text }
}

/** 원본에 없는 책은 만들지 않는다. 빠진 책은 검증에서 드러난다. */
export function convertSource(source: unknown): BibleBookFile[] {
  return sourceSchema.parse(source).map(({ name, chapters }, bookIndex) => {
    const book = BIBLE_BOOKS[bookIndex]
    if (!book || ![book.name, ...book.aliases].includes(name.trim())) {
      throw new Error(`${bookIndex + 1}번째 책이 맞지 않습니다: ${name} (예상: ${book?.name})`)
    }
    return {
      translation: 'KRV',
      bookId: book.id,
      bookName: book.name,
      testament: book.testament,
      chapters: chapters.map((verses, chapterIndex) => ({
        chapter: chapterIndex + 1,
        verses: verses.map(toVerseRecord),
      })),
    }
  })
}
