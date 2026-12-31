import { cn } from 'cn'
import type { ReactNode } from 'react'

interface FilterChipProps {
  isSelected: boolean
  onClick: () => void
  children: ReactNode
}

export function FilterChip({ isSelected, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={cn(
        'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors',
        isSelected
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-card hover:border-sage hover:bg-sage-soft active:bg-sage-soft/70',
      )}
    >
      {children}
    </button>
  )
}
