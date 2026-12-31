import { cn } from 'cn'

import { PREPARATION_STEPS, type PreparationStepId } from '@/constants/preparationSteps'

interface PreparationStepNavProps {
  current: PreparationStepId
  onSelect: (step: PreparationStepId) => void
}

/** 단계를 강제하지 않고, 원하는 단계로 바로 옮긴다. */
export function PreparationStepNav({ current, onSelect }: PreparationStepNavProps) {
  return (
    <nav aria-label="예배 준비 단계" className="min-w-0">
      <ol className="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {PREPARATION_STEPS.map(({ id, number, title }) => {
          const isCurrent = id === current
          return (
            <li key={id} className="shrink-0">
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onSelect(id)}
                className={cn(
                  'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-left text-sm transition-colors',
                  isCurrent
                    ? 'bg-accent font-semibold text-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-primary',
                )}
              >
                <span className="font-serif text-base text-primary">{number}</span>
                {title}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
