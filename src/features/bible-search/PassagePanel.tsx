import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { ThemeBadges } from '@/components/category/ThemeBadges'
import { Badge } from '@/components/ui/badge'
import { ROUTES } from '@/constants/routes'
import type { ThemeId } from '@/constants/themes'
import { toSearchPath } from '@/utils/paths'

interface PassagePanelProps {
  title: string
  /** 요청한 범위와 보여 주는 범위가 다를 때의 안내 */
  notice?: string | null
  text: ReactNode
  summary: string
  themes: ThemeId[]
  keywords: string[]
  /** 앞뒤 문맥을 읽을 수 있는 장. 성경 구절이 아니면 없다. */
  chapterLink?: { label: string; to: string }
}

export function PassagePanel({
  title,
  notice,
  text,
  summary,
  themes,
  keywords,
  chapterLink,
}: PassagePanelProps) {
  return (
    <section aria-labelledby="passage-title">
      <h2 id="passage-title" className="font-semibold text-sage">
        {title}
      </h2>
      {notice && <p className="mt-1 text-sm text-muted-foreground">{notice}</p>}
      <blockquote className="mt-3 font-serif text-lg leading-loose font-medium text-primary sm:text-xl sm:leading-loose">
        {text}
      </blockquote>
      {chapterLink && (
        <Link
          to={chapterLink.to}
          className="group mt-2 flex w-fit items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {chapterLink.label} 전체 읽기
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
      <p className="mt-4 leading-relaxed text-muted-foreground">{summary}</p>
      {themes.length > 0 && (
        <dl className="mt-6 space-y-4 border-t pt-5">
          <div>
            <dt className="mb-2 text-sm font-medium">핵심 주제</dt>
            <dd>
              <ThemeBadges themes={themes} />
            </dd>
          </div>
          {keywords.length > 0 && (
            <div>
              <dt className="mb-2 text-sm font-medium">관련 키워드</dt>
              <dd>
                <ul className="flex flex-wrap gap-1.5">
                  {keywords.map((keyword) => (
                    <li key={keyword}>
                      <Badge asChild variant="outline">
                        <Link to={toSearchPath(ROUTES.BIBLE_SEARCH, keyword)}>{keyword}</Link>
                      </Badge>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  )
}
