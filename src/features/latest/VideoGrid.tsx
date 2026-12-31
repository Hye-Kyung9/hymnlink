import { Link, useLocation } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { VideoThumbnail } from '@/components/youtube/VideoThumbnail'
import { useSongs } from '@/hooks/useSongs'
import type { YoutubeVideo } from '@/types/youtube.types'
import { formatDate } from '@/utils/date'
import { toLatestVideoPath } from '@/utils/paths'

const GRID_CLASS = 'grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3'

export function VideoGrid({ videos }: { videos: YoutubeVideo[] }) {
  const { data: songs = [] } = useSongs()
  const linkedVideoIds = new Set(songs.map(({ youtubeVideoId }) => youtubeVideoId))

  return (
    <ul className={GRID_CLASS}>
      {videos.map((video) => (
        <li key={video.id}>
          <VideoCard video={video} isLinked={linkedVideoIds.has(video.id)} />
        </li>
      ))}
    </ul>
  )
}

interface VideoCardProps {
  video: YoutubeVideo
  /** HymnLink 찬양의 공식 영상으로 등록되어 있는지 */
  isLinked: boolean
}

function VideoCard({ video, isLinked }: VideoCardProps) {
  const { search } = useLocation()

  return (
    <Link
      to={toLatestVideoPath(video.id)}
      // 상세 화면의 돌아가기 링크가 보던 목록을 그대로 열도록 주소를 넘긴다.
      state={{ listSearch: search }}
      className="group block rounded-lg"
    >
      <VideoThumbnail video={video} className="transition-opacity group-hover:opacity-90" />
      <h3 className="mt-3 line-clamp-2 leading-snug font-semibold underline-offset-4 group-hover:underline">
        {video.title}
      </h3>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {video.channelTitle} ·{' '}
        <time dateTime={video.publishedAt}>{formatDate(video.publishedAt)}</time>
      </p>
      {isLinked && (
        <Badge variant="sage" className="mt-2.5">
          말씀 연결
        </Badge>
      )}
    </Link>
  )
}

export function VideoGridSkeleton({ count }: { count: number }) {
  return (
    <ul aria-busy="true" className={GRID_CLASS}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <Skeleton className="aspect-video rounded-lg" />
          <Skeleton className="mt-3 h-5 w-4/5" />
          <Skeleton className="mt-2 h-4 w-1/2" />
        </li>
      ))}
    </ul>
  )
}
