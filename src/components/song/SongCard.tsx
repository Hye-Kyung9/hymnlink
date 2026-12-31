import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'

import { FavoriteButton } from '@/components/song/FavoriteButton'
import { SongCover } from '@/components/song/SongCover'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { THEME_LABELS } from '@/constants/themes'
import type { Song } from '@/types/song.types'
import { formatReference } from '@/utils/formatReference'
import { toSongPath } from '@/utils/paths'

const MAX_VISIBLE_THEMES = 2

interface SongCardProps {
  song: Song
}

export function SongCard({ song }: SongCardProps) {
  const [mainReference] = song.bibleReferences

  return (
    <article className="relative">
      <Link to={toSongPath(song.id)} className="group block rounded-lg">
        <SongCover song={song} className="transition-opacity group-hover:opacity-90" />
        <h3 className="mt-3 line-clamp-2 leading-snug font-semibold underline-offset-4 group-hover:underline">
          {song.title}
        </h3>
        <p className="mt-1 truncate text-sm text-muted-foreground">{song.artist}</p>
        {mainReference && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-sage">
            <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
            {formatReference(mainReference)}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {song.themes.slice(0, MAX_VISIBLE_THEMES).map((theme) => (
            <Badge key={theme} variant="secondary">
              {THEME_LABELS[theme]}
            </Badge>
          ))}
        </div>
      </Link>
      <FavoriteButton song={song} className="absolute top-2 right-2" />
    </article>
  )
}

export function SongCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-square rounded-lg" />
      <Skeleton className="mt-3 h-5 w-4/5" />
      <Skeleton className="mt-2 h-4 w-1/2" />
      <Skeleton className="mt-3 h-6 w-24" />
    </div>
  )
}
