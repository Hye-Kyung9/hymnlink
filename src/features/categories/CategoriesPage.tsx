import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { SongExploreTabs } from '@/components/song/SongExploreTabs'
import { Skeleton } from '@/components/ui/skeleton'
import { THEME_LABELS } from '@/constants/themes'
import { CategoryCard } from '@/features/categories/CategoryCard'
import { useCategoryDetails } from '@/features/categories/useCategoryDetails'

const THEME_IDS = Object.keys(THEME_LABELS)

export function CategoriesPage() {
  const { data: details, isPending, isError, refetch } = useCategoryDetails()

  return (
    <>
      <PageHeader
        title="주제별 탐색"
        description="신앙의 여러 주제를 따라 말씀과 찬양을 함께 둘러보세요."
        eyebrow={<SongExploreTabs />}
      />
      <div className="page-container pb-20">
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <ul aria-busy={isPending} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {isPending
              ? THEME_IDS.map((id) => (
                  <li key={id}>
                    <Skeleton className="h-60 rounded-xl" />
                  </li>
                ))
              : details.map((detail) => (
                  <li key={detail.category.id}>
                    <CategoryCard detail={detail} />
                  </li>
                ))}
          </ul>
        )}
      </div>
    </>
  )
}
