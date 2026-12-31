import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { YOUTUBE_QUERY_KEY, YOUTUBE_QUERY_OPTIONS } from '@/features/youtube/useYoutubeVideos'
import { getVideosByIds, IS_SAMPLE_YOUTUBE } from '@/services/youtube/latestVideoService'
import { useSetlistsStore } from '@/stores/setlistsStore'

/** 보관 한도인 30일보다 넉넉히 먼저 확인한다. */
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000

/** 담은 지 오래된 영상의 제목을 YouTube에서 다시 확인한다. 실패해도 링크는 그대로 쓸 수 있다. */
export function useRefreshSetlistVideos() {
  const setlists = useSetlistsStore((state) => state.setlists)
  const refreshVideos = useSetlistsStore((state) => state.refreshVideos)

  const [openedAt] = useState(() => Date.now())
  const staleIds = [
    ...new Set(
      setlists.flatMap(({ songs }) =>
        songs.flatMap(({ video }) =>
          video && openedAt - Date.parse(video.checkedAt) > REFRESH_AFTER_MS ? video.videoId : [],
        ),
      ),
    ),
  ]

  useQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'setlist-titles', staleIds],
    queryFn: async () => {
      refreshVideos(staleIds, await getVideosByIds(staleIds))
      return null
    },
    // 예시 데이터에는 실제 영상이 없어 담아 둔 제목을 지우게 된다.
    enabled: staleIds.length > 0 && !IS_SAMPLE_YOUTUBE,
  })
}
