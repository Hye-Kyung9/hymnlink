import { z } from 'zod'

import type { SetlistSong, SetlistVideo } from '@/types/setlist.types'

const setlistVideoSchema = z.object({
  videoId: z.string(),
  title: z.string().nullable(),
  channelTitle: z.string().nullable(),
  checkedAt: z.string(),
}) satisfies z.ZodType<SetlistVideo>

export const setlistSongSchema = z.object({
  id: z.string(),
  songId: z.string().nullable(),
  video: setlistVideoSchema.nullable(),
  memo: z.string(),
}) satisfies z.ZodType<SetlistSong>

/** 영상을 담을 수 없던 때에 저장한 콘티에는 video가 없다. */
export const savedSetlistSongSchema = setlistSongSchema.extend({
  video: setlistVideoSchema.nullable().default(null),
  memo: z.string().default(''),
})
