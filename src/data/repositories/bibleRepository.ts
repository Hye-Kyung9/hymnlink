import { findBibleBook } from '@/constants/bibleBooks'
import passageTexts from '@/data/bible/passageTexts.generated.json'
import { DAILY_PASSAGE_IDS } from '@/data/mock/dailyPassages'
import { PASSAGE_METADATA } from '@/data/mock/passageMetadata'
import { SONG_BIBLE_LINKS } from '@/data/mock/songBibleLinks'
import type { BibleReference } from '@/types/bible.types'

/*
 * 추천 메타데이터가 있는 구절을 다룬다. 성경 전체 본문은 bibleTextRepository가 맡는다.
 * Repository는 API로 교체될 지점이라 모두 비동기로 둔다.
 * mock 데이터는 정적으로 import한다. 동적 import는 한 번 실패하면 브라우저가 결과를 기억해
 * 새로고침 전까지 재시도할 수 없다.
 */

const TEXTS_BY_ID: Record<string, string | undefined> = passageTexts

const REFERENCES: BibleReference[] = PASSAGE_METADATA.map((metadata) => {
  const book = findBibleBook(metadata.bookId)
  const text = TEXTS_BY_ID[metadata.id]
  if (!book || !text) throw new Error(`본문이 없는 구절입니다: ${metadata.id}`)
  return {
    ...metadata,
    bookName: book.name,
    text,
    relatedSongs: SONG_BIBLE_LINKS.filter((link) => link.bibleReferenceId === metadata.id).map(
      ({ songId, reason, source }) => ({ songId, reason, source }),
    ),
  }
})

async function findAll(): Promise<BibleReference[]> {
  return REFERENCES
}

async function findById(id: string): Promise<BibleReference | null> {
  return REFERENCES.find((reference) => reference.id === id) ?? null
}

async function findDailyPassageIds(): Promise<string[]> {
  return DAILY_PASSAGE_IDS
}

export const bibleRepository = { findAll, findById, findDailyPassageIds }
