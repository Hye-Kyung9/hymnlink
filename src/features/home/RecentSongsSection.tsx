import { ErrorState } from '@/components/common/ErrorState'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SongCard, SongCardSkeleton } from '@/components/song/SongCard'
import { ROUTES } from '@/constants/routes'
import { useRecentSongs } from '@/features/home/useRecentSongs'

const SONG_COUNT = 8
const TITLE_ID = 'home-recent-songs'

export function RecentSongsSection() {
  const { data: songs, isPending, isError, refetch } = useRecentSongs(SONG_COUNT)

  return (
    <section aria-labelledby={TITLE_ID} className="page-container py-14 sm:py-20">
      <SectionHeader
        id={TITLE_ID}
        title="최근 추가된 찬양"
        description="각 찬양과 이어지는 말씀도 함께 확인하세요."
        link={{ label: '찬양 검색하기', to: ROUTES.SONG_SEARCH }}
      />
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <ul
          aria-busy={isPending}
          className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4"
        >
          {isPending
            ? Array.from({ length: SONG_COUNT }, (_, index) => (
                <li key={index}>
                  <SongCardSkeleton />
                </li>
              ))
            : songs.map((song) => (
                <li key={song.id}>
                  <SongCard song={song} />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
