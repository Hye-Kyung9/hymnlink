import { Link } from 'react-router'

import { ThemeBadges } from '@/components/category/ThemeBadges'
import { Badge } from '@/components/ui/badge'
import { ROUTES } from '@/constants/routes'
import type { ThemeId } from '@/constants/themes'
import { toSearchPath } from '@/utils/paths'

interface PassagePanelProps {
  title: string
  text: string
  summary: string
  themes: ThemeId[]
  keywords: string[]
}

export function PassagePanel({ title, text, summary, themes, keywords }: PassagePanelProps) {
  return (
    <section aria-labelledby="passage-title">
      <h2 id="passage-title" className="font-semibold text-sage">
        {title}
      </h2>
      <blockquote className="mt-3 font-serif text-lg leading-loose font-medium text-primary sm:text-xl sm:leading-loose">
        {text}
      </blockquote>
      <p className="mt-4 leading-relaxed text-muted-foreground">{summary}</p>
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
    </section>
  )
}
