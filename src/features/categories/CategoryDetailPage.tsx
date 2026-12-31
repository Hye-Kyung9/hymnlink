import { ArrowLeft, Compass } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { SongGrid, SongGridSkeleton } from '@/components/song/SongGrid'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { useCategoryDetail } from '@/features/categories/useCategoryDetails'
import type { CategoryDetail } from '@/services/category/categoryService'
import type { BibleReference } from '@/types/bible.types'
import { formatReference } from '@/utils/formatReference'
import { toSearchPath } from '@/utils/paths'

const SKELETON_SONG_COUNT = 4

export function CategoryDetailPage() {
  const { id = '' } = useParams()
  const { data: detail, isPending, isError, refetch } = useCategoryDetail(id)

  if (isPending) return <CategoryDetailSkeleton />
  if (isError) {
    return (
      <>
        <PageHeader title="주제를 불러오지 못했습니다" />
        <div className="page-container pb-20">
          <ErrorState onRetry={() => void refetch()} />
        </div>
      </>
    )
  }
  if (!detail) return <CategoryNotFound />
  return <CategoryDetailContent detail={detail} />
}

interface CategoryDetailContentProps {
  detail: CategoryDetail
}

function CategoryDetailContent({ detail: { category, songs } }: CategoryDetailContentProps) {
  return (
    <>
      <PageHeader
        title={category.name}
        description={category.description}
        eyebrow={
          <Link
            to={ROUTES.CATEGORIES}
            className="inline-flex items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            모든 주제
          </Link>
        }
      />
      <div className="page-container space-y-14 pb-20">
        <div>
          <h2 className="sr-only">관련 키워드</h2>
          <ul className="flex flex-wrap gap-1.5">
            {category.keywords.map((keyword) => (
              <li key={keyword}>
                <Badge variant="outline">{keyword}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <section aria-labelledby="category-references">
          <h2 id="category-references" className="mb-5 text-xl font-semibold">
            핵심 말씀
          </h2>
          <ul className="grid gap-4 lg:grid-cols-3">
            {category.relatedBibleReferences.map((reference) => (
              <li key={reference.id}>
                <PassageCard reference={reference} />
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="category-songs">
          <h2 id="category-songs" className="mb-5 text-xl font-semibold">
            {category.name} 찬양{' '}
            <span className="font-normal text-muted-foreground">{songs.length}곡</span>
          </h2>
          <SongGrid songs={songs} />
        </section>
      </div>
    </>
  )
}

interface PassageCardProps {
  reference: BibleReference
}

function PassageCard({ reference }: PassageCardProps) {
  const label = formatReference(reference)

  return (
    <article className="flex h-full flex-col rounded-xl border bg-card p-5 sm:p-6">
      <h3 className="font-semibold text-sage">{label}</h3>
      <blockquote className="mt-3 mb-5 font-serif leading-loose text-primary">
        {reference.text}
      </blockquote>
      <Link
        to={toSearchPath(ROUTES.BIBLE_SEARCH, label)}
        className="mt-auto w-fit rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        이 말씀의 찬양 보기<span className="sr-only">: {label}</span>
      </Link>
    </article>
  )
}

function CategoryNotFound() {
  return (
    <>
      <PageHeader title="주제를 찾을 수 없습니다" />
      <div className="page-container pb-20">
        <EmptyState
          icon={Compass}
          title="없는 주제입니다"
          description="주소가 바뀌었을 수 있습니다. 전체 주제에서 다시 골라 주세요."
          action={
            <Button asChild>
              <Link to={ROUTES.CATEGORIES}>모든 주제 보기</Link>
            </Button>
          }
        />
      </div>
    </>
  )
}

function CategoryDetailSkeleton() {
  return (
    <div aria-busy="true" className="page-container space-y-10 pt-16 pb-20">
      <title>주제별 탐색 | HymnLink</title>
      <h1 className="sr-only">주제를 불러오는 중</h1>
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-48 rounded-xl" />
      <SongGridSkeleton count={SKELETON_SONG_COUNT} />
    </div>
  )
}
