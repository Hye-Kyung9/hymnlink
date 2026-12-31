import { cn } from 'cn'
import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { useNavItems } from '@/components/layout/useNavItems'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false)
  const items = useNavItems()

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-mr-2 lg:hidden" aria-label="메뉴 열기">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>메뉴</SheetTitle>
          <SheetDescription>말씀과 찬양을 잇다</SheetDescription>
        </SheetHeader>
        <nav aria-label="주요 메뉴">
          <ul className="px-2">
            {items.map(({ label, to, isActive }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex h-12 items-center rounded-md px-3 text-base transition-colors hover:bg-muted',
                    isActive && 'bg-accent font-semibold text-accent-foreground',
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
