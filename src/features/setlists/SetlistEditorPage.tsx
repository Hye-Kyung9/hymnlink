import { ArrowLeft, ListMusic } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { SetlistEditor } from '@/features/setlists/SetlistEditor'
import { useRefreshSetlistVideos } from '@/features/setlists/useRefreshSetlistVideos'
import { createSetlistDraft, useSetlistsStore } from '@/stores/setlistsStore'
import { NEW_SETLIST_ID } from '@/utils/paths'

export function SetlistEditorPage() {
  const { id } = useParams()
  useRefreshSetlistVideos()
  // 새 콘티는 처음 저장할 때 주소가 바뀐다. 같은 id를 미리 정해 두어 편집 중인 화면이 유지되게 한다.
  const [draft] = useState(createSetlistDraft)
  const setlistId = id === NEW_SETLIST_ID ? draft.id : id
  const savedSetlist = useSetlistsStore(({ setlists }) =>
    setlists.find((setlist) => setlist.id === setlistId),
  )

  if (!savedSetlist && setlistId !== draft.id) return <SetlistNotFound />

  return (
    <>
      <PageHeader
        title={savedSetlist ? '콘티 편집' : '새 콘티'}
        eyebrow={
          <Link
            to={ROUTES.SETLISTS}
            className="inline-flex items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            나의 콘티
          </Link>
        }
      />
      <SetlistEditor
        key={setlistId}
        setlist={savedSetlist ?? draft}
        savedAt={savedSetlist?.updatedAt ?? null}
      />
    </>
  )
}

function SetlistNotFound() {
  return (
    <>
      <PageHeader title="콘티를 찾을 수 없습니다" />
      <div className="page-container pb-20">
        <EmptyState
          icon={ListMusic}
          title="이 브라우저에 없는 콘티입니다"
          description="삭제했거나 다른 기기에서 만든 콘티일 수 있습니다. 콘티는 만든 브라우저에만 저장됩니다."
          action={
            <Button asChild>
              <Link to={ROUTES.SETLISTS}>나의 콘티 보기</Link>
            </Button>
          }
        />
      </div>
    </>
  )
}
