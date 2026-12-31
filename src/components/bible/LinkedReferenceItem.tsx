import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router'

import { LinkSourceBadge } from '@/components/song/LinkSourceBadge'
import { ROUTES } from '@/constants/routes'
import type { LinkedBibleReference } from '@/types/song.types'
import { formatReference } from '@/utils/formatReference'
import { toSearchPath } from '@/utils/paths'

interface LinkedReferenceItemProps {
  reference: LinkedBibleReference
  /** 처음부터 본문을 펼쳐 둔다. */
  isTextOpen?: boolean
}

/** 찬양과 이어진 구절과 그 이유. 본문은 펼쳐서 읽는다. */
export function LinkedReferenceItem({ reference, isTextOpen = false }: LinkedReferenceItemProps) {
  const label = formatReference(reference)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Link
          to={toSearchPath(ROUTES.BIBLE_SEARCH, label)}
          className="rounded-sm font-semibold text-sage underline-offset-4 hover:underline"
        >
          {label}
        </Link>
        <LinkSourceBadge source={reference.source} />
      </div>
      <p className="mt-2 leading-relaxed">{reference.reason}</p>
      <details open={isTextOpen} className="group mt-2">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1 rounded-sm py-1 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
          본문 읽기
          <span className="sr-only">: {label}</span>
          <ChevronDown
            className="size-4 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <blockquote className="mt-2 border-l-2 border-sage/40 pl-4 font-serif leading-loose text-primary">
          {reference.text}
        </blockquote>
      </details>
    </div>
  )
}
