import { useId, useState } from 'react'

import { ErrorState } from '@/components/common/ErrorState'
import { SongSummary } from '@/components/song/SongSummary'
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
import { isSameItem } from '@/features/setlists/getItemTitle'
import { PickerRow } from '@/features/setlists/PickerRow'
import { useSongPicker } from '@/features/setlists/useSongPicker'
import { YoutubePicker } from '@/features/setlists/YoutubePicker'
import { toSongItem } from '@/stores/setlistsStore'
import type { SetlistItem } from '@/types/setlist.types'
import { parseYoutubeVideoId } from '@/utils/youtubeUrl'

const SKELETON_COUNT = 5

interface SongPickerProps {
  addedItems: SetlistItem[]
  onAdd: (item: SetlistItem) => void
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
            등록된 찬양과 YouTube 영상을 찾아 이어서 담을 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        <SongPicker {...pickerProps} />
      </DialogContent>
    </Dialog>
  )
}

function SongPicker({ addedItems, onAdd }: SongPickerProps) {
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [lastAddedTitle, setLastAddedTitle] = useState<string | null>(null)
  const trimmedQuery = query.trim()
  const isVideoUrl = parseYoutubeVideoId(trimmedQuery) !== null
  const { songs, isPending, isError, refetch } = useSongPicker(isVideoUrl ? '' : trimmedQuery)

  const handleAdd = (item: SetlistItem, title: string) => {
    onAdd(item)
    setLastAddedTitle(title)
  }
  const isAdded = (item: SetlistItem) => addedItems.some((added) => isSameItem(added, item))

  return (
    <div className="min-w-0 space-y-4">
      <Label htmlFor={inputId} className="sr-only">
        찬양 제목, 아티스트, 주제 또는 YouTube 링크
      </Label>
      <Input
        id={inputId}
        type="search"
        autoComplete="off"
        value={query}
        maxLength={200}
        placeholder="제목, 아티스트, 주제 또는 YouTube 링크"
        onChange={(event) => setQuery(event.target.value)}
      />
      <p role="status" className="sr-only">
        {lastAddedTitle && `${lastAddedTitle} 담음. 모두 ${addedItems.length}곡`}
      </p>
      <div className="relative -mx-2 h-[min(55dvh,30rem)] overflow-y-auto px-2">
        {trimmedQuery && <YoutubePicker query={trimmedQuery} isAdded={isAdded} onAdd={handleAdd} />}
        {!isVideoUrl && (
          <section aria-label="등록된 찬양" aria-busy={isPending}>
            {isError && <ErrorState onRetry={refetch} />}
            {isPending && (
              <div className="space-y-3">
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <Skeleton key={index} className="h-14 rounded-lg" />
                ))}
              </div>
            )}
            {trimmedQuery && <h3 className="font-semibold">등록된 찬양</h3>}
            {songs?.length === 0 && (
              <p className="py-4 text-muted-foreground">
                등록된 찬양 중에는 맞는 곡이 없습니다. YouTube에서 찾아보세요.
              </p>
            )}
            <ul className="divide-y">
              {songs?.map((song) => {
                const item = toSongItem(song.id)
                return (
                  <PickerRow
                    key={song.id}
                    title={song.title}
                    isAdded={isAdded(item)}
                    onAdd={() => handleAdd(item, song.title)}
                  >
                    <SongSummary song={song} />
                  </PickerRow>
                )
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
