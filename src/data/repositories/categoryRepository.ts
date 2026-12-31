import { CATEGORIES } from '@/data/mock/categories'
import { bibleRepository } from '@/data/repositories/bibleRepository'
import type { Category } from '@/types/category.types'

async function findAll(): Promise<Category[]> {
  const references = await bibleRepository.findAll()

  return CATEGORIES.map(({ relatedBibleReferenceIds, ...category }) => ({
    ...category,
    // 대표 구절이 앞에 오도록 데이터에 적힌 순서를 지킨다.
    relatedBibleReferences: relatedBibleReferenceIds.flatMap(
      (referenceId) => references.find(({ id }) => id === referenceId) ?? [],
    ),
  }))
}

export const categoryRepository = { findAll }
