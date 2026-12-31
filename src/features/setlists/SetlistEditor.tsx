import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import {
  MAX_FIELD_LENGTH,
  setlistFormSchema,
  toFormValues,
  toSetlistDraft,
  type SetlistFormValues,
} from '@/features/setlists/setlistFormSchema'
import { SetlistSongList } from '@/features/setlists/SetlistSongList'
import { SongPickerDialog } from '@/features/setlists/SongPickerDialog'
import { createSetlistSong, useSetlistsStore } from '@/stores/setlistsStore'
import type { SetlistDraft } from '@/types/setlist.types'
import { formatDateTime } from '@/utils/date'
import { toSetlistPath } from '@/utils/paths'

interface SetlistEditorProps {
  setlist: SetlistDraft
  /** 한 번도 저장하지 않았으면 null */
  savedAt: string | null
}

export function SetlistEditor({ setlist, savedAt }: SetlistEditorProps) {
  const navigate = useNavigate()
  const saveSetlist = useSetlistsStore((state) => state.saveSetlist)
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const addButtonRef = useRef<HTMLButtonElement>(null)

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<SetlistFormValues>({
    resolver: zodResolver(setlistFormSchema),
    defaultValues: toFormValues(setlist),
  })
  const { fields, append, move, remove } = useFieldArray({
    control,
    name: 'songs',
    keyName: 'fieldKey',
  })

  // 다른 탭에서 이 콘티를 바꿨을 때, 여기서 편집 중이 아니면 최신 내용을 보여 준다.
  useEffect(() => {
    if (!isDirty) reset(toFormValues(setlist))
  }, [setlist, isDirty, reset])

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      currentLocation.pathname !== nextLocation.pathname &&
      nextLocation.pathname !== toSetlistPath(setlist.id),
  )
  useBeforeUnload(
    useCallback(
      (event) => {
        if (isDirty) event.preventDefault()
      },
      [isDirty],
    ),
  )

  const handleSave = (values: SetlistFormValues) => {
    try {
      saveSetlist(toSetlistDraft(setlist.id, values))
    } catch {
      setError('root', {
        message: '저장하지 못했습니다. 브라우저의 저장 공간이나 비공개 모드 설정을 확인해 주세요.',
      })
      return
    }
    reset(values)
    void navigate(toSetlistPath(setlist.id), { replace: true, preventScrollReset: true })
  }

  const handleRemove = (index: number) => {
    remove(index)
    // 누른 버튼이 사라지므로 키보드 초점을 가까운 버튼으로 옮긴다.
    addButtonRef.current?.focus()
  }

  return (
    <>
      <form noValidate onSubmit={(event) => void handleSubmit(handleSave)(event)}>
        <div className="page-container grid gap-10 pb-14 lg:grid-cols-[20rem_1fr] lg:gap-14">
          <section aria-labelledby="setlist-info">
            <h2 id="setlist-info" className="text-xl font-semibold">
              예배 정보
            </h2>
            <div className="mt-5 space-y-5">
              <TextField
                label="콘티 제목"
                placeholder="예: 주일 2부 예배"
                autoComplete="off"
                maxLength={MAX_FIELD_LENGTH}
                aria-required
                error={errors.title?.message}
                {...register('title')}
              />
              <TextField
                label="예배 날짜"
                type="date"
                error={errors.date?.message}
                {...register('date')}
              />
              <TextField
                label="예배 주제"
                placeholder="예: 광야에서 만나는 은혜"
                autoComplete="off"
                maxLength={MAX_FIELD_LENGTH}
                error={errors.theme?.message}
                {...register('theme')}
              />
              <TextField
                label="중심 말씀"
                placeholder="예: 이사야 43:19"
                autoComplete="off"
                maxLength={MAX_FIELD_LENGTH}
                error={errors.bibleReference?.message}
                {...register('bibleReference')}
              />
            </div>
          </section>
          <section aria-labelledby="setlist-songs" className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h2 id="setlist-songs" className="text-xl font-semibold">
                찬양 순서{' '}
                <span className="font-normal text-muted-foreground">{fields.length}곡</span>
              </h2>
              <Button
                ref={addButtonRef}
                type="button"
                variant="outline"
                onClick={() => setIsPickerOpen(true)}
              >
                <Plus aria-hidden="true" />
                찬양 추가
              </Button>
            </div>
            <div className="mt-5">
              <SetlistSongList items={fields} onMove={move} onRemove={handleRemove} />
            </div>
          </section>
        </div>
        <div className="sticky bottom-0 z-30 border-t bg-background">
          <div className="page-container flex items-center justify-between gap-4 py-3">
            {errors.root ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.root.message}
              </p>
            ) : (
              <p role="status" className="text-sm text-muted-foreground">
                {getSaveStatus(isDirty, savedAt)}
              </p>
            )}
            <Button type="submit">저장</Button>
          </div>
        </div>
      </form>
      <SongPickerDialog
        isOpen={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        addedSongIds={fields.map(({ songId }) => songId)}
        onAdd={(songId) => append(createSetlistSong(songId), { shouldFocus: false })}
      />
      <ConfirmDialog
        isOpen={blocker.state === 'blocked'}
        title="저장하지 않고 나갈까요?"
        description="저장하지 않은 변경 사항은 사라집니다."
        confirmLabel="저장하지 않고 나가기"
        cancelLabel="계속 편집하기"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </>
  )
}

function getSaveStatus(isDirty: boolean, savedAt: string | null) {
  if (isDirty) return '저장하지 않은 변경 사항이 있습니다'
  return savedAt ? `${formatDateTime(savedAt)}에 저장됨` : '아직 저장하지 않은 콘티입니다'
}
