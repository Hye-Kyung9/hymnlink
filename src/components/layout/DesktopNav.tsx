import { cn } from 'cn'
import { Link } from 'react-router'

import { useNavItems } from '@/components/layout/useNavItems'

export function DesktopNav() {
  const items = useNavItems()

  return (
    <nav aria-label="주요 메뉴" className="hidden lg:block">
      <ul className="-mr-3 flex">
        {items.map(({ label, to, isActive }) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative flex h-16 items-center rounded-md px-3 text-sm font-medium transition-colors hover:text-primary',
                'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:transition-colors',
                isActive ? 'text-primary after:bg-sage' : 'text-muted-foreground',
              )}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
