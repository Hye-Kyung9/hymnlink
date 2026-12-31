import { BIBLE_BOOKS } from '@/constants/bibleBooks'
import { fetchBook } from '@/data/bible/bibleTextSource'
import {
  createVerseIndex,
  findQuotedVerses as findQuotedInIndexes,
  findSimilarVerses as findSimilarInIndexes,
  searchVerseIndexes,
  type QuotedVerse,
  type VerseIndex,
} from '@/data/bible/verseIndex'
import type { BibleVerse } from '@/types/bible.types'

/*
 * 성경 본문 전체를 읽고 찾는 곳. 추천 메타데이터는 bibleRepository가 맡는다.
 * DB로 옮기면 이 파일의 함수만 조회 쿼리로 바꾼다.
 */

/** 같은 책을 두 번 받지 않는다. 실패한 요청은 지워 다시 시도할 수 있게 한다. */
function cacheByBook<T>(load: (bookId: string) => Promise<T>) {
  const cache = new Map<string, Promise<T>>()
  return (bookId: string) => {
    const cached = cache.get(bookId)
    if (cached) return cached
    const loading = load(bookId).catch((error: unknown) => {
      cache.delete(bookId)
      throw error
    })
    cache.set(bookId, loading)
    return loading
  }
}

const loadBook = cacheByBook(fetchBook)
const loadIndex = cacheByBook<VerseIndex>(async (bookId) =>
  createVerseIndex([...(await loadBook(bookId)).values()].flat()),
)

function loadAllIndexes() {
  return Promise.all(BIBLE_BOOKS.map(({ id }) => loadIndex(id)))
}

/** 없는 장이면 빈 배열을 반환한다. */
async function findChapter(bookId: string, chapter: number): Promise<BibleVerse[]> {
  return (await loadBook(bookId)).get(chapter) ?? []
}

export interface VerseSearchResult {
  total: number
  verses: BibleVerse[]
}

async function searchVerses(query: string, limit: number): Promise<VerseSearchResult> {
  const verses = searchVerseIndexes(await loadAllIndexes(), query)
  return { total: verses.length, verses: verses.slice(0, limit) }
}

async function findSimilarVerses(text: string): Promise<BibleVerse[]> {
  return findSimilarInIndexes(await loadAllIndexes(), text)
}

/** 글에 표현이 그대로 나온 절을 성경 전체에서 찾는다. */
async function findQuotedVerses(text: string): Promise<QuotedVerse[]> {
  return findQuotedInIndexes(await loadAllIndexes(), text)
}

export const bibleTextRepository = {
  findChapter,
  searchVerses,
  findSimilarVerses,
  findQuotedVerses,
}
