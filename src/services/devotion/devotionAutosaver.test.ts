import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createDevotionAutosaver } from '@/services/devotion/devotionAutosaver'
import { createDevotionDraft, getDevotion, getDevotions } from '@/services/devotion/devotionService'

let isStorageFull = false

function setup() {
  const onStatusChange = vi.fn()
  const onSaved = vi.fn()
  const autosaver = createDevotionAutosaver({ isStored: false, onStatusChange, onSaved })
  return { autosaver, onStatusChange, onSaved, draft: createDevotionDraft() }
}

beforeEach(() => {
  vi.useFakeTimers()
  isStorageFull = false
  const items = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (isStorageFull) throw new Error('QuotaExceededError')
      items.set(key, value)
    },
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('묵상 자동 저장', () => {
  it('입력을 멈춘 뒤 한 번만 저장한다', async () => {
    const { autosaver, onStatusChange, onSaved, draft } = setup()
    autosaver.schedule({ ...draft, title: '광' }, { title: '광' })
    autosaver.schedule({ ...draft, title: '광야' }, { title: '광야' })
    expect(onStatusChange).toHaveBeenLastCalledWith('saving')

    await vi.runAllTimersAsync()
    expect(onSaved).toHaveBeenCalledOnce()
    expect(onStatusChange).toHaveBeenLastCalledWith('saved')
    expect(await getDevotion(draft.id)).toMatchObject({ title: '광야' })
  })

  it('화면을 떠날 때 기다리지 않고 저장한다', async () => {
    const { autosaver, draft } = setup()
    autosaver.schedule({ ...draft, title: '광야' }, { title: '광야' })
    void autosaver.flush()
    expect(await getDevotion(draft.id)).toMatchObject({ title: '광야' })
  })

  it('쓰지 않은 새 노트는 남기지 않지만, 저장한 노트를 비우면 그대로 저장한다', async () => {
    const { autosaver, draft } = setup()
    autosaver.schedule(draft, { title: '' })
    await autosaver.flush()
    expect(await getDevotions()).toEqual([])

    autosaver.schedule({ ...draft, title: '광야' }, { title: '광야' })
    await autosaver.flush()
    autosaver.schedule(draft, { title: '' })
    await autosaver.flush()
    expect(await getDevotion(draft.id)).toMatchObject({ title: '' })
  })

  it('저장하지 못한 글을 가지고 있다가 다음에 함께 저장한다', async () => {
    const { autosaver, onStatusChange, draft } = setup()
    isStorageFull = true
    const first = { ...draft, title: '광야' }
    autosaver.schedule(first, { title: '광야' })
    await autosaver.flush()
    expect(onStatusChange).toHaveBeenLastCalledWith('error')
    expect(autosaver.hasUnsavedFailure()).toBe(true)

    isStorageFull = false
    autosaver.schedule({ ...first, insight: '은혜' }, { insight: '은혜' })
    await autosaver.flush()
    expect(autosaver.hasUnsavedFailure()).toBe(false)
    expect(await getDevotion(draft.id)).toMatchObject({ title: '광야', insight: '은혜' })
  })

  it('삭제한 노트를 남은 저장이 되살리지 않는다', async () => {
    const { autosaver, draft } = setup()
    autosaver.schedule({ ...draft, title: '광야' }, { title: '광야' })
    autosaver.discard()
    await vi.runAllTimersAsync()
    expect(await getDevotions()).toEqual([])
  })
})
