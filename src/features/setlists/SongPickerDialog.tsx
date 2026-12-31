import { Check, Plus } from 'lucide-react'
import { useId, useState } from 'react'

import { ErrorState } from '@/components/common/ErrorState'
import { SongSummary } from '@/components/song/SongSummary'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useSongPicker } from '@/features/setlists/useSongPicker'

const SKELETON_COUNT = 5

interface SongPickerProps {
  addedSongIds: string[]
  onAdd: (songId: string) => void
}

interface SongPickerDialogProps extends SongPickerProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export function SongPickerDialog({ isOpen, onOpenChange, ...pickerProps }: SongPickerDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>찬양 추가</DialogTitle>
          <DialogDescription>
            여러 곡을 이어서 담을 수 있습니다. 즐겨찾는 찬양이 먼저 보입니다.
          </DialogDescription>
        </DialogHeader>
        <SongPicker {...pickerProps} />
      </DialogContent>
    </Dialog>
  )
}

function SongPicker({ addedSongIds, onAdd }: SongPickerProps) {
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [lastAddedTitle, setLastAddedTitle] = useState<string | null>(null)
  const { songs, isPending, isError, refetch } = useSongPicker(query.trim())

  return (
    <div className="min-w-0 space-y-4">
      <Label htmlFor={inputId} className="sr-only">
        찬양 제목, 아티스트, 주제
      </Label>
      <Input
        id={inputId}
        type="search"
        autoComplete="off"
        value={query}
        maxLength={100}
        placeholder="제목, 아티스트, 주제로 찾기"
        onChange={(event) => setQuery(event.target.value)}
      />
      <p role="status" className="sr-only">
        {lastAddedTitle && `${lastAddedTitle} 담음. 모두 ${addedSongIds.length}곡`}
      </p>
      <div className="-mx-2 h-[min(50dvh,26rem)] overflow-y-auto px-2" aria-busy={isPending}>
        {isError && <ErrorState onRetry={refetch} />}
        {isPending && (
          <div className="space-y-3">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-14 rounded-lg" />
            ))}
          </div>
        )}
        {songs?.length === 0 && (
          <p className="py-10 text-center leading-relaxed text-muted-foreground">
            맞는 찬양이 없습니다.
            <br />
            제목, 아티스트, 주제로 다시 찾아보세요.
          </p>
        )}
        <ul className="divide-y">
          {songs?.map((song) => {
            const isAdded = addedSongIds.includes(song.id)
            return (
              <li key={song.id} className="flex items-center gap-3 py-2.5">
                <SongSummary song={song} />
                {isAdded && (
                  <span className="flex shrink-0 items-center gap-1 text-sm text-sage">
                    <Check className="size-4" aria-hidden="true" />
                    담음
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={isAdded ? `${song.title} 한 번 더 담기` : `${song.title} 담기`}
                  onClick={() => {
                    onAdd(song.id)
                    setLastAddedTitle(song.title)
                  }}
                >
                  <Plus aria-hidden="true" />
                </Button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
