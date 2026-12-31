import { CircleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
}

export function ErrorState({
  title = '내용을 불러오지 못했습니다',
  description = '잠시 후 다시 시도해 주세요.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-xl border bg-card px-6 py-14 text-center"
    >
      <CircleAlert className="size-8 text-destructive" strokeWidth={1.5} aria-hidden="true" />
      <p className="mt-4 text-lg font-semibold">{title}</p>
      <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{description}</p>
      {onRetry && (
        <Button variant="outline" className="mt-6" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  )
}
