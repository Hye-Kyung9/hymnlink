import {
  bibleTextRepository,
  type VerseSearchResult,
} from '@/data/repositories/bibleTextRepository'
import { toSearchText } from '@/utils/searchText'

/** 한 글자는 거의 모든 절에 들어 있어 찾지 않는다. */
const MIN_QUERY_LENGTH = 2

export function isVerseSearchable(query: string) {
  return toSearchText(query).length >= MIN_QUERY_LENGTH
}

/** 성경 전체 본문에서 단어를 찾는다. */
export async function searchVerses(query: string, limit: number): Promise<VerseSearchResult> {
  if (!isVerseSearchable(query)) return { total: 0, verses: [] }
  return bibleTextRepository.searchVerses(query, limit)
}
