import { isBlankDevotion, saveDevotion } from '@/services/devotion/devotionService'
import type { Devotion, DevotionChanges, DevotionDraft } from '@/types/devotion.types'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

const SAVE_DELAY_MS = 800

interface PendingSave {
  draft: DevotionDraft
  changes: DevotionChanges
}

interface AutosaverOptions {
  /** 이미 저장된 노트를 열었으면 true */
  isStored: boolean
  onStatusChange: (status: SaveStatus) => void
  onSaved: (devotion: Devotion) => void
}

/** 입력을 멈추면 저장한다. 실패한 내용은 버리지 않고 다음 저장 때 함께 보낸다. */
export function createDevotionAutosaver(options: AutosaverOptions) {
  const { onStatusChange, onSaved } = options
  let { isStored } = options
  let pending: PendingSave | null = null
  let hasFailed = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const getPending = () => pending

  function schedule(draft: DevotionDraft, changes: DevotionChanges) {
    pending = { draft, changes: { ...pending?.changes, ...changes } }
    onStatusChange('saving')
    clearTimeout(timer)
    timer = setTimeout(() => void flush(), SAVE_DELAY_MS)
  }

  /** 기다리지 않고 바로 저장한다. */
  async function flush() {
    clearTimeout(timer)
    const current = pending
    if (!current) return
    pending = null

    // 아무것도 쓰지 않은 새 노트는 남기지 않는다. 이미 저장한 노트는 모두 지워도 그대로 저장한다.
    if (!isStored && isBlankDevotion(current.draft)) {
      onStatusChange('idle')
      return
    }

    try {
      const saved = await saveDevotion(current.draft, current.changes)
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

  /** 노트를 삭제할 때, 남은 저장이 노트를 되살리지 않게 한다. */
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
