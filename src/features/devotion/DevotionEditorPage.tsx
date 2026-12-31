import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, NotebookPen } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { DevotionEditor } from '@/features/devotion/DevotionEditor'
import { devotionQuery } from '@/features/devotion/useDevotions'
import { createDevotionDraft } from '@/services/devotion/devotionService'
import { NEW_DEVOTION_ID, toDevotionPath } from '@/utils/paths'

export function DevotionEditorPage() {
  const { id = NEW_DEVOTION_ID } = useParams()
  const navigate = useNavigate()
  // 새 묵상은 처음 저장될 때 주소가 바뀐다. 같은 id를 미리 정해 두어 쓰고 있던 화면이 유지되게 한다.
  const [draft] = useState(createDevotionDraft)
  const [openedAt] = useState(() => new Date().toISOString())
  const isNew = id === NEW_DEVOTION_ID
  const devotionId = isNew ? draft.id : id
  const {
    data: devotion,
    isError,
    isPending,
    refetch,
  } = useQuery({ ...devotionQuery(devotionId), enabled: !isNew })

  const isFirstSaved = isNew && Boolean(devotion)
  useEffect(() => {
    if (isFirstSaved) {
      void navigate(toDevotionPath(draft.id), { replace: true, preventScrollReset: true })
    }
  }, [isFirstSaved, draft.id, navigate])

  if (devotionId !== draft.id) {
    if (isPending) return <DevotionEditorSkeleton />
    if (isError && !devotion) return <DevotionLoadError onRetry={() => void refetch()} />
    if (!devotion) return <DevotionNotFound />
  }

  const pageTitle = devotion ? '묵상 노트' : '새 묵상'

  return (
    <>
      {/* 묵상 제목이 곧 화면 제목으로 보이도록, 페이지 제목은 화면 읽기 프로그램에만 알린다. */}
      <div className="page-container pt-8 pb-8 sm:pt-10">
        <title>{`${pageTitle} | HymnLink`}</title>
        <h1 className="sr-only">{pageTitle}</h1>
        <BackLink />
      </div>
      <DevotionEditor
        key={devotionId}
        devotion={devotion ?? draft}
        createdAt={devotion?.createdAt ?? openedAt}
        savedAt={devotion?.updatedAt ?? null}
      />
    </>
  )
}

function BackLink() {
  return (
    <Link
      to={ROUTES.DEVOTIONS}
      className="inline-flex items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      모든 묵상
    </Link>
  )
}

function DevotionEditorSkeleton() {
  return (
    <div aria-busy="true" className="page-container space-y-8 pt-16 pb-20">
      <title>묵상 노트 | HymnLink</title>
      <h1 className="sr-only">묵상을 불러오는 중</h1>
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-40 max-w-3xl rounded-xl" />
      <Skeleton className="h-72 max-w-3xl rounded-xl" />
    </div>
  )
}

interface DevotionLoadErrorProps {
  onRetry: () => void
}

function DevotionLoadError({ onRetry }: DevotionLoadErrorProps) {
  return (
    <>
      <PageHeader title="묵상을 불러오지 못했습니다" eyebrow={<BackLink />} />
      <div className="page-container pb-20">
        <ErrorState onRetry={onRetry} />
      </div>
    </>
  )
}

function DevotionNotFound() {
  return (
    <>
      <PageHeader title="묵상을 찾을 수 없습니다" />
      <div className="page-container pb-20">
        <EmptyState
          icon={NotebookPen}
          title="이 브라우저에 없는 묵상입니다"
          description="삭제했거나 다른 기기에서 쓴 묵상일 수 있습니다. 묵상은 쓴 브라우저에만 저장됩니다."
          action={
            <Button asChild>
              <Link to={ROUTES.DEVOTIONS}>모든 묵상 보기</Link>
            </Button>
          }
        />
      </div>
    </>
  )
}
