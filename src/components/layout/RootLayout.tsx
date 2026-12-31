import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MAIN_CONTENT_ID, restoreFocus } from '@/utils/restoreFocus'

export function RootLayout() {
  const { pathname } = useLocation()

  // 누른 링크가 이전 페이지와 함께 사라지면, 키보드 사용자가 새 페이지 본문에서 이어 갈 수 있게 한다.
  useEffect(() => {
    if (document.activeElement === document.body) restoreFocus(null)
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        본문으로 건너뛰기
      </a>
      <Header />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
