import { SongCard, SongCardSkeleton } from '@/components/song/SongCard'
import type { Song } from '@/types/song.types'

const GRID_CLASS = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4'

interface SongGridProps {
  songs: Song[]
}

export function SongGrid({ songs }: SongGridProps) {
  return (
    <ul className={GRID_CLASS}>
      {songs.map((song) => (
        <li key={song.id}>
          <SongCard song={song} />
        </li>
      ))}
    </ul>
  )
}

interface SongGridSkeletonProps {
  count: number
}

export function SongGridSkeleton({ count }: SongGridSkeletonProps) {
  return (
    <ul aria-busy="true" className={GRID_CLASS}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <SongCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
