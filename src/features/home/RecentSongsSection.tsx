import { ErrorState } from '@/components/common/ErrorState'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SongGrid, SongGridSkeleton } from '@/components/song/SongGrid'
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
      {isPending && <SongGridSkeleton count={SONG_COUNT} />}
      {isError && <ErrorState onRetry={() => void refetch()} />}
      {songs && <SongGrid songs={songs} />}
    </section>
  )
}
