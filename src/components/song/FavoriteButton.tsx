import { cn } from 'cn'
import { Heart } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useFavoritesStore } from '@/stores/favoritesStore'
import type { SongRecord } from '@/types/song.types'

interface FavoriteButtonProps {
  song: Pick<SongRecord, 'id' | 'title'>
  /** 지정하면 아이콘 옆에 글자도 보여 준다. */
  hasLabel?: boolean
  className?: string
}

export function FavoriteButton({ song, hasLabel = false, className }: FavoriteButtonProps) {
  const isFavorite = useFavoritesStore(({ songIds }) => songIds.includes(song.id))
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite)

  return (
    <Button
      variant="outline"
      size={hasLabel ? 'default' : 'icon-sm'}
      aria-pressed={isFavorite}
      aria-label={hasLabel ? undefined : `${song.title} 즐겨찾기`}
      onClick={() => toggleFavorite(song.id)}
      className={className}
    >
      <Heart className={cn(isFavorite && 'fill-gold text-gold')} aria-hidden="true" />
      {hasLabel && '즐겨찾기'}
    </Button>
  )
}
