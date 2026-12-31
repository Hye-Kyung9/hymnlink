import { describe, expect, it } from 'vitest'

import {
  setlistFormSchema,
  toFormValues,
  toSetlistDraft,
} from '@/features/setlists/setlistFormSchema'

const EMPTY_VALUES = { title: '주일 예배', date: '', theme: '', bibleReference: '', songs: [] }

describe('setlistFormSchema', () => {
  it('제목만 있으면 저장할 수 있고 앞뒤 공백은 없앤다', () => {
    const values = setlistFormSchema.parse({ ...EMPTY_VALUES, title: '  주일 예배 ' })
    expect(values).toEqual(EMPTY_VALUES)
  })

  it('빈 제목, 너무 긴 제목, 없는 날짜는 막는다', () => {
    expect(setlistFormSchema.safeParse({ ...EMPTY_VALUES, title: '   ' }).success).toBe(false)
    expect(setlistFormSchema.safeParse({ ...EMPTY_VALUES, title: '가'.repeat(61) }).success).toBe(
      false,
    )
    expect(setlistFormSchema.safeParse({ ...EMPTY_VALUES, date: '2027-02-30' }).success).toBe(false)
  })

  it('날짜를 비우면 null로 저장하고 다시 열면 빈 입력창이 된다', () => {
    const draft = toSetlistDraft('setlist-1', EMPTY_VALUES)
    expect(draft.date).toBeNull()
    expect(toFormValues(draft)).toEqual(EMPTY_VALUES)
  })
})
