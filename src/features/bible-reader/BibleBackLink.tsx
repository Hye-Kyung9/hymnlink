import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { ROUTES } from '@/constants/routes'

interface BibleBackLinkProps {
  to?: string
  label?: string
}

export function BibleBackLink({
  to = ROUTES.BIBLE_SEARCH,
  label = '말씀으로 찬양 찾기',
}: BibleBackLinkProps) {
  return (
    <Link
      to={to}
      className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </Link>
  )
}
