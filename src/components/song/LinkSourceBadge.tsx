import { BadgeCheck, Sparkles } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { LinkSource } from '@/types/song.types'

interface LinkSourceBadgeProps {
  source: LinkSource
}

/** 말씀과 찬양의 연결을 사람이 검토했는지 알려 준다. */
export function LinkSourceBadge({ source }: LinkSourceBadgeProps) {
  if (source === 'editor') {
    return (
      <Badge variant="sage">
        <BadgeCheck aria-hidden="true" />
        편집자 검토
      </Badge>
    )
  }

  return (
    <Badge variant="gold">
      <Sparkles aria-hidden="true" />
      AI 추천 · 검토 전
    </Badge>
  )
}
