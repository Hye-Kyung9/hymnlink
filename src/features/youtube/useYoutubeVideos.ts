import { useInfiniteQuery, useQuery } from '@tanstack/react-query'

import { YoutubeError } from '@/utils/youtubeError'
import {
  getChannelVideos,
  getLatestVideos,
  getVideoDetail,
  searchYoutube,
} from '@/services/youtube/latestVideoService'
import { findVideosForSong, findVideosForVerses } from '@/services/youtube/videoMatchService'
import type { VerseRange } from '@/services/youtube/videoVerseMatcher'
import { getWorshipTeams } from '@/services/youtube/worshipTeamService'

/** YouTube 조회의 공통 앞부분. 다시 시도할 때 한꺼번에 새로 받는다. */
export const YOUTUBE_QUERY_KEY = ['youtube']

const MINUTE_MS = 60 * 1000

/** 할당량을 아끼려고 다른 조회보다 오래 다시 쓰고, 연결 문제일 때만 한 번 더 시도한다. */
const YOUTUBE_QUERY_OPTIONS = {
  staleTime: 30 * MINUTE_MS,
  gcTime: 60 * MINUTE_MS,
  retry: (failureCount: number, error: Error) =>
    failureCount < 1 && error instanceof YoutubeError && error.kind === 'network',
}

export function useWorshipTeams() {
  return useQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'teams'],
    queryFn: getWorshipTeams,
  })
}

export function useLatestVideos() {
  return useQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'latest'],
    queryFn: getLatestVideos,
  })
}

export function useChannelVideos(channelId: string) {
  return useInfiniteQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'channel', channelId],
    queryFn: ({ pageParam }) => getChannelVideos(channelId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextPageToken }) => nextPageToken,
  })
}

export function useYoutubeSearch(query: string, channelId: string | null) {
  return useInfiniteQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'search', query, channelId],
    queryFn: ({ pageParam }) => searchYoutube({ query, channelId, pageToken: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextPageToken }) => nextPageToken,
  })
}

export function useVideoDetail(videoId: string) {
  return useQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'video', videoId],
    queryFn: () => getVideoDetail(videoId),
  })
}

/** 말씀이나 찬양 제목 중 하나로 찾는다. */
export type VideoMatchTarget = { range: VerseRange } | { songQuery: string }

export function useMatchedVideos(target: VideoMatchTarget) {
  return useInfiniteQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [...YOUTUBE_QUERY_KEY, 'matched', target],
    queryFn: ({ pageParam }) =>
      'range' in target
        ? findVideosForVerses(target.range, pageParam)
        : findVideosForSong(target.songQuery, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextPageToken }) => nextPageToken,
  })
}
