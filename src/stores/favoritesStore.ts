import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const persistedSchema = z.object({ songIds: z.array(z.string()) })

interface FavoritesState {
  /** 최근에 추가한 찬양이 앞에 온다. */
  songIds: string[]
  toggleFavorite: (songId: string) => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      songIds: [],
      toggleFavorite: (songId) =>
        set(({ songIds }) => ({
          songIds: songIds.includes(songId)
            ? songIds.filter((id) => id !== songId)
            : [songId, ...songIds],
        })),
    }),
    {
      name: 'hymnlink:favorites',
      version: 1,
      partialize: ({ songIds }) => ({ songIds }),
      // 저장된 값이 손상됐으면 버리고 빈 목록으로 시작한다.
      merge: (persisted, current) => {
        const result = persistedSchema.safeParse(persisted)
        return result.success ? { ...current, ...result.data } : current
      },
    },
  ),
)
