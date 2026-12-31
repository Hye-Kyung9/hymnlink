import { cn } from 'cn'
import { NavLink } from 'react-router'

import { NAV_ITEMS } from '@/constants/routes'

export function DesktopNav() {
  return (
    <nav aria-label="주요 메뉴" className="hidden md:block">
      <ul className="-mr-3 flex">
        {NAV_ITEMS.map(({ label, to }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                cn(
                  'relative flex h-16 items-center rounded-md px-3 text-sm font-medium transition-colors hover:text-primary',
                  'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:transition-colors',
                  isActive ? 'text-primary after:bg-sage' : 'text-muted-foreground',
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
