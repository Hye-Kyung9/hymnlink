import { Link } from 'react-router'

import { ROUTES } from '@/constants/routes'

export function Footer() {
  return (
    <footer className="border-t">
      <div className="page-container flex flex-col gap-2 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          <span className="font-serif font-semibold text-primary">HymnLink</span> 말씀과 찬양을 잇다
        </p>
        <p>성경 본문: 「성경전서 개역한글판」, 대한성서공회</p>
        <Link to={ROUTES.PRIVACY} className="rounded-sm underline-offset-4 hover:underline">
          개인정보 안내
        </Link>
      </div>
    </footer>
  )
}
