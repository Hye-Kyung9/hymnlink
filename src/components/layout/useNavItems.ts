import { useLocation } from 'react-router'

import { NAV_ITEMS, ROUTES } from '@/constants/routes'

/** 메뉴 목록과, 지금 보고 있는 화면이 속한 메뉴 */
export function useNavItems() {
  const { pathname } = useLocation()
  const isWithin = (path: string) =>
    pathname === path || (path !== ROUTES.HOME && pathname.startsWith(`${path}/`))

  return NAV_ITEMS.map(({ label, to, relatedPaths = [] }) => ({
    label,
    to,
    isActive: [to, ...relatedPaths].some(isWithin),
  }))
}
