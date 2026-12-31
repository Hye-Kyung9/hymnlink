import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const MAX_QUERY_LENGTH = 100
const MAX_LONG_TEXT_LENGTH = 1000
/** 이보다 긴 검색어는 한 줄 입력창에서 읽기 어려워 여러 줄 입력창으로 보여 준다. */
const LONG_QUERY_LENGTH = 40

interface SearchFormProps {
  label: string
  placeholder: string
  submitLabel: string
  /** 현재 주소의 검색어 */
  query: string
  onSearch: (query: string) => void
  /** 지정하면 여러 줄 입력으로 전환할 수 있다. */
  longText?: { label: string; placeholder: string; toggleLabel: string; backLabel: string }
}

export function SearchForm({
  label,
  placeholder,
  submitLabel,
  query,
  onSearch,
  longText,
}: SearchFormProps) {
  const inputId = useId()
  const [value, setValue] = useState(query)
  const [isLongText, setIsLongText] = useState(query.length > LONG_QUERY_LENGTH)
  const [syncedQuery, setSyncedQuery] = useState(query)

  // 뒤로 가기나 예시 링크로 검색어가 바뀌면 입력창도 맞춘다.
  if (query !== syncedQuery) {
    setSyncedQuery(query)
    setValue(query)
    setIsLongText(query.length > LONG_QUERY_LENGTH)
  }

  const isTextarea = longText !== undefined && isLongText

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSearch(value)
  }

  return (
    <form role="search" aria-label={label} onSubmit={handleSubmit}>
      <Label htmlFor={inputId} className="sr-only">
        {isTextarea ? longText.label : label}
      </Label>
      {isTextarea ? (
        <div className="space-y-3">
          <Textarea
            id={inputId}
            value={value}
            maxLength={MAX_LONG_TEXT_LENGTH}
            placeholder={longText.placeholder}
            onChange={(event) => setValue(event.target.value)}
            className="max-h-80 leading-relaxed md:text-base"
          />
          <Button type="submit" size="lg">
            {submitLabel}
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input
            id={inputId}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={value}
            maxLength={MAX_QUERY_LENGTH}
            placeholder={placeholder}
            onChange={(event) => setValue(event.target.value)}
            className="h-12 md:text-base"
          />
          <Button type="submit" size="lg">
            {submitLabel}
          </Button>
        </div>
      )}
      {longText && (
        <Button
          variant="link"
          type="button"
          className="mt-1 px-0"
          onClick={() => setIsLongText(!isLongText)}
        >
          {isTextarea ? longText.backLabel : longText.toggleLabel}
        </Button>
      )}
    </form>
  )
}
