import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { LoadMoreTrigger } from '@/components/common/LoadMoreTrigger'
import { Button } from '@/components/ui/button'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { SampleNotice } from '@/features/youtube/SampleNotice'
import { useMatchedVideos, type VideoMatchTarget } from '@/features/youtube/useYoutubeVideos'
import { VideoCard, VideoGridSkeleton } from '@/features/youtube/VideoGrid'
import { VideoVerseLinks } from '@/features/youtube/VideoVerseLinks'
import { YoutubeErrorState } from '@/features/youtube/YoutubeErrorState'
import { SEARCH_PARAMS } from '@/utils/paths'

const SKELETON_COUNT = 4
const YOUTUBE_SOURCE = 'youtube'

interface MatchedVideosProps {
  title: string
  description: string
  buttonLabel: string
  emptyMessage: string
  target: VideoMatchTarget
}

/** YouTube에서 찾은 찬양과 말씀을 잇는다. 하루 검색 횟수가 정해져 있어 버튼을 눌렀을 때만 찾는다. */
export function MatchedVideos({
  title,
  description,
  buttonLabel,
  ...listProps
}: MatchedVideosProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  // 영상을 보고 돌아와도 결과가 남도록 주소에 적어 둔다.
  const isOpen = searchParams.get(SEARCH_PARAMS.SOURCE) === YOUTUBE_SOURCE

  const handleOpen = () => {
    setSearchParams(
      (params) => {
        params.set(SEARCH_PARAMS.SOURCE, YOUTUBE_SOURCE)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return (
    <section aria-labelledby="matched-videos-title" className="border-t pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="matched-videos-title" className="text-xl font-semibold">
          {title}
        </h2>
        <YoutubeAttribution />
      </div>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      {isOpen ? (
        <MatchedVideoList {...listProps} />
      ) : (
        <Button variant="outline" size="lg" className="mt-4" onClick={handleOpen}>
          <Search aria-hidden="true" />
          {buttonLabel}
        </Button>
      )}
    </section>
  )
}

function MatchedVideoList({
  target,
  emptyMessage,
}: Pick<MatchedVideosProps, 'target' | 'emptyMessage'>) {
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useMatchedVideos(target)
  const matches = [
    ...new Map(
      data?.pages.flatMap((page) => page.matches).map((match) => [match.video.id, match]),
    ).values(),
  ]

  return (
    <div className="mt-6 space-y-8">
      <SampleNotice />
      {!data && !error && <VideoGridSkeleton count={SKELETON_COUNT} isCompact />}
      {matches.length > 0 && (
        <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2">
          {matches.map(({ video, links }) => (
            <li key={video.id}>
              <VideoCard video={video} />
              {links.length > 0 && (
                <div className="mt-3 border-l-2 border-sage/40 pl-3">
                  <VideoVerseLinks links={links} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="sr-only">
        {data && `영상 ${matches.length}개를 찾았습니다.`}
      </p>
      {data && matches.length === 0 && !hasNextPage && (
        <p className="text-muted-foreground">{emptyMessage}</p>
      )}
      {error && <YoutubeErrorState error={error} />}
      {hasNextPage && !error && (
        <LoadMoreTrigger
          shownCount={matches.length}
          isLoading={isFetchingNextPage}
          onLoadMore={() => void fetchNextPage()}
        />
      )}
    </div>
  )
}
