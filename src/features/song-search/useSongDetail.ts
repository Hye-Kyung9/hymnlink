import { useQuery } from '@tanstack/react-query'

import { getSongDetail } from '@/services/song/songService'

export function useSongDetail(id: string) {
  return useQuery({ queryKey: ['songs', 'detail', id], queryFn: () => getSongDetail(id) })
}
