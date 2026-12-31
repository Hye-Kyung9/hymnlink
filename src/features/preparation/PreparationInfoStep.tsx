import { FilterChip } from '@/components/common/FilterChip'
import { TextField } from '@/components/common/TextField'
import { WORSHIP_TYPE_LABELS, WORSHIP_TYPES } from '@/constants/worshipTypes'
import type { PreparationChanges, PreparationDraft } from '@/types/preparation.types'

const MAX_FIELD_LENGTH = 60

interface PreparationInfoStepProps {
  draft: PreparationDraft
  onChange: (changes: PreparationChanges) => void
}

export function PreparationInfoStep({ draft, onChange }: PreparationInfoStepProps) {
  return (
    <div className="space-y-6">
      <TextField
        label="예배 제목"
        placeholder="예: 주일 2부 예배"
        autoComplete="off"
        maxLength={MAX_FIELD_LENGTH}
        value={draft.title}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <TextField
        label="예배 주제"
        placeholder="예: 광야에서 만나는 은혜"
        autoComplete="off"
        maxLength={MAX_FIELD_LENGTH}
        value={draft.worshipTopic}
        onChange={(event) => onChange({ worshipTopic: event.target.value })}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          label="예배 날짜"
          type="date"
          value={draft.worshipDate ?? ''}
          onChange={(event) => onChange({ worshipDate: event.target.value || null })}
        />
        <TextField
          label="예배 담당자"
          placeholder="선택"
          autoComplete="off"
          maxLength={MAX_FIELD_LENGTH}
          value={draft.leader}
          onChange={(event) => onChange({ leader: event.target.value })}
        />
      </div>
      <div role="group" aria-label="예배 종류">
        <p className="mb-2 text-sm font-medium">예배 종류</p>
        <div className="flex flex-wrap gap-2">
          {WORSHIP_TYPES.map((type) => {
            const isSelected = draft.worshipType === type
            return (
              <FilterChip
                key={type}
                isSelected={isSelected}
                onClick={() => onChange({ worshipType: isSelected ? null : type })}
              >
                {WORSHIP_TYPE_LABELS[type]}
              </FilterChip>
            )
          })}
        </div>
      </div>
    </div>
  )
}
