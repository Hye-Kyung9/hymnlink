import { CATEGORIES } from '@/data/mock/categories'
import { bibleRepository } from '@/data/repositories/bibleRepository'
import type { Category } from '@/types/category.types'

async function findAll(): Promise<Category[]> {
  const references = await bibleRepository.findAll()

  return CATEGORIES.map(({ relatedBibleReferenceIds, ...category }) => ({
    ...category,
    relatedBibleReferences: references.filter(({ id }) => relatedBibleReferenceIds.includes(id)),
  }))
}

export const categoryRepository = { findAll }
