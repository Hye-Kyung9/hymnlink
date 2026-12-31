import { describe, expect, it } from 'vitest'

import { getCategoryDetail, getCategoryDetails } from '@/services/category/categoryService'

describe('categoryService', () => {
  it('주제에 속한 찬양만, 그 주제가 중심인 순서로 반환한다', async () => {
    for (const { category, songs } of await getCategoryDetails()) {
      const positions = songs.map(({ themes }) => themes.indexOf(category.id))
      expect(positions, category.id).not.toContain(-1)
      expect(positions, category.id).toEqual(positions.toSorted((a, b) => a - b))
    }
  })

  it('없는 주제는 null을 반환한다', async () => {
    expect(await getCategoryDetail('unknown')).toBeNull()
  })
})
