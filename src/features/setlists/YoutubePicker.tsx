import { Search } from 'lucide-react'
import { useState } from 'react'

import { LoadMoreTrigger } from '@/components/common/LoadMoreTrigger'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { VideoThumbnail } from '@/components/youtube/VideoThumbnail'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { PickerRow } from '@/features/setlists/PickerRow'
import { SampleNotice } from '@/features/youtube/SampleNotice'
import { useMatchedVideos, useVideoDetail } from '@/features/youtube/useYoutubeVideos'
import { YoutubeErrorState } from '@/features/youtube/YoutubeErrorState'
import { toVideoItem } from '@/stores/setlistsStore'
import type { SetlistItem } from '@/types/setlist.types'
import type { YoutubeVideo } from '@/types/youtube.types'
import { parseYoutubeVideoId, toYoutubeWatchUrl } from '@/utils/youtubeUrl'

const SKELETON_COUNT = 3

interface VideoListProps {
  isAdded: (item: SetlistItem) => boolean
  onAdd: (item: SetlistItem, title: string) => void
}

interface YoutubePickerProps extends VideoListProps {
  query: string
}

/** 검색은 하루 횟수가 정해져 있어 입력할 때마다가 아니라 버튼을 눌렀을 때만 한다. */
export function YoutubePicker({ query, ...listProps }: YoutubePickerProps) {
  const [searchedQuery, setSearchedQuery] = useState<string | null>(null)
  const videoId = parseYoutubeVideoId(query)

  return (
    <section aria-labelledby="picker-youtube" className="mb-5 border-b pb-5 last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h3 id="picker-youtube" className="font-semibold">
          YouTube 영상
        </h3>
        <YoutubeAttribution />
      </div>
      <SampleNotice />
      {videoId ? (
        <LinkedVideo key={videoId} videoId={videoId} {...listProps} />
      ) : searchedQuery === query ? (
        <SearchedVideos query={query} {...listProps} />
      ) : (
        <Button
          type="button"
          variant="outline"
          className="mt-2 max-w-full"
          onClick={() => setSearchedQuery(query)}
        >
          <Search aria-hidden="true" />
          <span className="truncate">YouTube에서 ‘{query}’ 찾기</span>
        </Button>
      )}
    </section>
  )
}

function LinkedVideo({ videoId, ...listProps }: VideoListProps & { videoId: string }) {
  const { data: detail, isPending, error } = useVideoDetail(videoId)

  if (error) return <YoutubeErrorState error={error} />
  if (isPending) return <VideoRowsSkeleton count={1} />
  if (!detail) {
    return (
      <p className="py-4 text-muted-foreground">
        볼 수 없는 영상입니다. 링크가 맞는지, 비공개 영상이 아닌지 확인해 주세요.
      </p>
    )
  }
  return <VideoRows videos={[detail.video]} songId={detail.linkedSong?.song.id} {...listProps} />
}

function SearchedVideos({ query, ...listProps }: YoutubePickerProps) {
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useMatchedVideos({
    songQuery: query,
  })
  const videos = [
    ...new Map(
      data?.pages.flatMap(({ matches }) => matches).map(({ video }) => [video.id, video]),
    ).values(),
  ]

  return (
    <>
      <p role="status" className="sr-only">
        {data && `YouTube 영상 ${videos.length}개를 찾았습니다.`}
      </p>
      <VideoRows videos={videos} {...listProps} />
      {!data && !error && <VideoRowsSkeleton count={SKELETON_COUNT} />}
      {error && <YoutubeErrorState error={error} />}
      {data && videos.length === 0 && !hasNextPage && (
        <p className="py-4 text-muted-foreground">
          맞는 찬양 영상을 찾지 못했습니다. YouTube 링크를 위 칸에 붙여 넣어도 담을 수 있습니다.
        </p>
      )}
      {hasNextPage && !error && (
        <LoadMoreTrigger
          shownCount={videos.length}
          isLoading={isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
        />
      )}
    </>
  )
}

interface VideoRowsProps extends VideoListProps {
  videos: YoutubeVideo[]
  /** 이 영상이 공식 영상으로 등록된 찬양 */
  songId?: string
}

function VideoRows({ videos, songId, isAdded, onAdd }: VideoRowsProps) {
  return (
    <ul className="divide-y">
      {videos.map((video) => {
        const item = toVideoItem(video, songId)
        return (
          <PickerRow
            key={video.id}
            title={video.title}
            isAdded={isAdded(item)}
            onAdd={() => onAdd(item, video.title)}
          >
            <VideoThumbnail video={video} className="w-24 shrink-0 rounded-md" />
            <div className="min-w-0 flex-1">
              <a
                href={toYoutubeWatchUrl(video.id)}
                target="_blank"
                rel="noreferrer"
                className="line-clamp-2 rounded-sm text-sm leading-snug font-semibold underline-offset-4 hover:underline"
              >
                {video.title}
                <span className="sr-only"> (새 창)</span>
              </a>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{video.channelTitle}</p>
            </div>
          </PickerRow>
        )
      })}
    </ul>
  )
}

function VideoRowsSkeleton({ count }: { count: number }) {
  return (
    <div aria-busy="true" className="mt-3 space-y-3">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-14 rounded-lg" />
      ))}
    </div>
  )
}
