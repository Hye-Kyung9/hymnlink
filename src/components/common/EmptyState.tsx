import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  /** 다음에 할 수 있는 행동 (버튼이나 링크) */
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-14 text-center">
      <Icon className="size-8 text-sage" strokeWidth={1.5} aria-hidden="true" />
      <p className="mt-4 text-lg font-semibold">{title}</p>
      {description && (
        <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
