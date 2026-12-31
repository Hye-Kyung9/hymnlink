import { ListMusic, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { WORSHIP_TYPE_LABELS } from '@/constants/worshipTypes'
import { useDeletePreparation, usePreparations } from '@/features/preparation/usePreparations'
import { getItemTitle } from '@/features/setlists/getItemTitle'
import { useRefreshSetlistVideos } from '@/features/setlists/useRefreshSetlistVideos'
import { useSongs } from '@/hooks/useSongs'
import { getPreparationTitle } from '@/services/preparation/preparationService'
import type { WorshipPreparation } from '@/types/preparation.types'
import { formatDateKey } from '@/utils/date'
import { formatReference } from '@/utils/formatReference'
import { NEW_SETLIST_ID, toSetlistPath } from '@/utils/paths'

export function SetlistsPage() {
  useRefreshSetlistVideos()
  const { data: preparations, isPending, isError, refetch } = usePreparations()

  return (
    <>
      <PageHeader
        title="콘티 만들기"
        description="말씀을 읽고 묵상한 기록을 바탕으로 예배를 준비하세요. 저장한 준비는 이 목록에서 다시 열 수 있습니다."
      />
      <div className="page-container pb-20">
        {isPending ? (
          <div aria-busy="true" className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : preparations.length === 0 ? (
          <EmptyState
            icon={ListMusic}
            title="아직 준비한 예배가 없습니다"
            description="새 예배 준비를 시작하거나, 찬양 화면에서 마음에 드는 곡을 바로 담아 보세요."
            action={<NewPreparationLink />}
          />
        ) : (
          <PreparationList preparations={preparations} />
        )}
      </div>
    </>
  )
}

function NewPreparationLink() {
  return (
    <Button asChild>
      <Link to={toSetlistPath(NEW_SETLIST_ID)}>
        <Plus aria-hidden="true" />새 예배 준비
      </Link>
    </Button>
  )
}

function PreparationList({ preparations }: { preparations: WorshipPreparation[] }) {
  const deletePreparation = useDeletePreparation()
  const [deleteTarget, setDeleteTarget] = useState<WorshipPreparation | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          예배 준비 {preparations.length}개 · 최근 수정한 순서
        </p>
        <NewPreparationLink />
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {preparations.map((preparation) => (
          <li key={preparation.id} className="min-w-0">
            <PreparationCard
              preparation={preparation}
              onDelete={() => {
                setDeleteTarget(preparation)
                setIsConfirmOpen(true)
              }}
            />
          </li>
        ))}
      </ul>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="예배 준비를 삭제할까요?"
        description={`‘${deleteTarget ? getPreparationTitle(deleteTarget) : ''}’의 묵상과 콘티가 이 브라우저에서 지워지며 되돌릴 수 없습니다.`}
        confirmLabel="삭제"
        onConfirm={() => {
          if (deleteTarget) deletePreparation.mutate(deleteTarget.id)
          setIsConfirmOpen(false)
        }}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}

function PreparationCard({
  preparation,
  onDelete,
}: {
  preparation: WorshipPreparation
  onDelete: () => void
}) {
  const { data: songs, isError } = useSongs()
  const title = getPreparationTitle(preparation)
  const passages = preparation.passages.map((passage) =>
    formatReference({
      bookName: passage.bookName,
      chapter: passage.chapter,
      verseStart: passage.startVerse,
      verseEnd: passage.endVerse,
    }),
  )
  const reference = passages.join(', ') || preparation.bibleReference

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 text-lg leading-snug font-semibold">
          <Link
            to={toSetlistPath(preparation.id)}
            className="rounded-sm underline-offset-4 hover:underline"
          >
            {title}
          </Link>
        </h2>
        {preparation.status === 'draft' && <Badge variant="outline">작성 중</Badge>}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {[
          preparation.worshipDate ? formatDateKey(preparation.worshipDate) : '날짜 미정',
          preparation.worshipType ? WORSHIP_TYPE_LABELS[preparation.worshipType] : null,
          preparation.worshipTopic || null,
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {reference && <p className="mt-2 text-sm text-sage">{reference}</p>}
      <div className="mt-4 border-t pt-4 text-sm">
        {preparation.songs.length === 0 ? (
          <p className="text-muted-foreground">아직 담은 찬양이 없습니다.</p>
        ) : isError ? (
          <p className="text-muted-foreground">찬양 제목을 불러오지 못했습니다.</p>
        ) : (
          <ol className="space-y-1.5">
            {preparation.songs.map((item, index) => (
              <li key={item.id} className="flex gap-2">
                <span className="w-5 shrink-0 text-muted-foreground tabular-nums">
                  {index + 1}.
                </span>
                <span className="min-w-0 truncate">{songs ? getItemTitle(item, songs) : '…'}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-4 -ml-3 w-fit text-muted-foreground hover:text-destructive"
        onClick={onDelete}
      >
        삭제
      </Button>
    </article>
  )
}
