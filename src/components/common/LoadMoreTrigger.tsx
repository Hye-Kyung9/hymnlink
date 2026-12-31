import { LoaderCircle } from 'lucide-react'
import { useEffect, useEffectEvent, useRef } from 'react'

/** 끝에 닿기 조금 전에 불러와 기다리는 시간을 줄인다. */
const PRELOAD_MARGIN = '0px 0px 240px 0px'

interface LoadMoreTriggerProps {
  /** 지금 보여 주는 개수. 바뀌었는데도 끝이 보이면 이어서 불러온다. */
  shownCount: number
  isLoading?: boolean
  onLoadMore: () => void
}

/** 목록 끝에 두면 화면에 들어올 때 다음 내용을 자동으로 불러온다. */
export function LoadMoreTrigger({
  shownCount,
  isLoading = false,
  onLoadMore,
}: LoadMoreTriggerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const loadMore = useEffectEvent(onLoadMore)

  useEffect(() => {
    const element = ref.current
    if (!element || isLoading) return
    // 새로 관찰을 시작하면 이미 화면 안에 있어도 한 번 알려 준다.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadMore()
      },
      { rootMargin: PRELOAD_MARGIN },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [isLoading, shownCount])

  return (
    <div ref={ref} role="status" className="flex min-h-16 items-center justify-center pt-6">
      {isLoading && (
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          불러오는 중
        </span>
      )}
    </div>
  )
}
