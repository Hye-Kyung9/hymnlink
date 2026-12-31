import { BIBLE_BOOKS, type BibleBook } from '@/constants/bibleBooks'
import { formatChapter, formatReference } from '@/utils/formatReference'

export interface ParsedReference {
  book: BibleBook
  /** 책 이름만 입력하면 null */
  chapter: number | null
  verses: { start: number; end: number } | null
}

/** 23편 1절, 23:1-3, 23장, 23 1, 6장 31절부터 34절까지 */
const LOCATION_PATTERN =
  /^(\d+)(?:\s*(?:편|장|[:.])|\s|$)\s*(?:(\d+)\s*절?(?:\s*(?:[-~–—∼～]|부터|에서)\s*(\d+)\s*절?(?:\s*까지)?)?)?$/

/** '요한일서'가 '요'로 잘못 읽히지 않도록 긴 이름부터 비교한다. */
const BOOK_NAMES = BIBLE_BOOKS.flatMap((book) =>
  [book.name, ...book.aliases].map((name) => ({ name, book })),
).toSorted((a, b) => b.name.length - a.name.length)

/** 성경 구절 표기가 아니면 null을 반환한다. */
export function parseBibleReference(input: string): ParsedReference | null {
  const query = input.normalize('NFC').trim()

  for (const { name, book } of BOOK_NAMES) {
    if (!query.startsWith(name)) continue

    const location = query.slice(name.length).trim()
    if (!location) {
      if (name === book.name) return { book, chapter: null, verses: null }
      continue
    }

    const match = LOCATION_PATTERN.exec(location)
    if (!match) continue

    const [, chapter, verseStart, verseEnd] = match
    const start = Number(verseStart)
    const end = Number(verseEnd ?? verseStart)
    return {
      book,
      chapter: Number(chapter),
      verses: verseStart ? { start: Math.min(start, end), end: Math.max(start, end) } : null,
    }
  }

  return null
}

/** 예: 시편, 시편 23편, 요한복음 3장, 요한복음 3:16 */
export function formatParsedReference({ book, chapter, verses }: ParsedReference) {
  if (chapter === null) return book.name
  if (!verses) return formatChapter(book.name, chapter)
  return formatReference({
    bookName: book.name,
    chapter,
    verseStart: verses.start,
    verseEnd: verses.end,
  })
}
