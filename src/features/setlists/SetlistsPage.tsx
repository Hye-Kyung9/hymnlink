import { ListMusic, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { SetlistCard } from '@/features/setlists/SetlistCard'
import { useRefreshSetlistVideos } from '@/features/setlists/useRefreshSetlistVideos'
import { useSetlistsStore } from '@/stores/setlistsStore'
import type { Setlist } from '@/types/setlist.types'
import { NEW_SETLIST_ID, toSetlistPath } from '@/utils/paths'

export function SetlistsPage() {
  useRefreshSetlistVideos()
  const setlists = useSetlistsStore((state) => state.setlists)
  const deleteSetlist = useSetlistsStore((state) => state.deleteSetlist)
  // 확인 창이 닫히는 동안에도 제목이 남아 있도록 열림 여부와 대상을 따로 둔다.
  const [deleteTarget, setDeleteTarget] = useState<Setlist | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const recentSetlists = setlists.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const newSetlistLink = (
    <Button asChild>
      <Link to={toSetlistPath(NEW_SETLIST_ID)}>
        <Plus aria-hidden="true" />새 콘티 만들기
      </Link>
    </Button>
  )

  return (
    <>
      <PageHeader
        title="나의 콘티"
        description="예배 날짜와 중심 말씀에 맞춰 찬양 순서를 구성하세요. 콘티는 이 브라우저에만 저장됩니다."
      />
      <div className="page-container pb-20">
        {recentSetlists.length === 0 ? (
          <EmptyState
            icon={ListMusic}
            title="아직 저장한 콘티가 없습니다"
            description="새 콘티를 만들거나, 찬양이나 YouTube 영상 화면에서 마음에 드는 곡을 바로 담아 보세요."
            action={newSetlistLink}
          />
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground">
                콘티 {recentSetlists.length}개 · 최근 수정한 순서
              </p>
              {newSetlistLink}
            </div>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentSetlists.map((setlist) => (
                <li key={setlist.id}>
                  <SetlistCard
                    setlist={setlist}
                    onDelete={() => {
                      setDeleteTarget(setlist)
                      setIsConfirmOpen(true)
                    }}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="콘티를 삭제할까요?"
        description={`‘${deleteTarget?.title ?? ''}’ 콘티가 이 브라우저에서 지워지며 되돌릴 수 없습니다.`}
        confirmLabel="삭제"
        onConfirm={() => {
          if (deleteTarget) deleteSetlist(deleteTarget.id)
          setIsConfirmOpen(false)
        }}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
