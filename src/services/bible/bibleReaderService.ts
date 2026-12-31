import { BIBLE_BOOKS, findBibleBook, type BibleBook } from '@/constants/bibleBooks'
import { bibleTextRepository } from '@/data/repositories/bibleTextRepository'
import { formatParsedReference, parseBibleReference } from '@/services/bible/bibleReferenceParser'
import type { BibleVerse } from '@/types/bible.types'

export interface ChapterLocation {
  book: BibleBook
  chapter: number
}

export interface BibleChapter extends ChapterLocation {
  verses: BibleVerse[]
}

/** 주소에 적힌 값이 실제로 있는 장이 아니면 null */
export function findChapterLocation(bookId: string, chapter: string): ChapterLocation | null {
  const book = findBibleBook(bookId)
  const number = Number(chapter)
  if (!book || !Number.isInteger(number) || number < 1 || number > book.chapterCount) return null
  return { book, chapter: number }
}

/** 책의 처음과 끝에서는 앞뒤 책으로 이어진다. */
export function getAdjacentChapters({ book, chapter }: ChapterLocation): {
  previous: ChapterLocation | null
  next: ChapterLocation | null
} {
  const order = BIBLE_BOOKS.indexOf(book)
  const previousBook = BIBLE_BOOKS[order - 1]
  const nextBook = BIBLE_BOOKS[order + 1]
  return {
    previous:
      chapter > 1
        ? { book, chapter: chapter - 1 }
        : previousBook
          ? { book: previousBook, chapter: previousBook.chapterCount }
          : null,
    next:
      chapter < book.chapterCount
        ? { book, chapter: chapter + 1 }
        : nextBook
          ? { book: nextBook, chapter: 1 }
          : null,
  }
}

export async function getChapterVerses(bookId: string, chapter: number): Promise<BibleVerse[]> {
  const verses = await bibleTextRepository.findChapter(bookId, chapter)
  if (verses.length === 0) throw new Error(`본문이 없는 장입니다: ${bookId} ${chapter}`)
  return verses
}

export interface QuickLinks {
  /** 이름에 검색어가 들어 있는 책 */
  books: BibleBook[]
  /** 구절 표기면 바로 열 수 있는 위치 */
  location: {
    bookId: string
    chapter: number
    verse: number | undefined
    verseEnd: number | undefined
    label: string
  } | null
  /** 장까지 적은 구절 표기. 본문에서 단어로 찾지 않는다. */
  isReference: boolean
}

/** 성경 읽기 화면의 검색어에서 바로 갈 수 있는 책과 구절을 찾는다. */
export function findQuickLinks(query: string): QuickLinks {
  const parsed = parseBibleReference(query)
  if (parsed && parsed.chapter !== null) {
    const { book, chapter, verses } = parsed
    const isValid = chapter >= 1 && chapter <= book.chapterCount
    return {
      books: [],
      location: isValid
        ? {
            bookId: book.id,
            chapter,
            verse: verses?.start,
            verseEnd: verses?.end,
            label: formatParsedReference(parsed),
          }
        : null,
      isReference: true,
    }
  }
  return {
    books: BIBLE_BOOKS.filter(
      ({ name, aliases }) => name.includes(query) || aliases.includes(query),
    ),
    location: null,
    isReference: false,
  }
}
