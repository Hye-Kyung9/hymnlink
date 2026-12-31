import { Plus } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { SetlistSongList } from '@/features/setlists/SetlistSongList'
import { SongPickerDialog } from '@/features/setlists/SongPickerDialog'
import { createSetlistSong } from '@/stores/setlistsStore'
import type { PreparationChanges, PreparationDraft } from '@/types/preparation.types'

interface PreparationSetlistStepProps {
  draft: PreparationDraft
  onChange: (changes: PreparationChanges) => void
}

export function PreparationSetlistStep({ draft, onChange }: PreparationSetlistStepProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)

  const moveSong = (fromIndex: number, toIndex: number) => {
    const songs = [...draft.songs]
    const [moved] = songs.splice(fromIndex, 1)
    if (!moved) return
    songs.splice(toIndex, 0, moved)
    onChange({ songs })
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-muted-foreground">
          찬양 {draft.songs.length}곡 · 순서를 끌어 바꿀 수 있습니다.
        </p>
        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          onClick={() => setIsPickerOpen(true)}
        >
          <Plus aria-hidden="true" />
          찬양 추가
        </Button>
      </div>
      <SetlistSongList
        items={draft.songs}
        onMove={moveSong}
        onRemove={(index) =>
          onChange({ songs: draft.songs.filter((_, itemIndex) => itemIndex !== index) })
        }
        onMemoChange={(index, memo) =>
          onChange({
            songs: draft.songs.map((song, itemIndex) =>
              itemIndex === index ? { ...song, memo } : song,
            ),
          })
        }
      />
      <SongPickerDialog
        isOpen={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        addedItems={draft.songs}
        onAdd={(item) => onChange({ songs: [...draft.songs, createSetlistSong(item)] })}
      />
    </div>
  )
}
