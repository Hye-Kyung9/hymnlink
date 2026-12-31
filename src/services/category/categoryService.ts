import { categoryRepository } from '@/data/repositories/categoryRepository'
import type { Category } from '@/types/category.types'

export async function getCategories(): Promise<Category[]> {
  return categoryRepository.findAll()
}
