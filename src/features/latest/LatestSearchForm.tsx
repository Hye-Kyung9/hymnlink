import { useId, useState, type ChangeEvent, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback'

const FILTER_DELAY_MS = 300
const MAX_QUERY_LENGTH = 100

interface LatestSearchFormProps {
  query: string
  onFilter: (query: string) => void
  onSearchYoutube: (query: string) => void
}

/** 입력하는 동안에는 불러온 영상에서만 찾고, 횟수가 정해진 YouTube 검색은 버튼을 눌렀을 때만 한다. */
export function LatestSearchForm({ query, onFilter, onSearchYoutube }: LatestSearchFormProps) {
  const inputId = useId()
  const hintId = `${inputId}-hint`
  const [value, setValue] = useState(query)
  const [syncedQuery, setSyncedQuery] = useState(query)
  const filterLater = useDebouncedCallback(onFilter, FILTER_DELAY_MS)

  // 뒤로 가기나 메뉴로 검색어가 바뀌면 입력창도 맞춘다. 입력 중인 띄어쓰기는 지우지 않는다.
  if (query !== syncedQuery) {
    setSyncedQuery(query)
    if (query !== value.trim()) setValue(query)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value)
    filterLater(event.target.value.trim())
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (value.trim() !== query) onFilter(value.trim())
  }

  return (
    <form role="search" aria-label="최신 찬양" onSubmit={handleSubmit} className="max-w-2xl">
      <Label htmlFor={inputId} className="sr-only">
        찬양 제목, 워십팀
      </Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={inputId}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={value}
          maxLength={MAX_QUERY_LENGTH}
          placeholder="찬양 제목, 워십팀"
          aria-describedby={hintId}
          onChange={handleChange}
          className="h-12 md:text-base"
        />
        <Button
          type="button"
          size="lg"
          disabled={value.trim() === ''}
          onClick={() => onSearchYoutube(value.trim())}
        >
          YouTube에서 검색
        </Button>
      </div>
      <p id={hintId} className="mt-2 text-sm text-muted-foreground">
        입력하면 불러온 영상에서 바로 찾습니다. 없으면 YouTube에서 검색해 보세요.
      </p>
    </form>
  )
}
