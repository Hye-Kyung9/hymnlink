import { Link } from 'react-router'

import { PageHeader } from '@/components/common/PageHeader'
import { ROUTES } from '@/constants/routes'

export function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="페이지를 찾을 수 없습니다"
        description="주소가 바뀌었거나 없는 페이지입니다."
      />
      <div className="page-container">
        <Link to={ROUTES.HOME} className="font-medium text-primary underline underline-offset-4">
          홈으로 이동
        </Link>
      </div>
    </>
  )
}
