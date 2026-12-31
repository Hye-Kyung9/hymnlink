import { Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { WORSHIP_TYPE_LABELS } from '@/constants/worshipTypes'
import { getDevotionExcerpt } from '@/services/devotion/devotionService'
import type { Devotion } from '@/types/devotion.types'
import { formatDate, formatDateKey, getDayParts } from '@/utils/date'
import { toDevotionPath } from '@/utils/paths'

interface DevotionListItemProps {
  devotion: Devotion
  onDelete: () => void
}

export function DevotionListItem({ devotion, onDelete }: DevotionListItemProps) {
  const { day, weekday } = getDayParts(devotion.createdAt)
  const title = devotion.title.trim() || '제목 없는 묵상'
  const excerpt = getDevotionExcerpt(devotion)
  const worshipInfo = [
    devotion.worshipDate && formatDateKey(devotion.worshipDate),
    devotion.worshipType && WORSHIP_TYPE_LABELS[devotion.worshipType],
  ].filter(Boolean)

  return (
    <article className="flex gap-4 py-6 sm:gap-8">
      <time
        dateTime={devotion.createdAt}
        aria-label={`${formatDate(devotion.createdAt)} 작성`}
        className="w-10 shrink-0 text-center"
      >
        <span className="block font-serif text-2xl leading-tight font-semibold text-primary">
          {day}
        </span>
        <span className="text-sm text-muted-foreground">{weekday}</span>
      </time>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="min-w-0 font-serif text-lg leading-snug font-semibold">
            <Link
              to={toDevotionPath(devotion.id)}
              className="rounded-sm underline-offset-4 hover:underline"
            >
              {title}
            </Link>
          </h3>
          {devotion.status === 'draft' && <Badge variant="outline">작성 중</Badge>}
        </div>
        {devotion.worshipTopic.trim() && <p className="mt-1 text-sage">{devotion.worshipTopic}</p>}
        {worshipInfo.length > 0 && (
          <p className="mt-1 text-sm text-muted-foreground">{worshipInfo.join(' · ')}</p>
        )}
        {excerpt && (
          <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">{excerpt}</p>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        className="-mr-2 shrink-0 text-muted-foreground hover:text-destructive"
        aria-label={`${title} 삭제`}
        onClick={onDelete}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </article>
  )
}
