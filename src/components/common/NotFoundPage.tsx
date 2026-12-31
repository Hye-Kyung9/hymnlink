import { Compass } from 'lucide-react'
import { Link } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="페이지를 찾을 수 없습니다" />
      <div className="page-container pb-20">
        <EmptyState
          icon={Compass}
          title="주소가 바뀌었거나 없는 페이지입니다"
          description="주소를 다시 확인하거나 홈에서 찾아보세요."
          action={
            <Button asChild>
              <Link to={ROUTES.HOME}>홈으로 이동</Link>
            </Button>
          }
        />
      </div>
    </>
  )
}
