import { describe, expect, it } from 'vitest'

import { THEME_LABELS } from '@/constants/themes'
import { BIBLE_REFERENCES } from '@/data/mock/bibleReferences'
import { CATEGORIES } from '@/data/mock/categories'
import { DAILY_PASSAGE_IDS } from '@/data/mock/dailyPassages'
import { SONG_BIBLE_LINKS } from '@/data/mock/songBibleLinks'
import { SONGS } from '@/data/mock/songs'

const songIds = new Set(SONGS.map(({ id }) => id))
const referenceIds = new Set(BIBLE_REFERENCES.map(({ id }) => id))
const linkedReferenceIds = new Set(SONG_BIBLE_LINKS.map((link) => link.bibleReferenceId))

describe('mock 데이터', () => {
  it('MVP 최소 수량을 충족한다', () => {
    expect(SONGS.length).toBeGreaterThanOrEqual(30)
    expect(BIBLE_REFERENCES.length).toBeGreaterThanOrEqual(30)
    expect(CATEGORIES.map(({ id }) => id).toSorted()).toEqual(Object.keys(THEME_LABELS).toSorted())
  })

  it('id가 중복되지 않는다', () => {
    expect(songIds.size).toBe(SONGS.length)
    expect(referenceIds.size).toBe(BIBLE_REFERENCES.length)
  })

  it('모든 연결이 실제 찬양과 구절을 가리킨다', () => {
    const broken = SONG_BIBLE_LINKS.filter(
      (link) => !songIds.has(link.songId) || !referenceIds.has(link.bibleReferenceId),
    )
    expect(broken).toEqual([])
  })

  it('모든 찬양에 근거 있는 말씀 연결이 있다', () => {
    const linkedSongIds = new Set(SONG_BIBLE_LINKS.map(({ songId }) => songId))
    expect(SONGS.filter(({ id }) => !linkedSongIds.has(id))).toEqual([])
    expect(SONG_BIBLE_LINKS.filter(({ reason }) => reason.length < 20)).toEqual([])
  })

  it('카테고리마다 찬양이 2곡 이상 있고 관련 구절이 존재한다', () => {
    for (const { id, relatedBibleReferenceIds } of CATEGORIES) {
      expect(SONGS.filter(({ themes }) => themes.includes(id)).length, id).toBeGreaterThanOrEqual(2)
      expect(relatedBibleReferenceIds.filter((refId) => !referenceIds.has(refId))).toEqual([])
    }
  })

  it('오늘의 말씀에는 항상 연결된 찬양이 있다', () => {
    expect(DAILY_PASSAGE_IDS.filter((id) => !linkedReferenceIds.has(id))).toEqual([])
  })
})
