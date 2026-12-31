import { BIBLE_BOOKS } from '../../src/constants/bibleBooks.ts'
import type { BibleBookFile, BibleVerseRecord } from '../../src/types/bible.types.ts'
import { bibleBookSchema, type BibleManifest } from './bibleSchema.ts'

export const EXPECTED = { BOOKS: 66, OT: 39, NT: 27, CHAPTERS: 1189 }

export interface ValidationReport {
  errors: string[]
  missingBooks: string[]
  missingChapters: string[]
  counts: {
    books: number
    ot: number
    nt: number
    chapters: number
    verses: number
    merged: number
    omitted: number
  }
}

/** 1부터 max까지의 번호 중 빠진 것 */
function findMissing(numbers: Set<number>, max: number) {
  return Array.from({ length: max }, (_, index) => index + 1).filter((n) => !numbers.has(n))
}

function findDuplicates(numbers: number[]) {
  return [...new Set(numbers.filter((n, index) => numbers.indexOf(n) !== index))]
}

function validateVerses(label: string, verses: BibleVerseRecord[], expectedCount?: number) {
  const errors: string[] = []
  const numbers = verses.map(({ verse }) => verse)
  const last = Math.max(0, ...numbers, expectedCount ?? 0)

  const missing = findMissing(new Set(numbers), last)
  if (verses.length === 0) errors.push(`${label}: 절이 하나도 없음`)
  else if (missing.length > 0) errors.push(`${label}: 누락된 절 ${missing.join(', ')}`)

  const duplicates = findDuplicates(numbers)
  if (duplicates.length > 0) errors.push(`${label}: 중복된 절 ${duplicates.join(', ')}`)

  if (expectedCount !== undefined && last > expectedCount) {
    errors.push(`${label}: 절이 ${expectedCount}개여야 하는데 ${last}절까지 있음`)
  }

  for (const record of verses) {
    if ('text' in record && record.text.trim() === '') {
      errors.push(`${label} ${record.verse}절: 빈 본문`)
    }
    if ('mergedInto' in record) {
      const target = verses.find(({ verse }) => verse === record.mergedInto)
      if (!target || !('text' in target) || record.mergedInto >= record.verse) {
        errors.push(`${label} ${record.verse}절: 합쳐진 ${record.mergedInto}절에 본문이 없음`)
      }
    }
  }
  return errors
}

/** files는 책 코드별 JSON 내용이다. 형식이 틀린 파일이 있어도 끝까지 검사해 모두 알려 준다. */
export function validateBible(
  files: Map<string, unknown>,
  manifest: BibleManifest | null = null,
): ValidationReport {
  const errors: string[] = []
  const missingBooks: string[] = []
  const missingChapters: string[] = []
  const books: BibleBookFile[] = []

  for (const fileId of files.keys()) {
    if (!BIBLE_BOOKS.some(({ id }) => id === fileId)) errors.push(`알 수 없는 책 파일: ${fileId}`)
  }

  for (const { id, name, testament, chapterCount } of BIBLE_BOOKS) {
    if (!files.has(id)) {
      missingBooks.push(name)
      continue
    }
    const parsed = bibleBookSchema.safeParse(files.get(id))
    if (!parsed.success) {
      for (const { path, message } of parsed.error.issues) {
        errors.push(`${name} 형식 오류: ${path.join('.') || '파일 전체'} - ${message}`)
      }
      continue
    }

    const book = parsed.data
    books.push(book)
    if (book.bookId !== id || book.bookName !== name || book.testament !== testament) {
      errors.push(
        `${name}: 책 정보가 ${book.bookId}/${book.bookName}/${book.testament}로 되어 있음`,
      )
    }

    const chapterNumbers = book.chapters.map(({ chapter }) => chapter)
    const missing = findMissing(new Set(chapterNumbers), chapterCount)
    missingChapters.push(...missing.map((chapter) => `${name} ${chapter}`))
    for (const chapter of findDuplicates(chapterNumbers))
      errors.push(`${name} ${chapter}: 중복된 장`)
    for (const { chapter, verses } of book.chapters) {
      if (chapter > chapterCount) errors.push(`${name} ${chapter}: 없는 장`)
      const expectedCount = manifest?.verseCounts[id]?.[chapter - 1]
      errors.push(...validateVerses(`${name} ${chapter}`, verses, expectedCount))
    }
  }

  const chapters = books.flatMap((book) => book.chapters)
  const verses = chapters.flatMap((chapter) => chapter.verses)
  return {
    errors,
    missingBooks,
    missingChapters,
    counts: {
      books: books.length,
      ot: books.filter(({ testament }) => testament === 'OT').length,
      nt: books.filter(({ testament }) => testament === 'NT').length,
      chapters: chapters.length,
      verses: verses.length,
      merged: verses.filter((verse) => 'mergedInto' in verse).length,
      omitted: verses.filter((verse) => 'omitted' in verse).length,
    },
  }
}

export function isComplete({ errors, missingBooks, missingChapters, counts }: ValidationReport) {
  return (
    errors.length + missingBooks.length + missingChapters.length === 0 &&
    counts.books === EXPECTED.BOOKS &&
    counts.ot === EXPECTED.OT &&
    counts.nt === EXPECTED.NT &&
    counts.chapters === EXPECTED.CHAPTERS
  )
}

const MAX_PRINTED_ERRORS = 100

export function formatReport(report: ValidationReport) {
  const { counts, errors, missingBooks, missingChapters } = report
  return [
    `책 ${counts.books}/${EXPECTED.BOOKS} (구약 ${counts.ot}/${EXPECTED.OT}, 신약 ${counts.nt}/${EXPECTED.NT})`,
    `장 ${counts.chapters}/${EXPECTED.CHAPTERS}`,
    `절 ${counts.verses} (앞 절에 합쳐진 절 ${counts.merged}, '없음' 절 ${counts.omitted})`,
    ...(missingBooks.length > 0 ? [`누락된 책: ${missingBooks.join(', ')}`] : []),
    ...(missingChapters.length > 0 ? [`누락된 장: ${missingChapters.join(', ')}`] : []),
    ...errors.slice(0, MAX_PRINTED_ERRORS).map((error) => `오류: ${error}`),
    ...(errors.length > MAX_PRINTED_ERRORS
      ? [`그 밖의 오류 ${errors.length - MAX_PRINTED_ERRORS}개`]
      : []),
    isComplete(report) ? '결과: 완전함' : '결과: 불완전함',
  ].join('\n')
}
