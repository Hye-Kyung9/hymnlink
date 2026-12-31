import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { useBeforeUnload } from 'react-router'

import { devotionQuery, devotionsQuery } from '@/features/devotion/useDevotions'
import { createDevotionAutosaver, type SaveStatus } from '@/services/devotion/devotionAutosaver'
import type { DevotionChanges, DevotionDraft } from '@/types/devotion.types'

/** 편집 중인 묵상과 자동 저장. source는 저장소에 있는 최신 내용이다. */
export function useDevotionEditor(source: DevotionDraft, isStored: boolean) {
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState(source)
  const [syncedSource, setSyncedSource] = useState(source)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [autosaver] = useState(() =>
    createDevotionAutosaver({
      isStored,
      onStatusChange: setSaveStatus,
      onSaved: (devotion) => {
        queryClient.setQueryData(devotionQuery(devotion.id).queryKey, devotion)
        void queryClient.invalidateQueries({ queryKey: devotionsQuery.queryKey, exact: true })
      },
    }),
  )

  // 다른 탭에서 고친 내용을 보여 준다. 아직 저장하지 않은 글이 있으면 덮어쓰지 않는다.
  if (source !== syncedSource) {
    setSyncedSource(source)
    if (saveStatus === 'idle' || saveStatus === 'saved') setDraft(source)
  }

  // 화면을 떠나거나 탭을 가리거나 닫을 때, 기다리던 내용을 바로 저장한다.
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

  const change = (changes: DevotionChanges) => {
    const next = { ...draft, ...changes }
    setDraft(next)
    autosaver.schedule(next, changes)
  }

  return { draft, saveStatus, change, autosaver }
}
