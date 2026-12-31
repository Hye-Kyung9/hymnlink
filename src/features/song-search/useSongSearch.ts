import { useQuery } from '@tanstack/react-query'

import { searchSongs } from '@/services/song/songSearchService'

export function useSongSearch(query: string) {
  return useQuery({
    queryKey: ['songs', 'search', query],
    queryFn: () => searchSongs(query),
    enabled: query !== '',
  })
}
