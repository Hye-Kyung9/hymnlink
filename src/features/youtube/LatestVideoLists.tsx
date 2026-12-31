import { SearchX, Video } from 'lucide-react'

import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import {
  useChannelVideos,
  useLatestVideos,
  useYoutubeSearch,
} from '@/features/youtube/useYoutubeVideos'
import { VideoSection } from '@/features/youtube/VideoSection'
import { filterVideos } from '@/services/youtube/videoMatcher'
import { getParticle } from '@/utils/particle'

/**
 * 채널마다 최근 50개까지 받으므로, 합친 목록도 최신 50개까지만 순서가 정확하다.
 * 그보다 오래된 영상은 팀을 골라 이어서 본다.
 */
const MAX_LATEST_VIDEOS = 48

interface VideoListProps {
  query: string
  visibleCount: number
  onShowMore: () => void
  onSearchYoutube: (query: string) => void
}

export function AllTeamsVideos({ query, visibleCount, onShowMore, ...props }: VideoListProps) {
  const { data, error } = useLatestVideos()
  const videos =
    data && (query ? filterVideos(data.videos, query) : data.videos.slice(0, MAX_LATEST_VIDEOS))

  return (
    <VideoSection
      title={query ? `‘${query}’에 맞는 최근 영상` : '최신 업로드 영상'}
      description={
        data && data.failedChannels.length > 0
          ? `${data.failedChannels.join(', ')} 채널은 지금 불러오지 못했습니다.`
          : undefined
      }
      videos={videos}
      error={error}
      visibleCount={visibleCount}
      onShowMore={onShowMore}
      emptyState={<NoVideos query={query} {...props} />}
      endNote={query ? undefined : '더 오래된 영상은 워십팀을 골라 볼 수 있습니다.'}
    />
  )
}

interface TeamVideosProps extends VideoListProps {
  teamName: string
  channelId: string
}

export function TeamVideos({
  teamName,
  channelId,
  query,
  visibleCount,
  onShowMore,
  ...props
}: TeamVideosProps) {
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useChannelVideos(channelId)
  const loadedVideos = data?.pages.flatMap((page) => page.videos)
  const videos = loadedVideos && filterVideos(loadedVideos, query)

  const handleShowMore = () => {
    onShowMore()
    if (hasNextPage && (videos?.length ?? 0) <= visibleCount) void fetchNextPage()
  }

  return (
    <VideoSection
      title={query ? `${teamName} 영상 중 ‘${query}’` : `${teamName} 최신 영상`}
      description={
        query && loadedVideos ? `최근 영상 ${loadedVideos.length}개에서 찾았습니다.` : undefined
      }
      videos={videos}
      error={error}
      visibleCount={visibleCount}
      // 검색 중에는 맞는 영상이 나올 때까지 계속 받지 않고 YouTube 검색으로 안내한다.
      hasNextPage={hasNextPage && !query}
      isFetchingMore={isFetchingNextPage}
      onShowMore={handleShowMore}
      emptyState={<NoVideos query={query} {...props} />}
    />
  )
}

interface YoutubeSearchVideosProps extends Omit<VideoListProps, 'onSearchYoutube'> {
  teamName: string | null
  channelId: string | null
}

export function YoutubeSearchVideos({
  teamName,
  channelId,
  query,
  visibleCount,
  onShowMore,
}: YoutubeSearchVideosProps) {
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useYoutubeSearch(
    query,
    channelId,
  )
  const videos = data?.pages.flatMap((page) => page.videos)

  const handleShowMore = () => {
    onShowMore()
    if (hasNextPage && (videos?.length ?? 0) <= visibleCount) void fetchNextPage()
  }

  return (
    <VideoSection
      title={`YouTube에서 찾은 ‘${query}’`}
      description={
        channelId
          ? `${teamName} 공식 채널에서 최근에 올라온 순서입니다.`
          : 'YouTube 전체에서 관련도가 높은 순서입니다. 공식 채널이 아닌 영상도 있을 수 있습니다.'
      }
      videos={videos}
      error={error}
      visibleCount={visibleCount}
      hasNextPage={hasNextPage}
      isFetchingMore={isFetchingNextPage}
      onShowMore={handleShowMore}
      endNote="찾는 영상이 없으면 검색어를 더 자세히 입력해 보세요."
      emptyState={
        <EmptyState
          icon={SearchX}
          title={`YouTube에서 ‘${query}’ 영상을 찾지 못했습니다`}
          description="제목의 일부만 입력하거나 워십팀 선택을 풀고 다시 검색해 보세요."
        />
      }
    />
  )
}

function NoVideos({ query, onSearchYoutube }: Pick<VideoListProps, 'query' | 'onSearchYoutube'>) {
  if (!query) {
    return (
      <EmptyState
        icon={Video}
        title="공개된 영상이 없습니다"
        description="다른 워십팀을 골라 보세요."
      />
    )
  }
  return (
    <EmptyState
      icon={SearchX}
      title={`불러온 영상에는 ‘${query}’${getParticle(query, '이/가')} 없습니다`}
      description="더 오래된 영상이거나 다른 채널의 영상일 수 있습니다."
      action={<Button onClick={() => onSearchYoutube(query)}>YouTube에서 ‘{query}’ 검색</Button>}
    />
  )
}
