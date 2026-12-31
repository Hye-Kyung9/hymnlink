import { Link } from 'react-router'

import { toSearchPath, type SearchRoute } from '@/utils/paths'

interface SearchExamplesProps {
  route: SearchRoute
  groups: { title: string; description: string; examples: string[] }[]
}

/** 검색어가 없을 때 무엇을 입력할 수 있는지 안내한다. */
export function SearchExamples({ route, groups }: SearchExamplesProps) {
  return (
    <ul className="grid gap-8 border-t pt-8 md:grid-cols-3">
      {groups.map(({ title, description, examples }) => (
        <li key={title}>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {examples.map((example) => (
              <li key={example}>
                <Link
                  to={toSearchPath(route, example)}
                  className="flex min-h-9 items-center rounded-md border bg-card px-3 py-1.5 text-sm transition-colors hover:border-sage hover:bg-sage-soft"
                >
                  {example}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
