import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from 'cn'
import { GripVertical, X } from 'lucide-react'

import { SongSummary } from '@/components/song/SongSummary'
import { Button } from '@/components/ui/button'
import type { Song } from '@/types/song.types'

interface SetlistSongRowProps {
  id: string
  order: number
  /** 데이터에서 빠진 찬양이면 undefined */
  song: Song | undefined
  onRemove: () => void
}

export function SetlistSongRow({ id, order, song, onRemove }: SetlistSongRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, attributes: { roleDescription: '순서를 바꿀 수 있는 항목' } })
  const title = song?.title ?? '찾을 수 없는 찬양'

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'flex items-center gap-2 rounded-lg border bg-card py-2.5 pr-2 pl-1 sm:gap-3',
        isDragging && 'relative z-10 border-ring shadow-md',
      )}
    >
      <Button
        ref={setActivatorNodeRef}
        type="button"
        variant="ghost"
        size="icon"
        className="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label={`${title} 순서 변경`}
      >
        <GripVertical aria-hidden="true" />
      </Button>
      <span className="w-5 shrink-0 text-center font-semibold text-sage tabular-nums">{order}</span>
      {song ? (
        <SongSummary song={song} isLinked />
      ) : (
        <p className="flex-1 text-muted-foreground">{title}</p>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-muted-foreground hover:text-destructive"
        aria-label={`${title} 빼기`}
        onClick={onRemove}
      >
        <X aria-hidden="true" />
      </Button>
    </li>
  )
}
