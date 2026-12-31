import { useId, type ComponentProps } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface TextFieldProps extends Omit<ComponentProps<typeof Input>, 'id'> {
  label: string
  error?: string
}

/** 라벨과 오류 안내가 연결된 한 줄 입력창 */
export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
