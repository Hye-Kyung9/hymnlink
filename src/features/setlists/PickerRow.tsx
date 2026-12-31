import { Check, Plus } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'

interface PickerRowProps {
  title: string
  isAdded: boolean
  onAdd: () => void
  children: ReactNode
}

/** 찬양 추가 창의 한 줄. 같은 곡을 여러 번 담을 수 있다. */
export function PickerRow({ title, isAdded, onAdd, children }: PickerRowProps) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      {children}
      {isAdded && (
        <span className="flex shrink-0 items-center gap-1 text-sm text-sage">
          <Check className="size-4" aria-hidden="true" />
          담음
        </span>
      )}
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={isAdded ? `${title} 한 번 더 담기` : `${title} 담기`}
        onClick={onAdd}
      >
        <Plus aria-hidden="true" />
      </Button>
    </li>
  )
}
