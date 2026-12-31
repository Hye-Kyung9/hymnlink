import { PageHeader } from '@/components/common/PageHeader'

/** 렌더링 오류나 페이지 파일 로드 실패 시 레이아웃 대신 표시된다. */
export function RouteErrorPage() {
  return (
    <main>
      <PageHeader
        title="페이지를 불러오지 못했습니다"
        description="일시적인 문제일 수 있습니다. 새로고침해도 계속되면 잠시 후 다시 시도해 주세요."
      />
      <div className="page-container">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="cursor-pointer font-medium text-primary underline underline-offset-4"
        >
          새로고침
        </button>
      </div>
    </main>
  )
}
