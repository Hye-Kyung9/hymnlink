import { useQuery } from '@tanstack/react-query'

import { searchBible } from '@/services/bible/bibleSearchService'

export function useBibleSearch(query: string) {
  return useQuery({
    queryKey: ['bible-search', query],
    queryFn: () => searchBible(query),
    enabled: query !== '',
  })
}
