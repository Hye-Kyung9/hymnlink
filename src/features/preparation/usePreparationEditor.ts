import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { useBeforeUnload } from 'react-router'

import { preparationQuery, preparationsQuery } from '@/features/preparation/usePreparations'
import {
  createPreparationAutosaver,
  type SaveStatus,
} from '@/services/preparation/preparationAutosaver'
import type { PreparationChanges, PreparationDraft } from '@/types/preparation.types'

export function usePreparationEditor(source: PreparationDraft, isStored: boolean) {
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState(source)
  const [syncedSource, setSyncedSource] = useState(source)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [autosaver] = useState(() =>
    createPreparationAutosaver({
      isStored,
      onStatusChange: setSaveStatus,
      onSaved: (preparation) => {
        queryClient.setQueryData(preparationQuery(preparation.id).queryKey, preparation)
        void queryClient.invalidateQueries({ queryKey: preparationsQuery.queryKey, exact: true })
      },
    }),
  )

  if (source !== syncedSource) {
    setSyncedSource(source)
    if (saveStatus === 'idle' || saveStatus === 'saved') setDraft(source)
  }

  useEffect(() => {
    const saveNow = () => void autosaver.flush()
    const saveWhenHidden = () => {
      if (document.visibilityState === 'hidden') saveNow()
    }
    document.addEventListener('visibilitychange', saveWhenHidden)
    window.addEventListener('pagehide', saveNow)
    return () => {
      document.removeEventListener('visibilitychange', saveWhenHidden)
      window.removeEventListener('pagehide', saveNow)
      saveNow()
    }
  }, [autosaver])

  useBeforeUnload(
    useCallback(
      (event) => {
        if (autosaver.hasUnsavedFailure()) event.preventDefault()
      },
      [autosaver],
    ),
  )

  const change = (changes: PreparationChanges) => {
    const next = { ...draft, ...changes }
    setDraft(next)
    autosaver.schedule(next, changes)
  }

  return { draft, saveStatus, change, autosaver }
}
