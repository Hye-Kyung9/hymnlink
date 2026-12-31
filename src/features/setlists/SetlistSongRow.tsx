import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from 'cn'
import { GripVertical, X } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { SongSummary } from '@/components/song/SongSummary'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { SetlistSong } from '@/types/setlist.types'
import type { Song } from '@/types/song.types'
import { toLatestVideoPath } from '@/utils/paths'
import { toYoutubeWatchUrl } from '@/utils/youtubeUrl'

interface SetlistSongRowProps {
  item: SetlistSong
  title: string
  order: number
  /** 등록된 찬양이 아니거나 데이터에서 빠졌으면 undefined */
  song: Song | undefined
  onRemove: () => void
  onMemoChange?: (memo: string) => void
}

export function SetlistSongRow({
  item,
  title,
  order,
  song,
  onRemove,
  onMemoChange,
}: SetlistSongRowProps) {
  const { pathname } = useLocation()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, attributes: { roleDescription: '순서를 바꿀 수 있는 항목' } })
  const { video } = item
  const youtubeUrl = video ? toYoutubeWatchUrl(video.videoId) : song?.youtubeUrl

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'min-w-0 rounded-lg border bg-card py-2.5 pr-2 pl-1',
        isDragging && 'relative z-10 border-ring shadow-md',
      )}
    >
      <div className="flex items-center gap-2 sm:gap-3">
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
        <span className="w-5 shrink-0 text-center font-semibold text-sage tabular-nums">
          {order}
        </span>
        <div className="min-w-0 flex-1">
          {song ? (
            <SongSummary song={song} isLinked />
          ) : video ? (
            <>
              <p className="line-clamp-2 leading-snug font-semibold">
                <Link
                  to={toLatestVideoPath(video.videoId)}
                  state={{ from: pathname }}
                  className="rounded-sm underline-offset-4 hover:underline"
                >
                  {title}
                </Link>
              </p>
              {video.channelTitle && (
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {video.channelTitle}
                </p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">{title}</p>
          )}
          {youtubeUrl && (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-sm py-0.5 text-sm text-primary underline-offset-4 hover:underline"
            >
              <img src="/youtube-icon.svg" alt="" className="h-3.5 w-auto shrink-0" />
              <span className="truncate">
                {song && video?.title ? video.title : 'YouTube에서 보기'}
              </span>
              <span className="sr-only">: {title} (새 창)</span>
            </a>
          )}
        </div>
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
      </div>
      {onMemoChange && (
        <div className="mt-2 pr-1 pl-12">
          <Textarea
            aria-label={`${title} 메모`}
            value={item.memo ?? ''}
            maxLength={200}
            placeholder="이 순서의 메모"
            onChange={(event) => onMemoChange(event.target.value)}
            className="min-h-16"
          />
        </div>
      )}
    </li>
  )
}
