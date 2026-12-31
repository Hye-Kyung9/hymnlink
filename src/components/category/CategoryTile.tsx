import { Link } from 'react-router'

import { CategoryIcon } from '@/components/category/CategoryIcon'
import type { Category } from '@/types/category.types'
import { toCategoryPath } from '@/utils/paths'

interface CategoryTileProps {
  category: Pick<Category, 'id' | 'name' | 'icon'>
}

export function CategoryTile({ category }: CategoryTileProps) {
  return (
    <Link
      to={toCategoryPath(category.id)}
      className="flex h-full flex-col items-center gap-3 rounded-lg border bg-card px-2 py-5 text-center transition-colors hover:border-sage hover:bg-sage-soft active:bg-sage-soft/70 sm:flex-row sm:px-4 sm:py-4 sm:text-left"
    >
      <CategoryIcon name={category.icon} className="size-6 shrink-0 text-sage" />
      <span className="text-sm font-medium sm:text-base">{category.name}</span>
    </Link>
  )
}
