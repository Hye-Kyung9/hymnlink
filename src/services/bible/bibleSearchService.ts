import type { ThemeId } from '@/constants/themes'
import { bibleRepository } from '@/data/repositories/bibleRepository'
import { categoryRepository } from '@/data/repositories/categoryRepository'
import {
  formatParsedReference,
  parseBibleReference,
  type ParsedReference,
} from '@/services/bible/bibleReferenceParser'
import { findPassagesByKeyword, findPassagesByText } from '@/services/bible/passageMatcher'
import { analyzeText } from '@/services/bible/textAnalyzer'
import type { BibleReference } from '@/types/bible.types'
import { getParticle } from '@/utils/particle'

/** 이보다 짧은 입력은 본문이 아니라 검색어로 본다. */
const MIN_ANALYZABLE_LENGTH = 20

export type BibleSearchResult =
  | { status: 'found'; passages: BibleReference[]; notice: string | null }
  /** 등록된 구절은 아니지만 입력한 본문에서 주제를 찾은 경우 */
  | { status: 'analyzed'; text: string; themes: ThemeId[]; keywords: string[] }
  /** 올바른 구절이지만 아직 데이터가 없는 경우 */
  | { status: 'unregistered'; label: string; sameBookPassages: BibleReference[] }
  | { status: 'invalid'; message: string }
  | { status: 'empty' }

function searchByReference(parsed: ParsedReference, passages: BibleReference[]): BibleSearchResult {
  const { book, chapter, verses } = parsed
  const label = formatParsedReference(parsed)

  if (chapter !== null && (chapter < 1 || chapter > book.chapterCount)) {
    const unit = book.name === '시편' ? '편' : '장'
    return {
      status: 'invalid',
      message: `${book.name}${getParticle(book.name, '은/는')} ${book.chapterCount}${unit}까지 있습니다.`,
    }
  }

  const sameBook = passages.filter((passage) => passage.book === book.name)
  const sameChapter = sameBook.filter((passage) => chapter === null || passage.chapter === chapter)
  if (sameChapter.length === 0) {
    return { status: 'unregistered', label, sameBookPassages: sameBook }
  }
  if (!verses) return { status: 'found', passages: sameChapter, notice: null }

  const overlapping = sameChapter.filter(
    ({ verseStart, verseEnd }) => verseStart <= verses.end && verseEnd >= verses.start,
  )
  if (overlapping.length > 0) return { status: 'found', passages: overlapping, notice: null }

  return {
    status: 'found',
    passages: sameChapter,
    notice: `${label}${getParticle(label, '은/는')} 아직 등록되지 않아 같은 장의 말씀을 보여드립니다.`,
  }
}

/** 구절 표기, 키워드, 붙여 넣은 본문을 구분해 검색한다. */
export async function searchBible(query: string): Promise<BibleSearchResult> {
  const passages = await bibleRepository.findAll()

  const parsed = parseBibleReference(query)
  if (parsed) return searchByReference(parsed, passages)

  const sameText = findPassagesByText(passages, query)
  const found = sameText.length > 0 ? sameText : findPassagesByKeyword(passages, query)
  if (found.length > 0) return { status: 'found', passages: found, notice: null }

  if (query.length >= MIN_ANALYZABLE_LENGTH) {
    const { themes, keywords } = analyzeText(query, await categoryRepository.findAll(), passages)
    if (themes.length > 0) return { status: 'analyzed', text: query, themes, keywords }
  }

  return { status: 'empty' }
}
