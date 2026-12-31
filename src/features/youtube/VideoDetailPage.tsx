import { ArrowLeft, VideoOff } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SongConnections } from '@/components/song/SongConnections'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { YoutubePlayer } from '@/components/youtube/YoutubePlayer'
import { ROUTES } from '@/constants/routes'
import { AddToSetlistButton } from '@/features/setlists/AddToSetlistButton'
import { SampleNotice } from '@/features/youtube/SampleNotice'
import { useVideoDetail } from '@/features/youtube/useYoutubeVideos'
import { LinkedSongPanel, UnlinkedVideoPanel } from '@/features/youtube/VideoSongPanel'
import { YoutubeErrorState } from '@/features/youtube/YoutubeErrorState'
import type { VideoDetail } from '@/services/youtube/latestVideoService'
import { toVideoItem } from '@/stores/setlistsStore'
import type { YoutubeVideo } from '@/types/youtube.types'
import { formatDate } from '@/utils/date'
import { toYoutubeWatchUrl } from '@/utils/youtubeUrl'

export function VideoDetailPage() {
  const { videoId = '' } = useParams()
  const { data: detail, isPending, error } = useVideoDetail(videoId)

  if (isPending) return <VideoDetailSkeleton />
  if (error) {
    return (
      <>
        <PageHeader eyebrow={<BackToListLink />} title="영상을 불러오지 못했습니다" />
        <div className="page-container pb-20">
          <YoutubeErrorState error={error} />
        </div>
      </>
    )
  }
  if (!detail) {
    return (
      <>
        <PageHeader eyebrow={<BackToListLink />} title="영상을 찾을 수 없습니다" />
        <div className="page-container pb-20">
          <EmptyState
            icon={VideoOff}
            title="삭제되었거나 비공개로 바뀐 영상입니다"
            description="워십팀 최신 영상에서 다른 영상을 찾아보세요."
            action={
              <Button asChild>
                <Link to={ROUTES.LATEST}>최신 영상 보기</Link>
              </Button>
            }
          />
        </div>
      </>
    )
  }
  return <VideoDetailContent detail={detail} />
}

function VideoDetailContent({ detail }: { detail: VideoDetail }) {
  const { video, linkedSong, sameTitleSongs, verseLinks } = detail

  return (
    <>
      <title>{`${video.title} | HymnLink`}</title>
      <div className="page-container pt-8 pb-14 sm:pt-10 sm:pb-16">
        <BackToListLink />
        <div className="mt-5 max-w-4xl space-y-5">
          <SampleNotice />
          {video.isEmbeddable === false ? (
            <PlaybackUnavailable video={video} />
          ) : (
            <YoutubePlayer videoId={video.id} title={video.title} />
          )}
          <div>
            <h1 className="text-xl leading-snug font-semibold sm:text-2xl sm:leading-snug">
              {video.title}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {video.channelTitle} · {formatDate(video.publishedAt)} 업로드
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <AddToSetlistButton
                title={linkedSong?.song.title ?? video.title}
                item={toVideoItem(video, linkedSong?.song.id)}
              />
              <YoutubeAttribution href={toYoutubeWatchUrl(video.id)} label="YouTube에서 보기" />
            </div>
          </div>
          {linkedSong ? (
            <LinkedSongPanel song={linkedSong.song} />
          ) : (
            <UnlinkedVideoPanel sameTitleSongs={sameTitleSongs} verseLinks={verseLinks} />
          )}
        </div>
      </div>
      {linkedSong && <SongConnections detail={linkedSong} />}
    </>
  )
}

function PlaybackUnavailable({ video }: { video: YoutubeVideo }) {
  return (
    <div className="flex aspect-video min-h-50 flex-col items-center justify-center gap-4 rounded-lg bg-secondary px-6 text-center">
      <VideoOff className="size-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
      <p>이 영상은 HymnLink에서 재생할 수 없습니다.</p>
      <Button asChild variant="outline">
        <a href={toYoutubeWatchUrl(video.id)} target="_blank" rel="noreferrer">
          YouTube에서 재생
          <span className="sr-only">(새 창)</span>
        </a>
      </Button>
    </div>
  )
}

/** 목록에서 들어왔다면 보던 조건 그대로 돌아간다. */
function BackToListLink() {
  const { state } = useLocation() as { state: { from?: string } | null }

  return (
    <Link
      to={state?.from ?? ROUTES.LATEST}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {state?.from ? '이전 목록' : '워십팀 최신 영상'}
    </Link>
  )
}

function VideoDetailSkeleton() {
  return (
    <div aria-busy="true" className="page-container pt-8 pb-20 sm:pt-10">
      <title>영상 | HymnLink</title>
      <h1 className="sr-only">영상을 불러오는 중</h1>
      <Skeleton className="h-9 w-24" />
      <div className="mt-5 max-w-4xl space-y-5">
        <Skeleton className="aspect-video rounded-lg" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-56" />
      </div>
    </div>
  )
}
