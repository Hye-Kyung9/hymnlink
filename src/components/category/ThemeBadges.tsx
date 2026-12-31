import { Link } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { THEME_LABELS, type ThemeId } from '@/constants/themes'
import { toCategoryPath } from '@/utils/paths'

interface ThemeBadgesProps {
  themes: ThemeId[]
}

export function ThemeBadges({ themes }: ThemeBadgesProps) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {themes.map((theme) => (
        <li key={theme}>
          <Badge asChild variant="secondary">
            <Link to={toCategoryPath(theme)}>{THEME_LABELS[theme]}</Link>
          </Badge>
        </li>
      ))}
    </ul>
  )
}
