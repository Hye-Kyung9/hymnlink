import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { Setlist, SetlistDraft, SetlistSong } from '@/types/setlist.types'
import { createId } from '@/utils/createId'

const setlistSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string().nullable(),
  theme: z.string(),
  bibleReference: z.string(),
  songs: z.array(z.object({ id: z.string(), songId: z.string() })),
  createdAt: z.string(),
  updatedAt: z.string(),
}) satisfies z.ZodType<Setlist>

const persistedSchema = z.object({ setlists: z.array(z.unknown()) })

interface SetlistsState {
  setlists: Setlist[]
  /** 같은 id가 있으면 덮어쓰고 없으면 추가한다. 브라우저 저장 공간에 쓰지 못하면 오류를 던진다. */
  saveSetlist: (draft: SetlistDraft) => void
  addSong: (setlistId: string, songId: string) => void
  deleteSetlist: (setlistId: string) => void
}

export function createSetlistSong(songId: string): SetlistSong {
  return { id: createId(), songId }
}

export function createSetlistDraft(): SetlistDraft {
  return { id: createId(), title: '', date: null, theme: '', bibleReference: '', songs: [] }
}

export const useSetlistsStore = create<SetlistsState>()(
  persist(
    (set) => ({
      setlists: [],
      saveSetlist: (draft) =>
        set(({ setlists }) => {
          const now = new Date().toISOString()
          const existing = setlists.find(({ id }) => id === draft.id)
          const saved: Setlist = { ...draft, createdAt: existing?.createdAt ?? now, updatedAt: now }
          return {
            setlists: existing
              ? setlists.map((setlist) => (setlist.id === draft.id ? saved : setlist))
              : [...setlists, saved],
          }
        }),
      addSong: (setlistId, songId) =>
        set(({ setlists }) => ({
          setlists: setlists.map((setlist) =>
            setlist.id === setlistId
              ? {
                  ...setlist,
                  songs: [...setlist.songs, createSetlistSong(songId)],
                  updatedAt: new Date().toISOString(),
                }
              : setlist,
          ),
        })),
      deleteSetlist: (setlistId) =>
        set(({ setlists }) => ({ setlists: setlists.filter(({ id }) => id !== setlistId) })),
    }),
    {
      name: 'hymnlink:setlists',
      version: 1,
      partialize: ({ setlists }) => ({ setlists }),
      // 콘티 하나가 손상돼도 나머지는 살린다.
      merge: (persisted, current) => {
        const result = persistedSchema.safeParse(persisted)
        if (!result.success) return current
        return {
          ...current,
          setlists: result.data.setlists.flatMap(
            (item) => setlistSchema.safeParse(item).data ?? [],
          ),
        }
      },
    },
  ),
)
