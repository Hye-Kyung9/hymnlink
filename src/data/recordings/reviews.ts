import type { VerificationStatus } from '@/types/recording.types'

/**
 * 사람이 확인한 결과. 자동으로 수집한 collected.json과 나눠 두어 다시 수집해도 지워지지 않는다.
 * 키는 `찬양 id/영상 id`다. 여기 없는 영상은 모두 pending이다.
 *
 * 예: 'way-maker/W9JMKBH6HQU': 'reviewed'
 */
export const VIDEO_REVIEWS: Record<string, VerificationStatus> = {}
