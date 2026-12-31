import type { BibleBook } from '@/constants/bibleBooks'
import type { ThemeId } from '@/constants/themes'
import { bibleRepository } from '@/data/repositories/bibleRepository'
import { bibleTextRepository } from '@/data/repositories/bibleTextRepository'
import { categoryRepository } from '@/data/repositories/categoryRepository'
import { parseBibleReference, type ParsedReference } from '@/services/bible/bibleReferenceParser'
import { findPassagesByKeyword, findPassagesByText } from '@/services/bible/passageMatcher'
import { analyzeText } from '@/services/bible/textAnalyzer'
import { searchVerses } from '@/services/bible/verseSearchService'
import type { BibleReference, BibleVerse } from '@/types/bible.types'
import { formatChapter, formatReference, getChapterUnit } from '@/utils/formatReference'
import { normalizeText } from '@/utils/normalizeText'
import { getParticle } from '@/utils/particle'

/** 이보다 짧은 입력은 본문이 아니라 검색어로 본다. */
const MIN_ANALYZABLE_LENGTH = 20
const MIN_PASTED_LENGTH = 15

/** 추천 메타데이터가 없는 구절. 주제와 키워드는 본문의 단어로 추정한 값이다. */
export interface VersesResult {
  status: 'verses'
  label: string
  verses: BibleVerse[]
  themes: ThemeId[]
  keywords: string[]
  /** 요청한 범위와 겹쳐 추천 기준으로 삼은 구절. 주제와 키워드에 이 구절들의 것이 들어 있다. */
  bases: BibleReference[]
  /** 절을 적지 않고 장 전체를 찾았는지 */
  isWholeChapter: boolean
  /** 요청한 범위와 보여 주는 범위가 다르면 그 까닭 */
  notice: string | null
}

export type BibleSearchResult =
  /** isTextQuery면 성경 전체 본문에서 찾은 절도 함께 보여 준다. */
  | { status: 'found'; passages: BibleReference[]; isTextQuery: boolean }
  | VersesResult
  /** 책 이름만 입력했고 추천 메타데이터가 있는 구절이 없는 경우 */
  | { status: 'book'; book: BibleBook }
  /** 추천 메타데이터가 있는 구절에는 없지만 성경 본문에는 있는 경우 */
  | { status: 'matches' }
  /** 성경 구절은 아니지만 입력한 글에서 주제를 찾은 경우 */
  | { status: 'analyzed'; text: string; themes: ThemeId[]; keywords: string[] }
  | { status: 'invalid'; message: string }
  | { status: 'empty' }

async function toVersesResult(
  label: string,
  verses: BibleVerse[],
  options: Partial<Pick<VersesResult, 'bases' | 'isWholeChapter' | 'notice'>> = {},
): Promise<VersesResult> {
  const { bases = [], isWholeChapter = false, notice = null } = options
  // 등록된 구절이 담지 않은 절의 내용도 추천에 반영되도록, 나머지 절은 본문의 단어로 추정한다.
  const uncovered = verses.filter(
    ({ verse }) => !bases.some((base) => base.verseStart <= verse && verse <= base.verseEnd),
  )
  const estimated = analyzeText(
    uncovered.map(({ text }) => text).join(' '),
    await categoryRepository.findAll(),
    await bibleRepository.findAll(),
  )
  const sources = [...bases, estimated]
  return {
    status: 'verses',
    label,
    verses,
    themes: [...new Set(sources.flatMap(({ themes }) => themes))],
    keywords: [...new Set(sources.flatMap(({ keywords }) => keywords))],
    bases,
    isWholeChapter,
    notice,
  }
}

function findOverlapping(
  passages: BibleReference[],
  bookId: string,
  chapter: number,
  range: { start: number; end: number },
) {
  return passages.filter(
    (passage) =>
      passage.bookId === bookId &&
      passage.chapter === chapter &&
      passage.verseStart <= range.end &&
      passage.verseEnd >= range.start,
  )
}

/** 요청한 절을 그대로 보여 준다. 앞 절에 합쳐진 절에서 시작하면 본문이 있는 절부터 보여 준다. */
async function findVerses(
  { id, name }: BibleBook,
  chapter: number,
  range: { start: number; end: number },
  passages: BibleReference[],
): Promise<BibleSearchResult> {
  const chapterVerses = await bibleTextRepository.findChapter(id, chapter)
  const requested = chapterVerses.find(({ verse }) => verse === range.start)
  const chapterLabel = formatChapter(name, chapter)
  const lengthNotice = `${chapterLabel}${getParticle(chapterLabel, '은/는')} ${chapterVerses.length}절까지 있습니다.`
  if (!requested) return { status: 'invalid', message: lengthNotice }

  const verseStart = requested.mergedInto ?? range.start
  const verseEnd = Math.min(range.end, chapterVerses.length)
  return toVersesResult(
    formatReference({ bookName: name, chapter, verseStart, verseEnd }),
    chapterVerses.filter(({ verse }) => verse >= verseStart && verse <= verseEnd),
    {
      bases: findOverlapping(passages, id, chapter, { start: verseStart, end: verseEnd }),
      notice: range.end > chapterVerses.length ? lengthNotice : null,
    },
  )
}

async function searchByReference(
  { book, chapter, verses }: ParsedReference,
  passages: BibleReference[],
): Promise<BibleSearchResult> {
  if (chapter !== null && (chapter < 1 || chapter > book.chapterCount)) {
    return {
      status: 'invalid',
      message: `${book.name}${getParticle(book.name, '은/는')} ${book.chapterCount}${getChapterUnit(book.name)}까지 있습니다.`,
    }
  }

  // 절까지 적었으면 요청한 범위만 보여 준다. 등록된 구절과 범위가 똑같을 때만 그 구절을 그대로 쓴다.
  const registered = passages.filter(
    (passage) =>
      passage.bookId === book.id &&
      (chapter === null || passage.chapter === chapter) &&
      (!verses || (passage.verseStart === verses.start && passage.verseEnd === verses.end)),
  )
  if (registered.length > 0) return { status: 'found', passages: registered, isTextQuery: false }

  if (chapter === null) return { status: 'book', book }
  if (verses) return findVerses(book, chapter, verses, passages)
  return toVersesResult(
    formatChapter(book.name, chapter),
    await bibleTextRepository.findChapter(book.id, chapter),
    { isWholeChapter: true },
  )
}

/** 붙여 넣은 본문이 성경의 어느 구절인지 찾는다. */
async function searchByPastedText(text: string): Promise<BibleSearchResult | null> {
  if (normalizeText(text).length < MIN_PASTED_LENGTH) return null
  const verses = await bibleTextRepository.findSimilarVerses(text)
  const [first, last] = [verses[0], verses.at(-1)]
  if (!first || !last) return null
  const { bookName, chapter } = first
  return toVersesResult(
    formatReference({ bookName, chapter, verseStart: first.verse, verseEnd: last.verse }),
    verses,
  )
}

/** 구절 표기, 키워드, 붙여 넣은 본문을 구분해 검색한다. */
export async function searchBible(query: string): Promise<BibleSearchResult> {
  const passages = await bibleRepository.findAll()

  const parsed = parseBibleReference(query)
  if (parsed) return searchByReference(parsed, passages)

  const sameText = findPassagesByText(passages, query)
  if (sameText.length > 0) return { status: 'found', passages: sameText, isTextQuery: false }

  const byKeyword = findPassagesByKeyword(passages, query)
  if (byKeyword.length > 0) return { status: 'found', passages: byKeyword, isTextQuery: true }

  // 긴 글은 단어 검색보다 어느 구절인지 알려 주는 편이 낫다.
  const pasted = await searchByPastedText(query)
  if (pasted) return pasted
  if ((await searchVerses(query, 1)).total > 0) return { status: 'matches' }

  if (query.length >= MIN_ANALYZABLE_LENGTH) {
    const { themes, keywords } = analyzeText(query, await categoryRepository.findAll(), passages)
    if (themes.length > 0) return { status: 'analyzed', text: query, themes, keywords }
  }

  return { status: 'empty' }
}
