import { useQuery } from '@tanstack/react-query'

import { getChapterVerses } from '@/services/bible/bibleReaderService'

export function useChapterVerses(bookId: string, chapter: number) {
  return useQuery({
    queryKey: ['bible-chapter', bookId, chapter],
    queryFn: () => getChapterVerses(bookId, chapter),
    // 성경 본문은 바뀌지 않는다.
    staleTime: Infinity,
  })
}
