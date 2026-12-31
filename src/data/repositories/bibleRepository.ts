import { BIBLE_REFERENCES } from '@/data/mock/bibleReferences'
import { DAILY_PASSAGE_IDS } from '@/data/mock/dailyPassages'
import type { BibleReference } from '@/types/bible.types'

/*
 * Repository는 API로 교체될 지점이라 모두 비동기로 둔다.
 * mock 데이터는 정적으로 import한다. 동적 import는 한 번 실패하면 브라우저가 결과를 기억해
 * 새로고침 전까지 재시도할 수 없다.
 */

async function findAll(): Promise<BibleReference[]> {
  return BIBLE_REFERENCES
}

async function findById(id: string): Promise<BibleReference | null> {
  return BIBLE_REFERENCES.find((reference) => reference.id === id) ?? null
}

async function findDailyPassageIds(): Promise<string[]> {
  return DAILY_PASSAGE_IDS
}

export const bibleRepository = { findAll, findById, findDailyPassageIds }
