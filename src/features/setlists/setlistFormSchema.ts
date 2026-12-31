import { z } from 'zod'

import { setlistSongSchema } from '@/stores/setlistSongSchema'
import type { SetlistDraft } from '@/types/setlist.types'

export const MAX_FIELD_LENGTH = 60

const optionalText = z.string().trim().max(MAX_FIELD_LENGTH, '60자 이내로 입력해 주세요.')

export const setlistTitleSchema = z.object({
  title: optionalText.min(1, '콘티 제목을 입력해 주세요.'),
})

export const setlistFormSchema = setlistTitleSchema.extend({
  /** 날짜 입력창은 비어 있을 때 빈 문자열을 준다. */
  date: z.union([z.literal(''), z.iso.date('날짜를 다시 확인해 주세요.')]),
  theme: optionalText,
  bibleReference: optionalText,
  songs: z.array(setlistSongSchema),
})

export type SetlistTitleValues = z.infer<typeof setlistTitleSchema>
export type SetlistFormValues = z.infer<typeof setlistFormSchema>

export function toFormValues({
  title,
  date,
  theme,
  bibleReference,
  songs,
}: SetlistDraft): SetlistFormValues {
  return { title, date: date ?? '', theme, bibleReference, songs }
}

export function toSetlistDraft(id: string, values: SetlistFormValues): SetlistDraft {
  return { id, ...values, date: values.date || null }
}
