import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createDevotionDraft } from '@/services/devotion/devotionService'
import {
  getPreparation,
  getPreparations,
  savePreparation,
} from '@/services/preparation/preparationService'
import { createSetlistDraft, useSetlistsStore } from '@/stores/setlistsStore'

function memoryStorage() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  }
}

beforeEach(() => {
  const localStorage = memoryStorage()
  vi.stubGlobal('localStorage', localStorage)
  vi.stubGlobal('window', { localStorage })
  useSetlistsStore.setState({ setlists: [] })
})

describe('예배 준비로 모으기', () => {
  it('예전에 쓴 묵상 글을 지우지 않고 예배 준비에서 다시 보여 준다', async () => {
    const devotion = {
      ...createDevotionDraft(),
      title: '광야의 은혜',
      keyPoints: '새 일을 행하신다',
      receivedHeart: '붙들 말씀',
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    }
    localStorage.setItem(
      'hymnlink:devotions',
      JSON.stringify({ version: 1, devotions: [devotion] }),
    )

    expect(await getPreparation(devotion.id)).toMatchObject({
      title: '광야의 은혜',
      observation: '새 일을 행하신다',
      receivedHeart: '붙들 말씀',
      keyPoints: '새 일을 행하신다',
    })
    expect(localStorage.getItem('hymnlink:devotions')).toContain('광야의 은혜')
  })

  it('예전에 저장한 콘티의 찬양 순서를 그대로 보여 준다', async () => {
    const draft = { ...createSetlistDraft(), title: '주일 예배', theme: '은혜' }
    useSetlistsStore.getState().saveSetlist(draft)

    expect(await getPreparations()).toEqual([
      expect.objectContaining({ id: draft.id, title: '주일 예배', worshipTopic: '은혜' }),
    ])
  })

  it('예배 준비를 저장하면 콘티 목록에도 같은 찬양이 남는다', async () => {
    const { createPreparationDraft } = await import('@/services/preparation/preparationService')
    const next = {
      ...createPreparationDraft('prep-1'),
      title: '수요예배',
      meditation: '머문 생각',
    }
    await savePreparation(next, {})
    expect(useSetlistsStore.getState().setlists).toEqual([
      expect.objectContaining({ id: 'prep-1', title: '수요예배' }),
    ])
    expect(await getPreparation('prep-1')).toMatchObject({ meditation: '머문 생각' })
  })
})
