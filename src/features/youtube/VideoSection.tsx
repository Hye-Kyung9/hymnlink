import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { VideoGrid, VideoGridSkeleton } from '@/features/youtube/VideoGrid'
import { YoutubeErrorState } from '@/features/youtube/YoutubeErrorState'
import type { YoutubeVideo } from '@/types/youtube.types'

const SKELETON_COUNT = 6

interface VideoSectionProps {
  title: string
  description?: string
  /** 아직 받지 못했으면 undefined */
  videos: YoutubeVideo[] | undefined
  error: Error | null
  visibleCount: number
  /** 받아 둔 영상 말고도 더 받을 영상이 있는지 */
  hasNextPage?: boolean
  isFetchingMore?: boolean
  onShowMore: () => void
  emptyState: ReactNode
  /** 목록을 끝까지 펼쳤을 때 이어지는 안내 */
  endNote?: string
}

export function VideoSection({
  title,
  description,
  videos,
  error,
  visibleCount,
  hasNextPage = false,
  isFetchingMore = false,
  onShowMore,
  emptyState,
  endNote,
}: VideoSectionProps) {
  const hasMore = hasNextPage || (videos?.length ?? 0) > visibleCount

  return (
    <section aria-labelledby="videos-title" aria-live="polite">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="videos-title" className="text-xl font-semibold">
            {title}
          </h2>
          {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        <YoutubeAttribution />
      </div>
      {videos && videos.length > 0 && <VideoGrid videos={videos.slice(0, visibleCount)} />}
      {/* 더 보기에 실패해도 이미 받은 영상은 그대로 둔다. */}
      {error ? (
        <div className="mt-8 first:mt-0">
          <YoutubeErrorState error={error} />
        </div>
      ) : videos === undefined ? (
        <VideoGridSkeleton count={SKELETON_COUNT} />
      ) : videos.length === 0 && !hasNextPage ? (
        emptyState
      ) : hasMore ? (
        <div className="mt-10 text-center">
          <Button variant="outline" size="lg" disabled={isFetchingMore} onClick={onShowMore}>
            {isFetchingMore ? '불러오는 중' : '영상 더 보기'}
          </Button>
        </div>
      ) : (
        endNote && <p className="mt-10 text-center text-sm text-muted-foreground">{endNote}</p>
      )}
    </section>
  )
}
