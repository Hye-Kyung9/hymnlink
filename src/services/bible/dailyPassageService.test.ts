import { describe, expect, it } from 'vitest'

import { getDailyPassage } from '@/services/bible/dailyPassageService'

describe('getDailyPassage', () => {
  it('같은 날짜에는 같은 말씀을 반환한다', async () => {
    const [first, second] = await Promise.all([
      getDailyPassage('2027-01-01'),
      getDailyPassage('2027-01-01'),
    ])
    expect(first.reference.id).toBe(second.reference.id)
    expect(first.songs.length).toBeGreaterThan(0)
  })

  it('다음 날에는 다른 말씀을 반환한다', async () => {
    const [today, tomorrow] = await Promise.all([
      getDailyPassage('2026-12-31'),
      getDailyPassage('2027-01-01'),
    ])
    expect(today.reference.id).not.toBe(tomorrow.reference.id)
  })
})
