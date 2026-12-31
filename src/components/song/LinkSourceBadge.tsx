import { BadgeCheck, Sparkles, Tags } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { RecommendationSource } from '@/types/recommendation.types'

interface LinkSourceBadgeProps {
  source: RecommendationSource
}

/** 말씀과 찬양의 연결이 어떻게 만들어졌는지 알려 준다. */
export function LinkSourceBadge({ source }: LinkSourceBadgeProps) {
  switch (source) {
    case 'editor':
      return (
        <Badge variant="sage">
          <BadgeCheck aria-hidden="true" />
          편집자 검토
        </Badge>
      )
    case 'ai':
      return (
        <Badge variant="gold">
          <Sparkles aria-hidden="true" />
          AI 추천 · 검토 전
        </Badge>
      )
    case 'rule':
      return (
        <Badge variant="outline">
          <Tags aria-hidden="true" />
          주제·키워드 일치
        </Badge>
      )
  }
}
