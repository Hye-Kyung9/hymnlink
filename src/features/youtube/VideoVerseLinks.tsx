import { Link } from 'react-router'

import { VerseText } from '@/components/bible/VerseText'
import { ROUTES } from '@/constants/routes'
import type { VideoVerseLink } from '@/services/youtube/videoVerseMatcher'
import { toSearchPath } from '@/utils/paths'

function getReason({ basis, phrases, verses }: VideoVerseLink) {
  const [phrase] = phrases
  if (basis === 'quote') return `말씀과 같은 표현: ‘${phrase}’`
  const cited = verses.length > 0 ? '영상에 적힌 구절' : '영상에 장만 적혀 있음'
  return phrase ? `${cited} · 같은 표현: ‘${phrase}’` : cited
}

interface VideoVerseLinksProps {
  links: VideoVerseLink[]
  /** 찾은 말씀의 본문까지 보여 줄지 */
  hasText?: boolean
}

/** 영상과 이어진 말씀과 그 근거. 설명이나 가사 원문은 옮기지 않고 성경 본문만 보여 준다. */
export function VideoVerseLinks({ links, hasText = false }: VideoVerseLinksProps) {
  return (
    <ul className={hasText ? 'space-y-6' : 'space-y-2'}>
      {links.map((link) => (
        <li key={link.label}>
          <Link
            to={toSearchPath(ROUTES.BIBLE_SEARCH, link.label)}
            className="rounded-sm font-semibold text-sage underline-offset-4 hover:underline"
          >
            {link.label}
          </Link>
          {hasText && link.verses.length > 0 && (
            <blockquote className="mt-2 border-l-2 border-sage/40 pl-4 font-serif leading-loose text-primary">
              {link.verses.map((verse) => (
                <span key={verse.verse}>
                  {link.verses.length > 1 && (
                    <sup className="mr-1 font-sans text-xs font-semibold text-sage">
                      {verse.verse}
                    </sup>
                  )}
                  <VerseText verse={verse} />{' '}
                </span>
              ))}
            </blockquote>
          )}
          <p className="mt-0.5 text-sm text-muted-foreground">{getReason(link)}</p>
        </li>
      ))}
    </ul>
  )
}
