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
  /** 일부가 겹쳐 추천 기준으로 삼은 구절. 있으면 주제와 키워드도 이 구절의 것이다. */
  basis: BibleReference | null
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
  basis: BibleReference | null,
): Promise<VersesResult> {
  const { themes, keywords } =
    basis ??
    analyzeText(
      verses.map(({ text }) => text).join(' '),
      await categoryRepository.findAll(),
      await bibleRepository.findAll(),
    )
  return { status: 'verses', label, verses, themes, keywords, basis }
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
  if (!requested) {
    const label = formatChapter(name, chapter)
    return {
      status: 'invalid',
      message: `${label}${getParticle(label, '은/는')} ${chapterVerses.length}절까지 있습니다.`,
    }
  }

  const verseStart = requested.mergedInto ?? range.start
  const verseEnd = Math.min(range.end, chapterVerses.length)
  const label = formatReference({ bookName: name, chapter, verseStart, verseEnd })
  const basis = passages.find(
    (passage) =>
      passage.bookId === id &&
      passage.chapter === chapter &&
      passage.verseStart <= verseEnd &&
      passage.verseEnd >= verseStart,
  )
  return toVersesResult(
    label,
    chapterVerses.filter(({ verse }) => verse >= verseStart && verse <= verseEnd),
    basis ?? null,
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

  // 메타데이터가 있는 구절이 요청한 범위를 모두 담고 있으면 그 구절의 추천을 쓴다.
  const registered = passages.filter(
    (passage) =>
      passage.bookId === book.id &&
      (chapter === null || passage.chapter === chapter) &&
      (!verses || (passage.verseStart <= verses.start && passage.verseEnd >= verses.end)),
  )
  if (registered.length > 0) return { status: 'found', passages: registered, isTextQuery: false }

  if (chapter === null) return { status: 'book', book }
  if (verses) return findVerses(book, chapter, verses, passages)
  return toVersesResult(
    formatChapter(book.name, chapter),
    await bibleTextRepository.findChapter(book.id, chapter),
    null,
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
    null,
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
