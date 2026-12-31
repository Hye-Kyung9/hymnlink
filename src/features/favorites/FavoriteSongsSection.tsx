import { ErrorState } from '@/components/common/ErrorState'
import { SongGrid, SongGridSkeleton } from '@/components/song/SongGrid'
import { useSongs } from '@/hooks/useSongs'
import { useFavoritesStore } from '@/stores/favoritesStore'

const TITLE_ID = 'favorite-songs'

export function FavoriteSongsSection() {
  const songIds = useFavoritesStore((state) => state.songIds)
  const { data: songs, isPending, isError, refetch } = useSongs()

  const favoriteSongs = songIds.flatMap((id) => songs?.find((song) => song.id === id) ?? [])

  return (
    <section aria-labelledby={TITLE_ID}>
      <h2 id={TITLE_ID} className="text-xl font-semibold">
        즐겨찾는 찬양
      </h2>
      {songIds.length === 0 ? (
        <p className="mt-2 leading-relaxed text-muted-foreground">
          찬양의 하트를 누르면 이곳에 모입니다. 이 브라우저에만 저장됩니다.
        </p>
      ) : (
        <div className="mt-5">
          {isPending && <SongGridSkeleton count={songIds.length} />}
          {isError && <ErrorState onRetry={() => void refetch()} />}
          {songs && <SongGrid songs={favoriteSongs} />}
        </div>
      )}
    </section>
  )
}
