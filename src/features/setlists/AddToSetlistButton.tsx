import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, ListPlus, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'

import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { isSameItem } from '@/features/setlists/getItemTitle'
import {
  MAX_FIELD_LENGTH,
  setlistTitleSchema,
  type SetlistTitleValues,
} from '@/features/setlists/setlistFormSchema'
import { createSetlistDraft, createSetlistSong, useSetlistsStore } from '@/stores/setlistsStore'
import type { SetlistItem } from '@/types/setlist.types'
import { formatDateKey } from '@/utils/date'
import { toSetlistPath } from '@/utils/paths'

interface AddToSetlistProps {
  title: string
  item: SetlistItem
}

interface AddToSetlistButtonProps extends AddToSetlistProps {
  /** 목록의 카드처럼 좁은 곳에 넣을 때 작게 보여 준다. */
  isCompact?: boolean
}

export function AddToSetlistButton({ isCompact = false, ...props }: AddToSetlistButtonProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant={isCompact ? 'ghost' : 'default'}
          size={isCompact ? 'sm' : 'default'}
          className={isCompact ? '-ml-2.5 text-primary' : undefined}
        >
          <ListPlus aria-hidden="true" />
          콘티에 추가
          {isCompact && <span className="sr-only">: {props.title}</span>}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <AddToSetlistContent {...props} />
      </DialogContent>
    </Dialog>
  )
}

function AddToSetlistContent({ title: itemTitle, item }: AddToSetlistProps) {
  const setlists = useSetlistsStore((state) => state.setlists)
  const addItem = useSetlistsStore((state) => state.addItem)
  const saveSetlist = useSetlistsStore((state) => state.saveSetlist)
  const [addedTo, setAddedTo] = useState<{ id: string; title: string } | null>(null)
  const [hasSaveError, setHasSaveError] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SetlistTitleValues>({
    resolver: zodResolver(setlistTitleSchema),
    defaultValues: { title: '' },
  })

  const recentSetlists = setlists.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const save = (target: { id: string; title: string }, write: () => void) => {
    try {
      write()
      setAddedTo(target)
    } catch {
      setHasSaveError(true)
    }
  }

  const handleCreate = ({ title }: SetlistTitleValues) => {
    const draft = { ...createSetlistDraft(), title, songs: [createSetlistSong(item)] }
    save(draft, () => saveSetlist(draft))
  }

  if (addedTo) {
    return (
      <>
        <DialogHeader>
          <CircleCheck className="size-8 text-sage" strokeWidth={1.5} aria-hidden="true" />
          <DialogTitle>콘티에 담았습니다</DialogTitle>
          <DialogDescription role="status" className="leading-relaxed">
            ‘{addedTo.title}’ 콘티의 마지막 순서에 ‘{itemTitle}’
            {item.video ? ' 영상과 링크를' : ' 찬양을'} 넣었습니다.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to={toSetlistPath(addedTo.id)}>콘티 열기</Link>
          </Button>
          <DialogClose asChild>
            <Button variant="outline">계속 둘러보기</Button>
          </DialogClose>
        </div>
      </>
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>콘티에 추가</DialogTitle>
        <DialogDescription>
          ‘{itemTitle}’{item.video ? ' 영상을' : ' 찬양을'} 담을 콘티를 고르세요.
        </DialogDescription>
      </DialogHeader>
      {recentSetlists.length > 0 && (
        <ul className="-mx-1 max-h-64 space-y-2 overflow-y-auto p-1">
          {recentSetlists.map((setlist) => {
            const isIncluded = setlist.songs.some((added) => isSameItem(added, item))
            return (
              <li key={setlist.id}>
                <button
                  type="button"
                  onClick={() => save(setlist, () => addItem(setlist.id, item))}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors hover:border-input hover:bg-muted active:bg-secondary"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{setlist.title}</span>
                    <span className="mt-0.5 block text-muted-foreground">
                      {setlist.date ? formatDateKey(setlist.date) : '날짜 미정'} ·{' '}
                      {setlist.songs.length}곡{isIncluded && ' · 이미 담음'}
                    </span>
                  </span>
                  <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(handleCreate)(event)}
        className="space-y-3"
      >
        <TextField
          label="새 콘티 제목"
          placeholder="예: 주일 2부 예배"
          autoComplete="off"
          maxLength={MAX_FIELD_LENGTH}
          error={errors.title?.message}
          {...register('title')}
        />
        <Button type="submit" variant={recentSetlists.length > 0 ? 'outline' : 'default'}>
          새 콘티를 만들어 담기
        </Button>
      </form>
      {hasSaveError && (
        <p role="alert" className="text-destructive">
          저장하지 못했습니다. 브라우저의 저장 공간이나 비공개 모드 설정을 확인해 주세요.
        </p>
      )}
    </>
  )
}
