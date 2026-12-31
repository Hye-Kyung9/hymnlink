import { DesktopNav } from '@/components/layout/DesktopNav'
import { Logo } from '@/components/layout/Logo'
import { MobileNav } from '@/components/layout/MobileNav'

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="page-container flex h-16 items-center justify-between gap-8">
        <Logo />
        <DesktopNav />
        <MobileNav />
      </div>
    </header>
  )
}
