import { Link } from 'react-router'

import { SongCover } from '@/components/song/SongCover'
import type { SongRecord } from '@/types/song.types'
import { toSongPath } from '@/utils/paths'

interface SongSummaryProps {
  song: Pick<SongRecord, 'id' | 'title' | 'artist'>
  /** 제목을 찬양 상세 링크로 만든다. */
  isLinked?: boolean
}

/** 목록의 한 줄에 쓰는 커버, 제목, 아티스트 */
export function SongSummary({ song, isLinked = false }: SongSummaryProps) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <SongCover song={song} className="w-11 shrink-0 rounded-md" />
      <div className="min-w-0">
        <p className="leading-snug font-semibold">
          {isLinked ? (
            <Link
              to={toSongPath(song.id)}
              className="rounded-sm underline-offset-4 hover:underline"
            >
              {song.title}
            </Link>
          ) : (
            song.title
          )}
        </p>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{song.artist}</p>
      </div>
    </div>
  )
}
