import { useQuery } from '@tanstack/react-query'

import { YOUTUBE_QUERY_KEY, YOUTUBE_QUERY_OPTIONS } from '@/features/youtube/useYoutubeVideos'
import {
  getArtistDetail,
  getArtistVersions,
  getVersionSummaries,
  searchArtists,
} from '@/services/recording/recordingService'
import { loadVersionVideos } from '@/services/recording/versionVideoService'
import type { RecordingVideo } from '@/types/recording.types'

export function useArtistVersions(songId: string) {
  return useQuery({
    queryKey: ['recordings', 'song', songId],
    queryFn: () => getArtistVersions(songId),
  })
}

export function useArtistDetail(artistId: string) {
  return useQuery({
    queryKey: ['recordings', 'artist', artistId],
    queryFn: () => getArtistDetail(artistId),
  })
}

export function useArtistSearch(query: string) {
  return useQuery({
    queryKey: ['recordings', 'artist-search', query],
    queryFn: () => searchArtists(query),
  })
}

export function useVersionSummaries() {
  return useQuery({ queryKey: ['recordings', 'summaries'], queryFn: getVersionSummaries })
}

export function useVersionVideos(videos: RecordingVideo[]) {
  return useQuery({
    ...YOUTUBE_QUERY_OPTIONS,
    queryKey: [
      ...YOUTUBE_QUERY_KEY,
      'versions',
      videos.map(({ songId, videoId }) => `${songId}/${videoId}`),
    ],
    queryFn: () => loadVersionVideos(videos),
  })
}
