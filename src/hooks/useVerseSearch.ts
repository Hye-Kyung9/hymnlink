import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { searchVerses } from '@/services/bible/verseSearchService'

export function useVerseSearch(query: string, limit: number) {
  return useQuery({
    queryKey: ['verse-search', query, limit],
    queryFn: () => searchVerses(query, limit),
    placeholderData: keepPreviousData,
  })
}
