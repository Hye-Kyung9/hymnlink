import { useQuery } from '@tanstack/react-query'

import { getSongs } from '@/services/song/songService'

export function useSongs() {
  return useQuery({ queryKey: ['songs'], queryFn: getSongs })
}
