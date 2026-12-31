import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'

import { ThemeBadges } from '@/components/category/ThemeBadges'
import { LinkSourceBadge } from '@/components/song/LinkSourceBadge'
import { SongCover } from '@/components/song/SongCover'
import { ROUTES } from '@/constants/routes'
import { THEME_LABELS } from '@/constants/themes'
import type { SongRecommendation } from '@/types/recommendation.types'
import { formatReference } from '@/utils/formatReference'
import { toSearchPath, toSongPath } from '@/utils/paths'

interface SongRecommendationCardProps {
  recommendation: SongRecommendation
}

export function SongRecommendationCard({ recommendation }: SongRecommendationCardProps) {
  const { song, reason, source, closestReference, matchedThemes, matchedKeywords } = recommendation
  const basis = [
    ...(source === 'rule' ? [] : ['말씀 직접 연결']),
    ...matchedThemes.map((theme) => THEME_LABELS[theme]),
    ...matchedKeywords,
  ]

  return (
    <article className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex gap-4">
        <SongCover song={song} className="w-16 shrink-0 self-start sm:w-20" />
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-semibold">
            <Link
              to={toSongPath(song.id)}
              className="rounded-sm underline-offset-4 hover:underline"
            >
              {song.title}
            </Link>
          </h3>
          <p className="mt-1 mb-2.5 text-sm text-muted-foreground">{song.artist}</p>
          <ThemeBadges themes={song.themes} />
        </div>
      </div>
      <p className="mt-4 leading-relaxed">{reason}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <LinkSourceBadge source={source} />
        {closestReference && (
          <Link
            to={toSearchPath(ROUTES.BIBLE_SEARCH, formatReference(closestReference))}
            className="flex items-center gap-1.5 rounded-sm font-medium text-sage underline-offset-4 hover:underline"
          >
            <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
            {formatReference(closestReference)}
          </Link>
        )}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        추천 근거: {[...new Set(basis)].join(', ')}
      </p>
    </article>
  )
}
