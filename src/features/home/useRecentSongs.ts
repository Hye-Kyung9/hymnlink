import { useQuery } from '@tanstack/react-query'

import { getRecentSongs } from '@/services/song/songService'

export function useRecentSongs(limit: number) {
  return useQuery({
    queryKey: ['songs', 'recent', limit],
    queryFn: () => getRecentSongs(limit),
  })
}
