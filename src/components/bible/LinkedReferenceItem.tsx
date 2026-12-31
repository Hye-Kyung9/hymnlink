import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router'

import { LinkSourceBadge } from '@/components/song/LinkSourceBadge'
import { ROUTES } from '@/constants/routes'
import type { LinkedBibleReference } from '@/types/song.types'
import { formatReference } from '@/utils/formatReference'
import { toSearchPath } from '@/utils/paths'

interface LinkedReferenceItemProps {
  reference: LinkedBibleReference
}

/** 찬양과 이어진 구절. 본문을 먼저 보여 주고, 연결한 이유는 펼쳐서 읽는다. */
export function LinkedReferenceItem({ reference }: LinkedReferenceItemProps) {
  const label = formatReference(reference)

  return (
    <div>
      <Link
        to={toSearchPath(ROUTES.BIBLE_SEARCH, label)}
        className="rounded-sm font-semibold text-sage underline-offset-4 hover:underline"
      >
        {label}
      </Link>
      <blockquote className="mt-2 border-l-2 border-sage/40 pl-4 font-serif leading-loose text-primary">
        {reference.text}
      </blockquote>
      <details className="group mt-3">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-sm py-1 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
          <LinkSourceBadge source={reference.source} />
          추천 이유
          <span className="sr-only">: {label}</span>
          <ChevronDown
            className="size-4 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <p className="mt-2 leading-relaxed">{reference.reason}</p>
      </details>
    </div>
  )
}
