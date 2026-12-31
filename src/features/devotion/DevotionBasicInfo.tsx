import { useId } from 'react'

import { FilterChip } from '@/components/common/FilterChip'
import { TextField } from '@/components/common/TextField'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { WORSHIP_TYPE_LABELS, WORSHIP_TYPES } from '@/constants/worshipTypes'
import type { DevotionChanges, DevotionDraft } from '@/types/devotion.types'
import { formatDate } from '@/utils/date'

const MAX_TITLE_LENGTH = 60

interface DevotionBasicInfoProps {
  draft: DevotionDraft
  /** 작성을 시작한 시각 */
  createdAt: string
  onChange: (changes: DevotionChanges) => void
}

export function DevotionBasicInfo({ draft, createdAt, onChange }: DevotionBasicInfoProps) {
  const titleId = useId()
  const typeLabelId = useId()

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        <time dateTime={createdAt}>{formatDate(createdAt)}</time>의 묵상
      </p>
      <Label htmlFor={titleId} className="sr-only">
        묵상 제목
      </Label>
      <Input
        id={titleId}
        value={draft.title}
        maxLength={MAX_TITLE_LENGTH}
        placeholder="묵상 제목"
        autoComplete="off"
        onChange={(event) => onChange({ title: event.target.value })}
        className="mt-2 h-auto rounded-none border-0 border-b border-border bg-transparent px-0 py-3 font-serif text-2xl font-semibold hover:border-input focus-visible:border-sage focus-visible:ring-0 sm:text-3xl md:text-3xl"
      />
      <div className="mt-8 grid gap-6 sm:grid-cols-[12rem_1fr]">
        <TextField
          label="예배 날짜"
          type="date"
          value={draft.worshipDate ?? ''}
          onChange={(event) => onChange({ worshipDate: event.target.value || null })}
        />
        <TextField
          label="예배 주제"
          placeholder="예: 광야에서 만나는 은혜"
          autoComplete="off"
          value={draft.worshipTopic}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(event) => onChange({ worshipTopic: event.target.value })}
        />
        <div role="group" aria-labelledby={typeLabelId} className="sm:col-span-2">
          <p id={typeLabelId} className="mb-2 text-sm font-medium">
            예배 종류
          </p>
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
    </div>
  )
}
