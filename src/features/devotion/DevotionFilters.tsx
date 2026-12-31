import { useId, useState } from 'react'

import { FilterChip } from '@/components/common/FilterChip'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback'
import type { DevotionFilter } from '@/services/devotion/devotionService'

const FILTER_DELAY_MS = 300
const MAX_QUERY_LENGTH = 100

const STATUS_OPTIONS = [
  { label: '전체', status: null },
  { label: '작성 중', status: 'draft' },
  { label: '작성 완료', status: 'completed' },
] as const

interface DevotionFiltersProps {
  filter: DevotionFilter
  onChange: (changes: Partial<DevotionFilter>) => void
}

export function DevotionFilters({ filter, onChange }: DevotionFiltersProps) {
  const inputId = useId()
  const [value, setValue] = useState(filter.query)
  const [syncedQuery, setSyncedQuery] = useState(filter.query)
  const searchLater = useDebouncedCallback((query: string) => onChange({ query }), FILTER_DELAY_MS)

  // 메뉴나 버튼으로 검색어가 지워지면 입력창도 맞춘다. 입력 중인 띄어쓰기는 지우지 않는다.
  if (filter.query !== syncedQuery) {
    setSyncedQuery(filter.query)
    if (filter.query !== value.trim()) setValue(filter.query)
  }

  return (
    <div role="search" className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Label htmlFor={inputId} className="sr-only">
        묵상 검색
      </Label>
      <Input
        id={inputId}
        type="search"
        autoComplete="off"
        value={value}
        maxLength={MAX_QUERY_LENGTH}
        placeholder="제목, 주제, 쓴 글에서 찾기"
        onChange={(event) => {
          setValue(event.target.value)
          searchLater(event.target.value.trim())
        }}
        className="sm:max-w-sm"
      />
      <div role="group" aria-label="작성 상태" className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map(({ label, status }) => (
          <FilterChip
            key={label}
            isSelected={filter.status === status}
            onClick={() => onChange({ status })}
          >
            {label}
          </FilterChip>
        ))}
      </div>
    </div>
  )
}
