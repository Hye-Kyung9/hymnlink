import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  deletePreparation,
  getPreparation,
  getPreparations,
} from '@/services/preparation/preparationService'
import { useSetlistsStore } from '@/stores/setlistsStore'

const LOCAL_DATA_OPTIONS = {
  networkMode: 'always',
  staleTime: 0,
  refetchOnWindowFocus: true,
} as const

export const preparationsQuery = queryOptions({
  queryKey: ['preparations'],
  queryFn: getPreparations,
  ...LOCAL_DATA_OPTIONS,
})

export function preparationQuery(id: string) {
  return queryOptions({
    queryKey: ['preparations', id],
    queryFn: () => getPreparation(id),
    ...LOCAL_DATA_OPTIONS,
  })
}

export function usePreparations() {
  // 콘티에 찬양을 담으면 목록도 바로 바뀌게 한다.
  useSetlistsStore((state) => state.setlists)
  return useQuery(preparationsQuery)
}

export function useDeletePreparation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deletePreparation,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: preparationsQuery.queryKey }),
  })
}
