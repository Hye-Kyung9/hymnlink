import { FilterChip } from '@/components/common/FilterChip'
import { Button } from '@/components/ui/button'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { getVersionLabel, VERSION_TYPES } from '@/constants/versions'
import { useVersionVideos } from '@/features/recordings/useRecordings'
import { useVersionFilters } from '@/features/recordings/useVersionFilters'
import { VersionVideoGrid } from '@/features/recordings/VersionVideoGrid'
import { SampleNotice } from '@/features/youtube/SampleNotice'
import { VideoGridSkeleton } from '@/features/youtube/VideoGrid'
import { YoutubeErrorState } from '@/features/youtube/YoutubeErrorState'
import type { ArtistVersions } from '@/types/recording.types'

const PREVIEW_COUNT = 6

interface SongVersionVideosProps {
  /** 영상이 있는 아티스트만 */
  versions: ArtistVersions[]
  isHymnSong: boolean
}

/** 아티스트별 영상. 부른 영상을 최신순으로 먼저 보여 준다. */
export function SongVersionVideos({ versions, isHymnSong }: SongVersionVideosProps) {
  const filters = useVersionFilters()
  const videos = versions.flatMap(({ recordings }) => recordings.flatMap((item) => item.videos))
  const { data: loadedVideos, error } = useVersionVideos(videos)

  // 주소에 적힌 아티스트가 이 찬양을 부르지 않았으면 전체를 보여 준다.
  const artistId = versions.some(({ artist }) => artist.id === filters.artistId)
    ? filters.artistId
    : null
  const artistVideos = videos.filter((video) => !artistId || video.artistId === artistId)
  const types = VERSION_TYPES.filter((type) =>
    artistVideos.some(({ versionType }) => versionType === type),
  )
  const versionType = types.find((type) => type === filters.versionType) ?? null
  const matchedVideos = loadedVideos?.filter(
    (video) =>
      (!artistId || video.artistId === artistId) &&
      (!versionType || video.versionType === versionType),
  )
  const shownVideos = filters.isExpanded ? matchedVideos : matchedVideos?.slice(0, PREVIEW_COUNT)

  return (
    <div className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h3 className="text-xl font-semibold">아티스트별 영상</h3>
        <YoutubeAttribution />
      </div>
      <div className="mt-4 mb-8 space-y-3">
        {versions.length > 1 && (
          <div role="group" aria-label="아티스트 선택" className="flex flex-wrap gap-2">
            <FilterChip isSelected={!artistId} onClick={() => filters.selectArtist(null)}>
              모든 아티스트
            </FilterChip>
            {versions.map(({ artist }) => (
              <FilterChip
                key={artist.id}
                isSelected={artist.id === artistId}
                onClick={() => filters.selectArtist(artist.id)}
              >
                {artist.name}
              </FilterChip>
            ))}
          </div>
        )}
        {types.length > 1 && (
          <div role="group" aria-label="버전 종류 선택" className="flex flex-wrap gap-2">
            <FilterChip isSelected={!versionType} onClick={() => filters.selectVersionType(null)}>
              모든 종류
            </FilterChip>
            {types.map((type) => (
              <FilterChip
                key={type}
                isSelected={type === versionType}
                onClick={() => filters.selectVersionType(type)}
              >
                {getVersionLabel(type, isHymnSong)}
              </FilterChip>
            ))}
          </div>
        )}
        <SampleNotice />
      </div>
      {error ? (
        <YoutubeErrorState error={error} />
      ) : !shownVideos || !matchedVideos ? (
        <VideoGridSkeleton count={Math.min(PREVIEW_COUNT, artistVideos.length)} />
      ) : (
        <>
          <p role="status" className="sr-only">
            영상 {matchedVideos.length}개 중 {shownVideos.length}개 표시
          </p>
          {shownVideos.length > 0 ? (
            <VersionVideoGrid videos={shownVideos} isHymnSong={() => isHymnSong} />
          ) : (
            <p className="text-muted-foreground">지금 볼 수 있는 영상이 없습니다.</p>
          )}
          {matchedVideos.length > shownVideos.length && (
            <div className="mt-10 text-center">
              <Button variant="outline" size="lg" onClick={filters.expand}>
                모든 버전 보기 ({matchedVideos.length}개)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
