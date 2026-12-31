import { SongGrid } from '@/components/song/SongGrid'
import { useSongSearch } from '@/hooks/useSongSearch'
import { SectionHeader } from '@/components/common/SectionHeader'
import { ROUTES } from '@/constants/routes'
import { toSearchPath } from '@/utils/paths'

const MAX_SONGS = 4

/** 검색어에 맞는 HymnLink 찬양. YouTube 결과와 섞지 않고 따로 보여 준다. */
export function RegisteredSongs({ query }: { query: string }) {
  const { data: results = [] } = useSongSearch(query)
  if (results.length === 0) return null

  return (
    <section aria-labelledby="registered-songs" className="border-t pt-12">
      <SectionHeader
        id="registered-songs"
        title="말씀과 연결된 찬양"
        description={`HymnLink에 등록된 찬양 중 ‘${query}’에 맞는 ${results.length}곡입니다.`}
        link={
          results.length > MAX_SONGS
            ? { label: '모두 보기', to: toSearchPath(ROUTES.SONG_SEARCH, query) }
            : undefined
        }
      />
      <SongGrid songs={results.slice(0, MAX_SONGS).map(({ song }) => song)} />
    </section>
  )
}
