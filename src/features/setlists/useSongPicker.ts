import { useSongs } from '@/hooks/useSongs'
import { useSongSearch } from '@/hooks/useSongSearch'
import { useFavoritesStore } from '@/stores/favoritesStore'

/** 검색어가 없으면 전체 찬양을 즐겨찾기부터, 있으면 검색 결과를 반환한다. */
export function useSongPicker(query: string) {
  const favoriteIds = useFavoritesStore((state) => state.songIds)
  const allSongs = useSongs()
  const search = useSongSearch(query)

  const { isPending, isError, refetch } = query ? search : allSongs
  const songs = query
    ? search.data?.map(({ song }) => song)
    : allSongs.data?.toSorted(
        (a, b) => Number(favoriteIds.includes(b.id)) - Number(favoriteIds.includes(a.id)),
      )

  return { songs, isPending, isError, refetch: () => void refetch() }
}
