import { categoryRepository } from '@/data/repositories/categoryRepository'
import { songRepository } from '@/data/repositories/songRepository'
import type { Category } from '@/types/category.types'
import type { Song } from '@/types/song.types'

export interface CategoryDetail {
  category: Category
  songs: Song[]
}

export async function getCategories(): Promise<Category[]> {
  return categoryRepository.findAll()
}

/** 이 주제를 더 중심에 둔 찬양이 앞에 온다. themes는 중요한 순서로 적혀 있다. */
function toCategoryDetail(category: Category, songs: Song[]): CategoryDetail {
  return {
    category,
    songs: songs
      .filter(({ themes }) => themes.includes(category.id))
      .toSorted((a, b) => a.themes.indexOf(category.id) - b.themes.indexOf(category.id)),
  }
}

export async function getCategoryDetails(): Promise<CategoryDetail[]> {
  const [categories, songs] = await Promise.all([
    categoryRepository.findAll(),
    songRepository.findAll(),
  ])
  return categories.map((category) => toCategoryDetail(category, songs))
}

export async function getCategoryDetail(id: string): Promise<CategoryDetail | null> {
  const details = await getCategoryDetails()
  return details.find(({ category }) => category.id === id) ?? null
}
