import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createDevotionDraft,
  deleteDevotion,
  filterDevotions,
  getDevotion,
  getDevotionExcerpt,
  getDevotions,
  groupByMonth,
  isBlankDevotion,
  saveDevotion,
} from '@/services/devotion/devotionService'
import type { Devotion } from '@/types/devotion.types'

const STORAGE_KEY = 'hymnlink:devotions'

function toDevotion(changes: Partial<Devotion>): Devotion {
  return { ...createDevotionDraft(), createdAt: '', updatedAt: '', ...changes }
}

beforeEach(() => {
  const items = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  })
})

describe('묵상 저장', () => {
  it('저장한 글을 그대로 다시 불러오고, 처음에는 비공개로 둔다', async () => {
    const draft = {
      ...createDevotionDraft(),
      title: '광야의 은혜',
      receivedHeart: '첫 줄\n둘째 줄',
      worshipType: 'sunday' as const,
      worshipDate: '2027-01-03',
    }
    await saveDevotion(draft, {})
    expect(await getDevotion(draft.id)).toMatchObject({ ...draft, visibility: 'private' })
  })

  it('바뀐 항목만 고쳐서 다른 탭에서 쓴 글을 지우지 않는다', async () => {
    const draft = { ...createDevotionDraft(), title: '제목' }
    await saveDevotion(draft, {})
    await saveDevotion({ ...draft, meditation: '다른 탭' }, { meditation: '다른 탭' })
    await saveDevotion({ ...draft, insight: '이 탭' }, { insight: '이 탭' })
    expect(await getDevotion(draft.id)).toMatchObject({ meditation: '다른 탭', insight: '이 탭' })
    expect(await getDevotions()).toHaveLength(1)
  })

  it('고른 묵상만 삭제한다', async () => {
    const [first, second] = [createDevotionDraft(), createDevotionDraft()]
    await saveDevotion(first, {})
    await saveDevotion(second, {})
    await deleteDevotion(first.id)
    expect((await getDevotions()).map(({ id }) => id)).toEqual([second.id])
  })

  it('읽을 수 없는 묵상은 목록에서 빼되 저장소에서 지우지 않는다', async () => {
    const broken = { title: 'id가 없는 묵상' }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, devotions: [broken] }))
    await saveDevotion(createDevotionDraft(), {})
    expect(await getDevotions()).toHaveLength(1)
    expect(localStorage.getItem(STORAGE_KEY)).toContain(broken.title)
  })

  it('저장소 전체가 손상됐으면 덮어쓰지 않고 오류를 알린다', async () => {
    localStorage.setItem(STORAGE_KEY, '{손상')
    await expect(getDevotions()).rejects.toThrow()
    await expect(saveDevotion(createDevotionDraft(), {})).rejects.toThrow()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{손상')
  })

  it('항목이 늘기 전에 저장한 묵상도 연다', async () => {
    const old = { id: 'old', title: '예전 묵상', createdAt: '2026-12-01', updatedAt: '2026-12-01' }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, devotions: [old] }))
    expect(await getDevotion('old')).toMatchObject({ ...old, meditation: '', status: 'draft' })
  })
})

describe('묵상 목록', () => {
  it('빈 노트와 한 글자라도 쓴 노트를 구분한다', () => {
    expect(isBlankDevotion(toDevotion({ meditation: ' \n' }))).toBe(true)
    expect(isBlankDevotion(toDevotion({ intercession: '기도' }))).toBe(false)
    expect(isBlankDevotion(toDevotion({ worshipDate: '2027-01-03' }))).toBe(false)
  })

  it('노트 순서에서 처음 쓴 글을 미리 보여 준다', () => {
    const devotion = toDevotion({ worshipPrayer: '기도', insight: ' 깨달음 ' })
    expect(getDevotionExcerpt(devotion)).toBe('깨달음')
  })

  it('제목, 주제, 본문에서 모든 단어가 있는 묵상을 상태에 맞게 찾는다', () => {
    const devotions = [
      toDevotion({ id: 'a', title: '광야의 은혜', receivedHeart: '새 길을 내신다' }),
      toDevotion({ id: 'b', worshipTopic: '은혜', status: 'completed' }),
      toDevotion({ id: 'c', title: '감사' }),
    ]
    const find = (query: string, status: Devotion['status'] | null = null) =>
      filterDevotions(devotions, { query, status }).map(({ id }) => id)

    expect(find('은혜')).toEqual(['a', 'b'])
    expect(find('은혜', 'completed')).toEqual(['b'])
    expect(find('광야 새길')).toEqual(['a'])
    expect(find('')).toEqual(['a', 'b', 'c'])
    expect(find('없는 말')).toEqual([])
  })

  it('작성한 달끼리 순서를 지켜 묶는다', () => {
    const devotions = ['2027-01-15', '2027-01-10', '2026-12-15'].map((day) =>
      toDevotion({ id: day, createdAt: `${day}T12:00:00.000Z` }),
    )
    expect(groupByMonth(devotions).map(({ key, devotions: items }) => [key, items.length])).toEqual(
      [
        ['2027-01', 2],
        ['2026-12', 1],
      ],
    )
  })
})
