import { useQuery } from '@tanstack/react-query'

import { getCategoryDetail, getCategoryDetails } from '@/services/category/categoryService'

export function useCategoryDetails() {
  return useQuery({ queryKey: ['categories', 'details'], queryFn: getCategoryDetails })
}

export function useCategoryDetail(id: string) {
  return useQuery({
    queryKey: ['categories', 'detail', id],
    queryFn: () => getCategoryDetail(id),
  })
}
