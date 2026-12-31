import { cn } from 'cn'
import { useId } from 'react'

import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const MAX_TEXT_LENGTH = 20_000

interface WritingFieldProps {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  /** 바로 위 제목과 같은 라벨이면 화면에서는 숨긴다. */
  isLabelHidden?: boolean
  /** 길게 쓰는 칸은 처음부터 넓게 보여 준다. */
  isSpacious?: boolean
}

/** 테두리 없이 종이에 쓰듯 적는 칸. 쓰는 만큼 아래로 늘어난다. */
export function WritingField({
  label,
  placeholder,
  value,
  onChange,
  isLabelHidden = false,
  isSpacious = false,
}: WritingFieldProps) {
  const fieldId = useId()

  return (
    <div>
      <Label htmlFor={fieldId} className={cn('mb-2 text-sage', isLabelHidden && 'sr-only')}>
        {label}
      </Label>
      <Textarea
        id={fieldId}
        value={value}
        maxLength={MAX_TEXT_LENGTH}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'rounded-none border-0 border-l-2 border-border bg-transparent py-1 pr-0 pl-4 font-serif text-base leading-loose placeholder:font-sans placeholder:text-sm hover:border-input focus-visible:border-sage focus-visible:ring-0 md:text-base',
          isSpacious ? 'min-h-72' : 'min-h-18',
        )}
      />
    </div>
  )
}
