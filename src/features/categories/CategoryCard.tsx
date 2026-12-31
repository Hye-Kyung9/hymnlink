import { Link } from 'react-router'

import { CategoryIcon } from '@/components/category/CategoryIcon'
import type { CategoryDetail } from '@/services/category/categoryService'
import { formatReference } from '@/utils/formatReference'
import { toCategoryPath } from '@/utils/paths'

interface CategoryCardProps {
  detail: CategoryDetail
}

export function CategoryCard({ detail: { category, songs } }: CategoryCardProps) {
  const [mainReference] = category.relatedBibleReferences

  return (
    <Link
      to={toCategoryPath(category.id)}
      className="flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-sage hover:bg-sage-soft/40 active:bg-sage-soft/70 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <CategoryIcon name={category.icon} className="size-6 shrink-0 text-sage" />
        <h2 className="text-lg font-semibold">{category.name}</h2>
        <span className="ml-auto text-sm text-muted-foreground">찬양 {songs.length}곡</span>
      </div>
      <p className="mt-3 leading-relaxed">{category.description}</p>
      {mainReference && (
        <div className="mt-4 border-l-2 border-sage/40 pl-4">
          <p className="line-clamp-2 font-serif leading-relaxed text-primary">
            {mainReference.text}
          </p>
          <p className="mt-1 text-sm font-medium text-sage">{formatReference(mainReference)}</p>
        </div>
      )}
      <p className="mt-auto pt-4 text-sm text-muted-foreground">{category.keywords.join(', ')}</p>
    </Link>
  )
}
