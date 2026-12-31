import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useBlocker, useNavigate, useSearchParams } from 'react-router'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { PREPARATION_STEPS, type PreparationStepId } from '@/constants/preparationSteps'
import { ROUTES } from '@/constants/routes'
import { PreparationMeditationStep } from '@/features/preparation/PreparationWritingStep'
import { PreparationInfoStep } from '@/features/preparation/PreparationInfoStep'
import { PreparationSetlistStep } from '@/features/preparation/PreparationSetlistStep'
import { PreparationSongsStep } from '@/features/preparation/PreparationSongsStep'
import { PreparationStepNav } from '@/features/preparation/PreparationStepNav'
import { PreparationWordStep } from '@/features/preparation/PreparationWordStep'
import { usePreparationEditor } from '@/features/preparation/usePreparationEditor'
import { useDeletePreparation } from '@/features/preparation/usePreparations'
import { getPreparationTitle, isBlankPreparation } from '@/services/preparation/preparationService'
import type { SaveStatus } from '@/services/preparation/preparationAutosaver'
import type { PreparationDraft, PreparationStatus } from '@/types/preparation.types'
import { formatDateTime } from '@/utils/date'

interface PreparationEditorProps {
  preparation: PreparationDraft
  savedAt: string | null
}

export function PreparationEditor({ preparation, savedAt }: PreparationEditorProps) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedStep = searchParams.get('step')
  // 예전에 적어 둔 예배 방향 주소는 묵상 단계로 연다.
  const step =
    PREPARATION_STEPS.find(({ id }) => id === requestedStep)?.id ??
    (requestedStep === 'direction' ? 'meditation' : 'info')
  const { draft, saveStatus, change, autosaver } = usePreparationEditor(
    preparation,
    savedAt !== null,
  )
  const deletePreparation = useDeletePreparation()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const stepIndex = PREPARATION_STEPS.findIndex(({ id }) => id === step)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      autosaver.hasUnsavedFailure() && currentLocation.pathname !== nextLocation.pathname,
  )

  const selectStep = (next: PreparationStepId) => {
    setSearchParams(
      (params) => {
        params.set('step', next)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
    void autosaver.flush()
  }

  const handleStatusChange = (status: PreparationStatus) => {
    change({ status })
    void autosaver.flush()
  }

  return (
    <>
      <div className="page-container grid min-w-0 gap-8 pb-8 lg:grid-cols-[14rem_minmax(0,44rem)]">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <PreparationStepNav current={step} onSelect={selectStep} />
        </div>
        <section aria-labelledby="preparation-step" className="min-w-0">
          <p className="text-sm text-muted-foreground">
            {stepIndex + 1} / {PREPARATION_STEPS.length} 단계
          </p>
          <h2 id="preparation-step" className="mt-1 font-serif text-2xl font-semibold text-primary">
            {PREPARATION_STEPS[stepIndex]?.title}
          </h2>
          <div className="mt-6">
            {step === 'info' && <PreparationInfoStep draft={draft} onChange={change} />}
            {step === 'word' && <PreparationWordStep draft={draft} onChange={change} />}
            {step === 'meditation' && <PreparationMeditationStep draft={draft} onChange={change} />}
            {step === 'songs' && <PreparationSongsStep draft={draft} onChange={change} />}
            {step === 'setlist' && <PreparationSetlistStep draft={draft} onChange={change} />}
          </div>
          <div className="mt-10 flex flex-wrap justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={stepIndex === 0}
              onClick={() => selectStep(PREPARATION_STEPS[stepIndex - 1]?.id ?? 'info')}
            >
              이전 단계
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={stepIndex === PREPARATION_STEPS.length - 1}
              onClick={() => selectStep(PREPARATION_STEPS[stepIndex + 1]?.id ?? 'setlist')}
            >
              다음 단계
            </Button>
          </div>
          {savedAt && (
            <div className="mt-12 border-t pt-6">
              <Button
                variant="ghost"
                className="-ml-4 text-muted-foreground hover:text-destructive"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 aria-hidden="true" />이 예배 준비 삭제
              </Button>
            </div>
          )}
        </section>
      </div>
      <PreparationSaveBar
        saveStatus={saveStatus}
        savedAt={savedAt}
        status={draft.status}
        stepTitle={PREPARATION_STEPS[stepIndex]?.title ?? ''}
        isBlank={isBlankPreparation(draft)}
        onRetry={() => void autosaver.flush()}
        onStatusChange={handleStatusChange}
      />
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="예배 준비를 삭제할까요?"
        description={`‘${getPreparationTitle(draft)}’의 묵상과 콘티가 함께 지워지며 되돌릴 수 없습니다.`}
        confirmLabel="삭제"
        onConfirm={() => {
          autosaver.discard()
          setIsDeleteOpen(false)
          deletePreparation.mutate(draft.id, {
            onSuccess: () => void navigate(ROUTES.SETLISTS, { replace: true }),
          })
        }}
        onCancel={() => setIsDeleteOpen(false)}
      />
      <ConfirmDialog
        isOpen={blocker.state === 'blocked'}
        title="저장하지 못한 글이 있습니다"
        description="지금 나가면 마지막으로 저장한 뒤에 쓴 글이 사라집니다."
        confirmLabel="저장하지 않고 나가기"
        cancelLabel="계속 쓰기"
        onConfirm={() => {
          autosaver.discard()
          blocker.proceed?.()
        }}
        onCancel={() => blocker.reset?.()}
      />
    </>
  )
}

function PreparationSaveBar({
  saveStatus,
  savedAt,
  status,
  stepTitle,
  isBlank,
  onRetry,
  onStatusChange,
}: {
  saveStatus: SaveStatus
  savedAt: string | null
  status: PreparationStatus
  stepTitle: string
  isBlank: boolean
  onRetry: () => void
  onStatusChange: (status: PreparationStatus) => void
}) {
  const isCompleted = status === 'completed'
  return (
    <div className="sticky bottom-0 z-30 border-t bg-background">
      <div className="page-container flex flex-wrap items-center justify-between gap-3 py-3">
        {saveStatus === 'error' ? (
          <div role="alert" className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <p className="text-destructive">
              저장하지 못했습니다. 브라우저의 저장 공간을 확인해 주세요.
            </p>
            <Button variant="outline" size="sm" onClick={onRetry}>
              다시 저장
            </Button>
          </div>
        ) : (
          <p className="min-w-0 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{stepTitle}</span>
            {' · '}
            {isCompleted ? '작성 완료' : '작성 중'}
            {' · '}
            {saveStatus === 'saving'
              ? '저장 중…'
              : savedAt
                ? `${formatDateTime(savedAt)}에 저장됨`
                : '쓰기 시작하면 자동으로 저장됩니다'}
          </p>
        )}
        <Button
          className="shrink-0"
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
