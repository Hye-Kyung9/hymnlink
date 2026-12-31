import { Button } from '@/components/ui/button'
import type { SaveStatus } from '@/services/devotion/devotionAutosaver'
import type { DevotionStatus } from '@/types/devotion.types'
import { formatDateTime } from '@/utils/date'

interface DevotionSaveBarProps {
  saveStatus: SaveStatus
  /** 한 번도 저장하지 않았으면 null */
  savedAt: string | null
  status: DevotionStatus
  isBlank: boolean
  onRetry: () => void
  onStatusChange: (status: DevotionStatus) => void
}

export function DevotionSaveBar({
  saveStatus,
  savedAt,
  status,
  isBlank,
  onRetry,
  onStatusChange,
}: DevotionSaveBarProps) {
  const isCompleted = status === 'completed'

  return (
    <div className="sticky bottom-0 z-30 border-t bg-background">
      <div className="page-container flex items-center justify-between gap-4 py-3">
        {saveStatus === 'error' ? (
          <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <p className="text-destructive">
              저장하지 못했습니다. 브라우저의 저장 공간을 확인해 주세요.
            </p>
            <Button variant="outline" size="sm" onClick={onRetry}>
              다시 저장
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {isCompleted ? '작성 완료' : '작성 중'}
            </span>
            {' · '}
            {getSaveMessage(saveStatus, savedAt)}
          </p>
        )}
        <Button
          variant={isCompleted ? 'outline' : 'default'}
          disabled={isBlank}
          onClick={() => onStatusChange(isCompleted ? 'draft' : 'completed')}
        >
          {isCompleted ? '작성 중으로 바꾸기' : '작성 완료'}
        </Button>
      </div>
    </div>
  )
}

function getSaveMessage(saveStatus: SaveStatus, savedAt: string | null) {
  if (saveStatus === 'saving') return '저장 중…'
  return savedAt ? `${formatDateTime(savedAt)}에 저장됨` : '쓰기 시작하면 자동으로 저장됩니다'
}
