import { cn } from 'cn'
import { Link } from 'react-router'

import type { BibleReference } from '@/types/bible.types'
import { formatReference } from '@/utils/formatReference'
import { toPassagePath } from '@/utils/paths'

interface PassagePickerProps {
  query: string
  passages: BibleReference[]
  selectedId: string
}

/** 검색된 구절이 여러 개일 때 찬양을 볼 구절을 고른다. */
export function PassagePicker({ query, passages, selectedId }: PassagePickerProps) {
  return (
    <nav aria-label="찾은 말씀">
      <p className="text-sm text-muted-foreground">
        말씀 {passages.length}개를 찾았습니다. 찬양을 볼 구절을 고르세요.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {passages.map((passage) => {
          const isSelected = passage.id === selectedId
          return (
            <li key={passage.id}>
              <Link
                to={toPassagePath(query, passage.id)}
                replace
                preventScrollReset
                aria-current={isSelected ? 'true' : undefined}
                className={cn(
                  'flex min-h-9 items-center rounded-md border px-3 py-1.5 text-sm transition-colors',
                  isSelected
                    ? 'border-primary bg-primary font-medium text-primary-foreground'
                    : 'bg-card hover:border-sage hover:bg-sage-soft',
                )}
              >
                {formatReference(passage)}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
