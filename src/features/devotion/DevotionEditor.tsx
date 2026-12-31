import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { DEVOTION_SECTIONS } from '@/constants/devotionSections'
import { ROUTES } from '@/constants/routes'
import { DevotionBasicInfo } from '@/features/devotion/DevotionBasicInfo'
import { DevotionSaveBar } from '@/features/devotion/DevotionSaveBar'
import { DevotionSectionNav } from '@/features/devotion/DevotionSectionNav'
import { useDevotionEditor } from '@/features/devotion/useDevotionEditor'
import { useDeleteDevotion } from '@/features/devotion/useDevotions'
import { WritingField } from '@/features/devotion/WritingField'
import { isBlankDevotion } from '@/services/devotion/devotionService'
import type { DevotionDraft, DevotionStatus } from '@/types/devotion.types'

interface DevotionEditorProps {
  devotion: DevotionDraft
  createdAt: string
  /** 한 번도 저장하지 않았으면 null */
  savedAt: string | null
}

export function DevotionEditor({ devotion, createdAt, savedAt }: DevotionEditorProps) {
  const navigate = useNavigate()
  const { draft, saveStatus, change, autosaver } = useDevotionEditor(devotion, savedAt !== null)
  const deleteDevotion = useDeleteDevotion()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  // 평소에는 떠날 때 자동으로 저장한다. 저장에 실패한 글이 있을 때만 막는다.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      autosaver.hasUnsavedFailure() && currentLocation.pathname !== nextLocation.pathname,
  )

  const handleStatusChange = (status: DevotionStatus) => {
    change({ status })
    void autosaver.flush()
  }

  const handleDelete = () => {
    autosaver.discard()
    deleteDevotion.mutate(draft.id, {
      onSuccess: () => void navigate(ROUTES.DEVOTIONS, { replace: true }),
    })
  }

  return (
    <>
      <div className="page-container grid gap-14 pb-20 lg:grid-cols-[12rem_minmax(0,44rem)]">
        <DevotionSectionNav draft={draft} />
        <div className="min-w-0">
          <DevotionBasicInfo draft={draft} createdAt={createdAt} onChange={change} />
          {DEVOTION_SECTIONS.map(({ id, title, guide, fields }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className="mt-14 scroll-mt-24"
            >
              <h2 id={`${id}-title`} className="font-serif text-xl font-semibold text-primary">
                {title}
              </h2>
              <p className="mt-1.5 text-muted-foreground">{guide}</p>
              <div className="mt-6 space-y-8">
                {fields.map(({ name, label, placeholder }) => (
                  <WritingField
                    key={name}
                    label={label}
                    placeholder={placeholder}
                    value={draft[name]}
                    onChange={(value) => change({ [name]: value })}
                    isLabelHidden={label === title}
                    isSpacious={name === 'receivedHeart'}
                  />
                ))}
              </div>
            </section>
          ))}
          {savedAt && (
            <div className="mt-16 border-t pt-6">
              <Button
                variant="ghost"
                className="-ml-4 text-muted-foreground hover:text-destructive"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 aria-hidden="true" />이 묵상 삭제
              </Button>
              {deleteDevotion.isError && (
                <p role="alert" className="mt-2 text-sm text-destructive">
                  삭제하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      <DevotionSaveBar
        saveStatus={saveStatus}
        savedAt={savedAt}
        status={draft.status}
        isBlank={isBlankDevotion(draft)}
        onRetry={() => void autosaver.flush()}
        onStatusChange={handleStatusChange}
      />
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="묵상을 삭제할까요?"
        description="이 묵상에 쓴 글이 모두 지워지며 되돌릴 수 없습니다."
        confirmLabel="삭제"
        onConfirm={() => {
          setIsDeleteOpen(false)
          handleDelete()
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
