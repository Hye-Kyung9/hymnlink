import { Info } from 'lucide-react'

import { IS_SAMPLE_YOUTUBE } from '@/services/youtube/latestVideoService'

/** 개발용 예시 데이터를 실제 영상으로 오해하지 않게 한다. */
export function SampleNotice() {
  if (!IS_SAMPLE_YOUTUBE) return null

  return (
    <p className="flex gap-2.5 rounded-lg bg-gold-soft px-4 py-3 text-sm leading-relaxed">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      실제 영상이 아닌 화면 개발용 예시 데이터입니다. YouTube API 키를 설정하면 실제 영상으로
      바뀝니다.
    </p>
  )
}
