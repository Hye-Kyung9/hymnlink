import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { ErrorState } from '@/components/common/ErrorState'
import { SongRecommendationCard } from '@/components/song/SongRecommendationCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { SongPickerDialog } from '@/features/setlists/SongPickerDialog'
import { getPreparationRecommendations } from '@/services/preparation/preparationRecommendationService'
import { createSetlistSong, toSongItem } from '@/stores/setlistsStore'
import type { PreparationChanges, PreparationDraft } from '@/types/preparation.types'

interface PreparationSongsStepProps {
  draft: PreparationDraft
  onChange: (changes: PreparationChanges) => void
}

export function PreparationSongsStep({ draft, onChange }: PreparationSongsStepProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const hasBasis =
    draft.passages.length > 0 ||
    [draft.worshipTopic, draft.coreTheme, draft.coreMessage, draft.desiredMessage].some(
      (text) => text.trim() !== '',
    )
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [
      'preparation-recommendations',
      draft.passages,
      draft.worshipTopic,
      draft.coreTheme,
      draft.coreMessage,
      draft.desiredMessage,
    ],
    queryFn: () => getPreparationRecommendations(draft),
    enabled: hasBasis,
  })

  const addSong = (songId: string) => {
    onChange({ songs: [...draft.songs, createSetlistSong(toSongItem(songId))] })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          말씀과 예배 주제를 바탕으로 추천합니다. 묵상 글은 추천에 쓰지 않습니다.
        </p>
        <Button type="button" variant="outline" onClick={() => setIsPickerOpen(true)}>
          <Plus aria-hidden="true" />
          찬양 검색
        </Button>
      </div>
      <p>
        <Link
          to={ROUTES.CATEGORIES}
          className="rounded-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          주제별 찬양 둘러보기
        </Link>
      </p>
      {!hasBasis ? (
        <p className="text-muted-foreground">
          본문이나 예배 주제가 없어도 찬양 검색으로 곡을 담을 수 있습니다.
        </p>
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : isPending ? (
        <div aria-busy="true" className="space-y-4">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      ) : data.length === 0 ? (
        <p className="text-muted-foreground">
          근거가 분명한 추천을 찾지 못했습니다. 찬양 검색으로 직접 찾아보세요.
        </p>
      ) : (
        <ul className="space-y-4">
          {data.map((recommendation) => {
            const isAdded = draft.songs.some((song) => song.songId === recommendation.song.id)
            return (
              <li key={recommendation.song.id} className="space-y-3">
                <SongRecommendationCard recommendation={recommendation} />
                <Button
                  type="button"
                  variant={isAdded ? 'outline' : 'default'}
                  disabled={isAdded}
                  onClick={() => addSong(recommendation.song.id)}
                >
                  {isAdded ? '콘티에 담음' : '콘티에 담기'}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
      <SongPickerDialog
        isOpen={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        addedItems={draft.songs}
        onAdd={(item) => onChange({ songs: [...draft.songs, createSetlistSong(item)] })}
      />
    </div>
  )
}
