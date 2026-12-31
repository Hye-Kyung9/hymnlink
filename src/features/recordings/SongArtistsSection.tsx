import { ErrorState } from '@/components/common/ErrorState'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { ArtistVersionCard } from '@/features/recordings/ArtistVersionCard'
import { SongVersionVideos } from '@/features/recordings/SongVersionVideos'
import { useArtistVersions } from '@/features/recordings/useRecordings'
import { MatchedVideos } from '@/features/youtube/MatchedVideos'
import type { Song } from '@/types/song.types'
import { isHymn } from '@/utils/listenLinks'

const SKELETON_COUNT = 3

/** 한 찬양을 부른 원곡 아티스트와 다른 아티스트, 그 영상들 */
export function SongArtistsSection({ song }: { song: Song }) {
  const { data: versions, isError, refetch } = useArtistVersions(song.id)
  const isHymnSong = isHymn(song)
  const original = versions?.find(({ isOriginal }) => isOriginal)
  const covers = versions?.filter(({ isOriginal }) => !isOriginal) ?? []
  const versionsWithVideos = versions?.filter(({ videoCount }) => videoCount > 0) ?? []

  return (
    <section aria-labelledby="song-artists" className="page-container py-14 sm:py-16">
      <SectionHeader
        id="song-artists"
        title="이 찬양을 부른 아티스트"
        description="워십팀 공식 채널의 영상 제목과 설명을 비교해 자동으로 찾았습니다. 제목이 같은 다른 곡이 섞여 있을 수 있습니다."
      />
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : !versions ? (
        <div aria-busy="true" className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <Skeleton key={index} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {original && (
            <div className="mb-8 md:w-1/2 md:pr-2">
              <ArtistVersionCard versions={original} isHymnSong={isHymnSong} />
            </div>
          )}
          {covers.length > 0 ? (
            <>
              <h3 className="mb-4 text-xl font-semibold">
                {isHymnSong ? '찬송가를 부른 아티스트' : '다시 부른 아티스트'}{' '}
                <span className="font-normal text-muted-foreground">{covers.length}팀</span>
              </h3>
              <ul className="grid gap-4 md:grid-cols-2">
                {covers.map((item) => (
                  <li key={item.artist.id}>
                    <ArtistVersionCard versions={item} isHymnSong={isHymnSong} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted-foreground">
              등록된 워십팀 채널에서는 다른 아티스트가 부른 영상을 찾지 못했습니다.
            </p>
          )}
          {versionsWithVideos.length > 0 && (
            <SongVersionVideos versions={versionsWithVideos} isHymnSong={isHymnSong} />
          )}
        </>
      )}
      <div className="mt-14">
        <MatchedVideos
          title="다른 아티스트의 버전 찾기"
          description="등록된 워십팀 말고도 이 찬양을 부른 가수나 개인 채널의 영상을 YouTube에서 찾습니다. 공식 채널인지, 같은 곡인지는 확인되지 않았습니다."
          buttonLabel="YouTube에서 다른 버전 찾기"
          emptyMessage="위에 있는 영상 말고는 같은 제목으로 부른 영상을 찾지 못했습니다."
          target={{ versionsOf: song.id }}
        />
      </div>
    </section>
  )
}
