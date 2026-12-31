import { Link, NavLink } from 'react-router'

import { NAV_ITEMS, ROUTES } from '@/constants/routes'
import { cn } from '@/utils/cn'

export function Header() {
  return (
    <header className="border-b">
      <div className="page-container flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4">
        <Link
          to={ROUTES.HOME}
          className="font-serif text-xl font-semibold tracking-tight text-primary"
        >
          HymnLink
        </Link>
        <nav aria-label="주요 메뉴">
          <ul className="-mx-3 flex flex-wrap">
            {NAV_ITEMS.map(({ label, to }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-md px-3 py-2 text-sm transition-colors hover:text-primary',
                      isActive ? 'font-semibold text-primary' : 'text-muted-foreground',
                    )
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
