import { useQuery } from '@tanstack/react-query'

import { getDailyPassage } from '@/services/bible/dailyPassageService'
import { toDateKey } from '@/utils/date'

export function useDailyPassage() {
  const dateKey = toDateKey(new Date())
  return useQuery({
    queryKey: ['daily-passage', dateKey],
    queryFn: () => getDailyPassage(dateKey),
  })
}
