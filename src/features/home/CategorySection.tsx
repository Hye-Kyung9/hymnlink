import { CategoryTile } from '@/components/category/CategoryTile'
import { ErrorState } from '@/components/common/ErrorState'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { useCategories } from '@/hooks/useCategories'

const HOME_CATEGORY_COUNT = 15
const TITLE_ID = 'home-categories'

export function CategorySection() {
  const { data: categories, isPending, isError, refetch } = useCategories()

  return (
    <section aria-labelledby={TITLE_ID} className="page-container py-14 sm:py-20">
      <SectionHeader
        id={TITLE_ID}
        title="주제별 찬양"
        description="지금 마음에 와닿는 주제에서 시작해 보세요."
        link={{ label: '모든 주제 보기', to: ROUTES.CATEGORIES }}
      />
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <ul
          aria-busy={isPending}
          className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-5 lg:gap-4"
        >
          {isPending
            ? Array.from({ length: HOME_CATEGORY_COUNT }, (_, index) => (
                <li key={index}>
                  <Skeleton className="h-23 rounded-lg sm:h-15" />
                </li>
              ))
            : categories.slice(0, HOME_CATEGORY_COUNT).map((category) => (
                <li key={category.id}>
                  <CategoryTile category={category} />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
