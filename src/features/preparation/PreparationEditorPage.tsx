import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ListMusic } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { PreparationEditor } from '@/features/preparation/PreparationEditor'
import { preparationQuery } from '@/features/preparation/usePreparations'
import { useRefreshSetlistVideos } from '@/features/setlists/useRefreshSetlistVideos'
import { createPreparationDraft } from '@/services/preparation/preparationService'
import { NEW_SETLIST_ID, toSetlistPath } from '@/utils/paths'

export function PreparationEditorPage() {
  const { id = NEW_SETLIST_ID } = useParams()
  const navigate = useNavigate()
  useRefreshSetlistVideos()
  const [draft] = useState(() => createPreparationDraft())
  const isNew = id === NEW_SETLIST_ID
  const preparationId = isNew ? draft.id : id
  const {
    data: preparation,
    isError,
    isPending,
    refetch,
  } = useQuery({
    ...preparationQuery(preparationId),
    enabled: !isNew,
  })

  const isFirstSaved = isNew && Boolean(preparation)
  useEffect(() => {
    if (isFirstSaved) {
      void navigate(toSetlistPath(draft.id), { replace: true, preventScrollReset: true })
    }
  }, [isFirstSaved, draft.id, navigate])

  if (!isNew) {
    if (isPending) return <PreparationSkeleton />
    if (isError && !preparation) {
      return (
        <>
          <PageHeader title="예배 준비를 불러오지 못했습니다" />
          <div className="page-container pb-20">
            <ErrorState onRetry={() => void refetch()} />
          </div>
        </>
      )
    }
    if (!preparation) return <PreparationNotFound />
  }

  return (
    <>
      <PageHeader
        title={preparation ? '예배 준비' : '새 예배 준비'}
        description="말씀을 읽고 묵상한 뒤, 예배의 방향과 찬양 순서를 이어서 준비하세요. 단계는 건너뛰어도 됩니다."
        eyebrow={
          <Link
            to={ROUTES.SETLISTS}
            className="inline-flex items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            콘티 만들기
          </Link>
        }
      />
      <PreparationEditor
        key={preparationId}
        preparation={preparation ?? draft}
        savedAt={preparation?.updatedAt ?? null}
      />
    </>
  )
}

function PreparationSkeleton() {
  return (
    <div aria-busy="true" className="page-container space-y-8 pt-16 pb-20">
      <title>예배 준비 | HymnLink</title>
      <h1 className="sr-only">예배 준비를 불러오는 중</h1>
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-72 max-w-3xl rounded-xl" />
    </div>
  )
}

function PreparationNotFound() {
  return (
    <>
      <PageHeader title="예배 준비를 찾을 수 없습니다" />
      <div className="page-container pb-20">
        <EmptyState
          icon={ListMusic}
          title="이 브라우저에 없는 예배 준비입니다"
          description="삭제했거나 다른 기기에서 만든 기록일 수 있습니다."
          action={
            <Button asChild>
              <Link to={ROUTES.SETLISTS}>콘티 만들기</Link>
            </Button>
          }
        />
      </div>
    </>
  )
}
