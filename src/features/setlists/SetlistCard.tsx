import { BookOpen, CalendarDays, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { useSongs } from '@/hooks/useSongs'
import type { Setlist } from '@/types/setlist.types'
import { formatDateKey } from '@/utils/date'
import { toSetlistPath } from '@/utils/paths'

const MAX_VISIBLE_SONGS = 4

interface SetlistCardProps {
  setlist: Setlist
  onDelete: () => void
}

export function SetlistCard({ setlist, onDelete }: SetlistCardProps) {
  const { data: songs, isError } = useSongs()
  const hiddenSongCount = setlist.songs.length - MAX_VISIBLE_SONGS

  return (
    <article className="flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-input sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 text-lg leading-snug font-semibold">
          <Link
            to={toSetlistPath(setlist.id)}
            className="rounded-sm underline-offset-4 hover:underline"
          >
            {setlist.title}
          </Link>
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mt-1.5 -mr-2 text-muted-foreground hover:text-destructive"
          aria-label={`${setlist.title} 삭제`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      {setlist.theme && <p className="mt-1">{setlist.theme}</p>}
      <div className="mt-3 space-y-1.5 text-sm">
        <p className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
          {setlist.date ? formatDateKey(setlist.date) : '날짜 미정'}
        </p>
        {setlist.bibleReference && (
          <p className="flex items-center gap-2 text-sage">
            <BookOpen className="size-4 shrink-0" aria-hidden="true" />
            {setlist.bibleReference}
          </p>
        )}
      </div>
      <div className="mt-4 border-t pt-4 text-sm">
        {setlist.songs.length === 0 ? (
          <p className="text-muted-foreground">아직 담은 찬양이 없습니다.</p>
        ) : isError ? (
          <p className="text-muted-foreground">
            찬양 {setlist.songs.length}곡 · 제목을 불러오지 못했습니다.
          </p>
        ) : (
          <>
            <ol className="space-y-1.5">
              {setlist.songs.slice(0, MAX_VISIBLE_SONGS).map(({ id, songId }, index) => (
                <li key={id} className="flex gap-2">
                  <span className="w-4 shrink-0 text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                  <span className="truncate">
                    {songs
                      ? (songs.find((song) => song.id === songId)?.title ?? '찾을 수 없는 찬양')
                      : '…'}
                  </span>
                </li>
              ))}
            </ol>
            {hiddenSongCount > 0 && (
              <p className="mt-1.5 pl-6 text-muted-foreground">외 {hiddenSongCount}곡</p>
            )}
          </>
        )}
      </div>
    </article>
  )
}
