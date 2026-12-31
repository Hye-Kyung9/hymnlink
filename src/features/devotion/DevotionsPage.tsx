import { NotebookPen, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { DevotionFilters } from '@/features/devotion/DevotionFilters'
import { DevotionListItem } from '@/features/devotion/DevotionListItem'
import { useDevotionFilter } from '@/features/devotion/useDevotionFilter'
import { useDeleteDevotion, useDevotions } from '@/features/devotion/useDevotions'
import { filterDevotions, groupByMonth } from '@/services/devotion/devotionService'
import type { Devotion } from '@/types/devotion.types'
import { formatMonthKey } from '@/utils/date'
import { NEW_DEVOTION_ID, toDevotionPath } from '@/utils/paths'

export function DevotionsPage() {
  const { data: devotions, isPending, isError, refetch } = useDevotions()

  return (
    <>
      <PageHeader
        title="묵상 노트"
        description="말씀을 읽고 받은 마음을 기록하며 예배를 준비하세요. 묵상은 이 브라우저에만 저장됩니다."
      />
      <div className="page-container pb-20">
        {isPending ? (
          <div aria-busy="true" className="max-w-3xl space-y-4">
            <span className="sr-only">묵상을 불러오는 중</span>
            <Skeleton className="h-11" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : devotions.length === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="첫 묵상을 시작해 보세요"
            description="이번 예배의 말씀을 천천히 읽고, 마음에 남은 한 문장부터 적어 보세요. 모든 칸을 채우지 않아도 됩니다."
            action={<NewDevotionLink />}
          />
        ) : (
          <DevotionList devotions={devotions} />
        )}
      </div>
    </>
  )
}

function NewDevotionLink() {
  return (
    <Button asChild>
      <Link to={toDevotionPath(NEW_DEVOTION_ID)}>
        <Plus aria-hidden="true" />새 묵상 쓰기
      </Link>
    </Button>
  )
}

interface DevotionListProps {
  devotions: Devotion[]
}

function DevotionList({ devotions }: DevotionListProps) {
  const { filter, changeFilter } = useDevotionFilter()
  const deleteDevotion = useDeleteDevotion()
  // 확인 창이 닫히는 동안에도 제목이 남아 있도록 열림 여부와 대상을 따로 둔다.
  const [deleteTarget, setDeleteTarget] = useState<Devotion | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const filtered = filterDevotions(devotions, filter)

  return (
    <div className="max-w-3xl">
      <DevotionFilters filter={filter} onChange={changeFilter} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-muted-foreground">
          묵상 {filtered.length}개 · 최근 작성한 순서
        </p>
        <NewDevotionLink />
      </div>
      {deleteDevotion.isError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          삭제하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.
        </p>
      )}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Search}
            title="조건에 맞는 묵상이 없습니다"
            description="다른 단어로 찾거나 작성 상태를 바꿔 보세요."
            action={
              <Button variant="outline" onClick={() => changeFilter({ query: '', status: null })}>
                모든 묵상 보기
              </Button>
            }
          />
        </div>
      ) : (
        groupByMonth(filtered).map(({ key, devotions: items }) => (
          <section key={key} aria-labelledby={`month-${key}`} className="mt-10">
            <h2 id={`month-${key}`} className="border-b pb-3 font-semibold text-muted-foreground">
              {formatMonthKey(key)}
            </h2>
            <ul className="divide-y">
              {items.map((devotion) => (
                <li key={devotion.id}>
                  <DevotionListItem
                    devotion={devotion}
                    onDelete={() => {
                      setDeleteTarget(devotion)
                      setIsConfirmOpen(true)
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="묵상을 삭제할까요?"
        description={`‘${deleteTarget?.title.trim() || '제목 없는 묵상'}’에 쓴 글이 모두 지워지며 되돌릴 수 없습니다.`}
        confirmLabel="삭제"
        onConfirm={() => {
          if (deleteTarget) deleteDevotion.mutate(deleteTarget.id)
          setIsConfirmOpen(false)
        }}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  )
}
