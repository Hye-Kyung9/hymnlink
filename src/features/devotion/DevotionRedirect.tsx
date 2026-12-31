import { Navigate, useParams } from 'react-router'

import { ROUTES } from '@/constants/routes'
import { NEW_DEVOTION_ID, toSetlistPath } from '@/utils/paths'

/** 예전 묵상 주소는 같은 기록의 예배 준비 화면으로 보낸다. */
export function DevotionRedirect() {
  const { id } = useParams()
  if (!id) return <Navigate to={ROUTES.SETLISTS} replace />
  return <Navigate to={toSetlistPath(id === NEW_DEVOTION_ID ? 'new' : id)} replace />
}
