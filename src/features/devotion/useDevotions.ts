import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { deleteDevotion, getDevotion, getDevotions } from '@/services/devotion/devotionService'

/** 브라우저에 저장한 글이라 인터넷이 끊겨도 읽고, 다른 탭에서 고친 내용은 이 탭으로 돌아올 때 가져온다. */
const LOCAL_DATA_OPTIONS = {
  networkMode: 'always',
  staleTime: 0,
  refetchOnWindowFocus: true,
} as const

export const devotionsQuery = queryOptions({
  queryKey: ['devotions'],
  queryFn: getDevotions,
  ...LOCAL_DATA_OPTIONS,
})

export function devotionQuery(id: string) {
  return queryOptions({
    queryKey: ['devotions', id],
    queryFn: () => getDevotion(id),
    ...LOCAL_DATA_OPTIONS,
  })
}

export function useDevotions() {
  return useQuery(devotionsQuery)
}

export function useDeleteDevotion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDevotion,
    networkMode: 'always',
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: devotionsQuery.queryKey, exact: true }),
  })
}
