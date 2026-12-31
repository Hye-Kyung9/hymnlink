import { cn } from 'cn'

import { DEVOTION_SECTIONS } from '@/constants/devotionSections'
import type { DevotionDraft } from '@/types/devotion.types'

interface DevotionSectionNavProps {
  draft: DevotionDraft
}

/** 긴 노트에서 원하는 곳으로 바로 간다. 글을 쓴 곳에는 점이 채워진다. */
export function DevotionSectionNav({ draft }: DevotionSectionNavProps) {
  return (
    <nav aria-label="묵상 노트 순서" className="sticky top-24 hidden self-start lg:block">
      <ol className="space-y-1">
        {DEVOTION_SECTIONS.map(({ id, title, fields }) => {
          const isWritten = fields.some(({ name }) => draft[name].trim() !== '')
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                className="flex min-h-9 items-center gap-3 rounded-md py-1 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 shrink-0 rounded-full border transition-colors',
                    isWritten ? 'border-sage bg-sage' : 'border-input',
                  )}
                />
                {title}
                {isWritten && <span className="sr-only">(작성함)</span>}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
