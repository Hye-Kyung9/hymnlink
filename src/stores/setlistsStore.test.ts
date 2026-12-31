import { beforeEach, describe, expect, it, vi } from 'vitest'

const STORAGE_KEY = 'hymnlink:setlists'

/** 저장된 값을 넣고 앱을 새로 연 것처럼 스토어를 다시 불러온다. */
async function openStore() {
  vi.resetModules()
  return import('@/stores/setlistsStore')
}

function createMemoryStorage() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  }
}

describe('setlistsStore', () => {
  beforeEach(() => {
    const localStorage = createMemoryStorage()
    vi.stubGlobal('localStorage', localStorage)
    // Zustand는 window.localStorage를 쓴다.
    vi.stubGlobal('window', { localStorage })
  })

  it('저장한 콘티를 다시 열어도 찬양 순서까지 그대로 불러온다', async () => {
    const { createSetlistDraft, createSetlistSong, useSetlistsStore } = await openStore()
    const songs = ['way-maker', 'amazing-grace', 'way-maker'].map(createSetlistSong)
    const draft = { ...createSetlistDraft(), title: '주일 예배', date: '2027-01-03', songs }
    useSetlistsStore.getState().saveSetlist(draft)

    const reopened = await openStore()
    expect(reopened.useSetlistsStore.getState().setlists).toEqual([expect.objectContaining(draft)])
  })

  it('같은 콘티를 다시 저장하면 새로 늘어나지 않고 만든 시각을 유지한다', async () => {
    vi.useFakeTimers({ now: new Date('2027-01-01T00:00:00Z') })
    const { createSetlistDraft, useSetlistsStore } = await openStore()
    const draft = { ...createSetlistDraft(), title: '처음 제목' }
    useSetlistsStore.getState().saveSetlist(draft)
    vi.setSystemTime(new Date('2027-01-02T00:00:00Z'))
    useSetlistsStore.getState().saveSetlist({ ...draft, title: '바꾼 제목' })
    vi.useRealTimers()

    expect(useSetlistsStore.getState().setlists).toEqual([
      {
        ...draft,
        title: '바꾼 제목',
        createdAt: '2027-01-01T00:00:00.000Z',
        updatedAt: '2027-01-02T00:00:00.000Z',
      },
    ])
  })

  it('고른 콘티에만 찬양을 마지막 순서로 더하고, 삭제도 그 콘티만 한다', async () => {
    const { createSetlistDraft, createSetlistSong, useSetlistsStore } = await openStore()
    const first = {
      ...createSetlistDraft(),
      title: '첫째',
      songs: [createSetlistSong('way-maker')],
    }
    const second = { ...createSetlistDraft(), title: '둘째' }
    const { saveSetlist, addSong, deleteSetlist } = useSetlistsStore.getState()
    saveSetlist(first)
    saveSetlist(second)

    addSong(first.id, 'amazing-grace')
    const songIds = useSetlistsStore
      .getState()
      .setlists.map(({ songs }) => songs.map(({ songId }) => songId))
    expect(songIds).toEqual([['way-maker', 'amazing-grace'], []])

    deleteSetlist(first.id)
    expect(useSetlistsStore.getState().setlists.map(({ id }) => id)).toEqual([second.id])
  })

  it('손상된 콘티는 버리고 나머지는 살린다', async () => {
    const { createSetlistDraft, useSetlistsStore } = await openStore()
    useSetlistsStore.getState().saveSetlist({ ...createSetlistDraft(), title: '정상' })
    const [saved] = useSetlistsStore.getState().setlists
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { setlists: [{ title: '손상' }, saved] }, version: 1 }),
    )

    const reopened = await openStore()
    expect(reopened.useSetlistsStore.getState().setlists).toEqual([saved])
  })

  it('브라우저 저장 공간에 쓰지 못하면 오류를 알린다', async () => {
    const { createSetlistDraft, useSetlistsStore } = await openStore()
    localStorage.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    expect(() => useSetlistsStore.getState().saveSetlist(createSetlistDraft())).toThrow()
  })
})
