import { UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { ROUTES } from '@/constants/routes'
import { ArtistSongList } from '@/features/recordings/ArtistSongList'
import { useArtistDetail, useVersionVideos } from '@/features/recordings/useRecordings'
import { VersionVideoGrid } from '@/features/recordings/VersionVideoGrid'
import { SampleNotice } from '@/features/youtube/SampleNotice'
import { VideoGridSkeleton } from '@/features/youtube/VideoGrid'
import { YoutubeErrorState } from '@/features/youtube/YoutubeErrorState'
import type { ArtistDetail } from '@/services/recording/recordingService'
import type { ArtistType } from '@/types/artist.types'
import { isHymn } from '@/utils/listenLinks'
import { toTeamVideosPath } from '@/utils/paths'

const TYPE_LABELS: Record<ArtistType, string> = {
  worship_team: '워십팀',
  artist: '찬양 아티스트',
  hymn_writer: '찬송가 작사자',
}

export function ArtistPage() {
  const { id = '' } = useParams()
  const { data: detail, isPending, isError, refetch } = useArtistDetail(id)

  if (isPending) {
    return (
      <>
        <PageHeader title="아티스트" />
        <div aria-busy="true" className="page-container space-y-4 pb-20">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      </>
    )
  }
  if (isError) {
    return (
      <>
        <PageHeader title="아티스트를 불러오지 못했습니다" />
        <div className="page-container pb-20">
          <ErrorState onRetry={() => void refetch()} />
        </div>
      </>
    )
  }
  if (!detail) {
    return (
      <>
        <PageHeader title="아티스트를 찾을 수 없습니다" />
        <div className="page-container pb-20">
          <EmptyState
            icon={UserRound}
            title="등록되지 않은 아티스트입니다"
            description="주소가 바뀌었을 수 있습니다. 이름으로 다시 찾아보세요."
            action={
              <Button asChild>
                <Link to={ROUTES.SONG_SEARCH}>아티스트 검색하기</Link>
              </Button>
            }
          />
        </div>
      </>
    )
  }
  return <ArtistContent detail={detail} />
}

function ArtistContent({ detail }: { detail: ArtistDetail }) {
  const { artist, originalSongs, coverSongs, recentVideos } = detail
  const isWriter = artist.type === 'hymn_writer'

  return (
    <>
      <PageHeader
        title={artist.name}
        description={[artist.englishName, TYPE_LABELS[artist.type]].filter(Boolean).join(' · ')}
      />
      <div className="page-container space-y-14 pb-20">
        {artist.channel ? (
          <div className="-mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <YoutubeAttribution href={artist.channel.officialUrl} label="공식 채널 열기" />
            <Link
              to={toTeamVideosPath(artist.id)}
              className="rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              최신 영상 모두 보기
            </Link>
          </div>
        ) : (
          !isWriter && (
            <p className="-mt-4 text-sm text-muted-foreground">
              공식 YouTube 채널을 확인하지 못해 이 아티스트의 영상은 아직 모으지 않았습니다.
            </p>
          )
        )}
        {originalSongs.length > 0 && (
          <ArtistSongList
            id="original-songs"
            title={isWriter ? '작사한 찬송가' : '원곡으로 발표한 찬양'}
            songs={originalSongs}
            artistId={artist.id}
          />
        )}
        {coverSongs.length > 0 && (
          <ArtistSongList
            id="cover-songs"
            title="다시 부른 찬양과 찬송가"
            songs={coverSongs}
            artistId={artist.id}
          />
        )}
        {originalSongs.length === 0 && coverSongs.length === 0 && (
          <p className="text-muted-foreground">
            HymnLink에 등록된 찬양 중에는 이 아티스트가 부른 영상을 찾지 못했습니다.
          </p>
        )}
        {recentVideos.length > 0 && <ArtistVideos detail={detail} />}
      </div>
    </>
  )
}

function ArtistVideos({ detail }: { detail: ArtistDetail }) {
  const { recentVideos, originalSongs, coverSongs } = detail
  const { data: videos, error } = useVersionVideos(recentVideos)
  const hymnIds = new Set(
    [...originalSongs, ...coverSongs].filter(({ song }) => isHymn(song)).map(({ song }) => song.id),
  )

  return (
    <section aria-labelledby="artist-videos">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="artist-videos" className="text-xl font-semibold">
            최근에 부른 영상
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            HymnLink에 등록된 찬양을 부른 영상입니다. 제목과 설명으로 자동으로 찾아 다른 곡이 섞여
            있을 수 있습니다.
          </p>
        </div>
        <YoutubeAttribution />
      </div>
      <SampleNotice />
      {error ? (
        <YoutubeErrorState error={error} />
      ) : videos ? (
        <VersionVideoGrid videos={videos} isHymnSong={(songId) => hymnIds.has(songId)} />
      ) : (
        <VideoGridSkeleton count={Math.min(6, recentVideos.length)} />
      )}
    </section>
  )
}
