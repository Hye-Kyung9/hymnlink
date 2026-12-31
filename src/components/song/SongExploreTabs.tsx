import { cn } from 'cn'
import { NavLink } from 'react-router'

import { ROUTES } from '@/constants/routes'

const TABS = [
  { label: '찬양으로 말씀 찾기', to: ROUTES.SONG_SEARCH },
  { label: '주제별 탐색', to: ROUTES.CATEGORIES },
]

/** '찬양 탐색' 메뉴 안에서 찾는 방법을 고른다. */
export function SongExploreTabs() {
  return (
    <nav aria-label="찬양 탐색 방법">
      <ul className="-ml-3 flex flex-wrap gap-1">
        {TABS.map(({ label, to }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'flex min-h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-primary',
                )
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
