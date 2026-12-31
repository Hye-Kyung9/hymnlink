import { Link } from 'react-router'

import { ROUTES } from '@/constants/routes'

export function Logo() {
  return (
    <Link
      to={ROUTES.HOME}
      aria-label="HymnLink 홈"
      className="flex items-center gap-2.5 rounded-md font-serif text-xl font-semibold tracking-tight text-primary"
    >
      <img src="/favicon.svg" alt="" className="size-7" />
      HymnLink
    </Link>
  )
}
