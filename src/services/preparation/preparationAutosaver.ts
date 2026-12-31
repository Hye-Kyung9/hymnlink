import { isBlankPreparation, savePreparation } from '@/services/preparation/preparationService'
import type {
  PreparationChanges,
  PreparationDraft,
  WorshipPreparation,
} from '@/types/preparation.types'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

const SAVE_DELAY_MS = 800

interface PendingSave {
  draft: PreparationDraft
  changes: PreparationChanges
}

interface AutosaverOptions {
  isStored: boolean
  onStatusChange: (status: SaveStatus) => void
  onSaved: (preparation: WorshipPreparation) => void
}

/** 입력을 멈추면 저장한다. 실패한 내용은 버리지 않고 다음 저장 때 함께 보낸다. */
export function createPreparationAutosaver(options: AutosaverOptions) {
  const { onStatusChange, onSaved } = options
  let { isStored } = options
  let pending: PendingSave | null = null
  let hasFailed = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const getPending = () => pending

  function schedule(draft: PreparationDraft, changes: PreparationChanges) {
    pending = { draft, changes: { ...pending?.changes, ...changes } }
    onStatusChange('saving')
    clearTimeout(timer)
    timer = setTimeout(() => void flush(), SAVE_DELAY_MS)
  }

  async function flush() {
    clearTimeout(timer)
    const current = pending
    if (!current) return
    pending = null

    if (!isStored && isBlankPreparation(current.draft)) {
      onStatusChange('idle')
      return
    }

    try {
      const saved = await savePreparation(current.draft, current.changes)
      isStored = true
      hasFailed = false
      onSaved(saved)
      if (!getPending()) onStatusChange('saved')
    } catch {
      const newer = getPending()
      pending = {
        draft: newer?.draft ?? current.draft,
        changes: { ...current.changes, ...newer?.changes },
      }
      hasFailed = true
      onStatusChange('error')
    }
  }

  function discard() {
    clearTimeout(timer)
    pending = null
    hasFailed = false
  }

  return {
    schedule,
    flush,
    discard,
    hasUnsavedFailure: () => hasFailed && pending !== null,
  }
}
