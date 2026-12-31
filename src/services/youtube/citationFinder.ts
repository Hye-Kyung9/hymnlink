import { BIBLE_BOOKS, type BibleBook } from '@/constants/bibleBooks'
import { ENGLISH_BOOK_NAMES } from '@/constants/englishBookNames'
import type { ParsedReference } from '@/services/bible/bibleReferenceParser'

/** 일상어나 곡 제목의 끝과 구별되지 않는 약어. '나 3:45'는 나훔이 아니라 재생 시각일 수 있다. */
const AMBIGUOUS_ALIASES = ['나', '단', '유', '말', '호', '합', '미', '학', '습', '욜', '애']
/** 장만 적어도 구절로 볼 수 있는 책. 다른 책은 '장'이나 절 번호가 있어야 한다. */
const PSALMS_ID = 'PSA'

const BOOKS_BY_NAME = new Map<string, BibleBook>(
  BIBLE_BOOKS.flatMap((book) =>
    [
      book.name,
      ...book.aliases.filter((alias) => !AMBIGUOUS_ALIASES.includes(alias)),
      ENGLISH_BOOK_NAMES[book.id] ?? '',
      ...(book.id === PSALMS_ID ? ['Psalms'] : []),
    ]
      .filter(Boolean)
      .map((name): [string, BibleBook] => [toNameKey(name), book]),
  ),
)

function toNameKey(name: string) {
  return name.toLowerCase().replace(/\s/g, '')
}

const NAME_PATTERN = [...BOOKS_BY_NAME.keys()]
  .toSorted((a, b) => b.length - a.length)
  // '고린도 전서', '1Corinthians'처럼 띄어쓰기가 달라도 읽는다.
  .map((name) => [...name].join('\\s?'))
  .join('|')

/** 마 6:33, 시편 23편, 고린도전서 13장 4절~7절, Psalm 23:1-3 */
const CITATION_PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}])(${NAME_PATTERN})\\.?\\s*([1-9]\\d{0,2})(?!\\d)` +
    '(\\s*[장편:])?(?:\\s*([1-9]\\d{0,2})(?!\\d)\\s*절?(?:\\s*[-~–—]\\s*([1-9]\\d{0,2})(?![\\d:]))?)?',
  'giu',
)

function toKey({ book, chapter, verses }: ParsedReference) {
  return [book.id, chapter, verses?.start, verses?.end].join('-')
}

/** 글에 적힌 성경 구절 표기를 나온 순서대로 찾는다. */
export function findCitations(text: string): ParsedReference[] {
  const citations = new Map<string, ParsedReference>()

  for (const match of text.normalize('NFC').matchAll(CITATION_PATTERN)) {
    const [, name = '', chapterText, separator, startText, endText] = match
    const book = BOOKS_BY_NAME.get(toNameKey(name))
    const chapter = Number(chapterText)
    if (!book || chapter > book.chapterCount) continue
    if (!separator && book.id !== PSALMS_ID) continue
    // 'John 3:' 뒤에 0으로 시작하는 수가 오면 재생 시각이다.
    if (separator?.trim() === ':' && !startText) continue

    const start = Number(startText)
    const end = Number(endText ?? startText)
    const citation: ParsedReference = {
      book,
      chapter,
      verses:
        separator && startText ? { start: Math.min(start, end), end: Math.max(start, end) } : null,
    }
    citations.set(toKey(citation), citation)
  }

  return [...citations.values()]
}
