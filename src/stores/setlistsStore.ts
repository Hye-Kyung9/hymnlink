import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { savedSetlistSongSchema } from '@/stores/setlistSongSchema'
import type {
  Setlist,
  SetlistDraft,
  SetlistItem,
  SetlistSong,
  SetlistVideo,
} from '@/types/setlist.types'
import type { YoutubeVideo } from '@/types/youtube.types'
import { createId } from '@/utils/createId'

const setlistSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string().nullable(),
  theme: z.string(),
  bibleReference: z.string(),
  songs: z.array(savedSetlistSongSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
}) satisfies z.ZodType<Setlist>

/** YouTube 정책상 제목을 다시 확인하지 않고 보관할 수 있는 기간 */
const MAX_TITLE_AGE_MS = 30 * 24 * 60 * 60 * 1000

const persistedSchema = z.object({ setlists: z.array(z.unknown()) })

type VideoTitle = Pick<YoutubeVideo, 'id' | 'title' | 'channelTitle'>

interface SetlistsState {
  setlists: Setlist[]
  /** 같은 id가 있으면 덮어쓰고 없으면 추가한다. 브라우저 저장 공간에 쓰지 못하면 오류를 던진다. */
  saveSetlist: (draft: SetlistDraft) => void
  addItem: (setlistId: string, item: SetlistItem) => void
  /** 확인한 영상의 제목을 새로 적는다. 결과에 없는 영상은 볼 수 없게 된 것이라 제목을 지운다. */
  refreshVideos: (checkedIds: string[], videos: VideoTitle[]) => void
  deleteSetlist: (setlistId: string) => void
}

export function toSongItem(songId: string): SetlistItem {
  return { songId, video: null }
}

/** songId를 함께 주면 등록된 찬양을 이 영상으로 부르는 것으로 담는다. */
export function toVideoItem(
  { id, title, channelTitle }: VideoTitle,
  songId: string | null = null,
): SetlistItem {
  return {
    songId,
    video: { videoId: id, title, channelTitle, checkedAt: new Date().toISOString() },
  }
}

export function createSetlistSong(item: SetlistItem): SetlistSong {
  return { id: createId(), memo: '', ...item }
}

function updateVideos(setlist: Setlist, update: (video: SetlistVideo) => SetlistVideo): Setlist {
  return {
    ...setlist,
    songs: setlist.songs.map((song) =>
      song.video ? { ...song, video: update(song.video) } : song,
    ),
  }
}

function clearExpiredTitle(video: SetlistVideo): SetlistVideo {
  const isExpired = !(Date.now() - Date.parse(video.checkedAt) < MAX_TITLE_AGE_MS)
  return isExpired ? { ...video, title: null, channelTitle: null } : video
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
      addItem: (setlistId, item) =>
        set(({ setlists }) => ({
          setlists: setlists.map((setlist) =>
            setlist.id === setlistId
              ? {
                  ...setlist,
                  songs: [...setlist.songs, createSetlistSong(item)],
                  updatedAt: new Date().toISOString(),
                }
              : setlist,
          ),
        })),
      refreshVideos: (checkedIds, videos) =>
        set(({ setlists }) => {
          const checkedAt = new Date().toISOString()
          const titles = new Map(videos.map((video) => [video.id, video]))
          return {
            setlists: setlists.map((setlist) =>
              updateVideos(setlist, (video) => {
                if (!checkedIds.includes(video.videoId)) return video
                const found = titles.get(video.videoId)
                return {
                  videoId: video.videoId,
                  title: found?.title ?? null,
                  channelTitle: found?.channelTitle ?? null,
                  checkedAt,
                }
              }),
            ),
          }
        }),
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
          setlists: result.data.setlists
            .flatMap((item) => setlistSchema.safeParse(item).data ?? [])
            .map((setlist) => updateVideos(setlist, clearExpiredTitle)),
        }
      },
    },
  ),
)
