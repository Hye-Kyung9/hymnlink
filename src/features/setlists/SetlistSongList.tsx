import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type Modifier,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'

import { ErrorState } from '@/components/common/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { getItemTitle } from '@/features/setlists/getItemTitle'
import { SetlistSongRow } from '@/features/setlists/SetlistSongRow'
import { useSongs } from '@/hooks/useSongs'
import type { SetlistSong } from '@/types/setlist.types'

const SCREEN_READER_INSTRUCTIONS = {
  draggable:
    '스페이스 키로 찬양을 잡고, 위아래 화살표 키로 옮긴 뒤 다시 스페이스 키를 눌러 놓습니다. Esc 키를 누르면 취소합니다.',
}

const restrictToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 })

interface SetlistSongListProps {
  items: SetlistSong[]
  onMove: (fromIndex: number, toIndex: number) => void
  onRemove: (index: number) => void
  onMemoChange?: (index: number, memo: string) => void
}

export function SetlistSongList({ items, onMove, onRemove, onMemoChange }: SetlistSongListProps) {
  const { data: songs, isPending, isError, refetch } = useSongs()
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-6 py-12 text-center leading-relaxed text-muted-foreground">
        ‘찬양 추가’를 눌러 첫 찬양을 담아 보세요.
      </p>
    )
  }
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (isPending) {
    return (
      <div aria-busy="true" className="space-y-2">
        {items.map(({ id }) => (
          <Skeleton key={id} className="h-17 rounded-lg" />
        ))}
      </div>
    )
  }

  const findIndex = (id: UniqueIdentifier) => items.findIndex((item) => item.id === id)
  const findSong = (songId: string | null) => songs.find((song) => song.id === songId)
  const getTitle = (id: UniqueIdentifier) => {
    const item = items[findIndex(id)]
    return item ? getItemTitle(item, songs) : '찬양'
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `${getTitle(active.id)}, ${findIndex(active.id) + 1}번째. 잡음`,
    onDragOver: ({ over }) => (over ? `${findIndex(over.id) + 1}번째로 이동` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `${getTitle(active.id)}, ${findIndex(over.id) + 1}번째에 놓음` : '이동 취소',
    onDragCancel: ({ active }) => `${getTitle(active.id)}, 이동 취소`,
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onMove(findIndex(active.id), findIndex(over.id))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      accessibility={{ announcements, screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ol className="space-y-2">
          {items.map((item, index) => (
            <SetlistSongRow
              key={item.id}
              item={item}
              title={getItemTitle(item, songs)}
              order={index + 1}
              song={findSong(item.songId)}
              onRemove={() => onRemove(index)}
              onMemoChange={onMemoChange ? (memo) => onMemoChange(index, memo) : undefined}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  )
}
