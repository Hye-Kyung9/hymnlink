/**
 * - missing_key: API 키가 설정되지 않음
 * - invalid_key: 키가 틀렸거나 이 사이트·API에서 쓸 수 없음
 * - quota: 하루 조회 한도를 넘음
 * - network: 연결 실패
 * - unavailable: 그 밖의 YouTube 오류
 */
export type YoutubeErrorKind = 'missing_key' | 'invalid_key' | 'quota' | 'network' | 'unavailable'

export class YoutubeError extends Error {
  readonly kind: YoutubeErrorKind

  constructor(kind: YoutubeErrorKind, message: string = kind) {
    super(message)
    this.name = 'YoutubeError'
    this.kind = kind
  }
}

const QUOTA_REASON = /quota|limitexceeded|resource_exhausted/i
const KEY_REASON = /key|referer|referrer|accessnotconfigured|service_disabled|service_blocked/i
const TOO_MANY_REQUESTS = 429

interface ErrorBody {
  error?: {
    message?: string
    status?: string
    errors?: { reason?: string }[]
    details?: { reason?: string }[]
  }
}

export function toYoutubeError(status: number, body: unknown): YoutubeError {
  const error = (body as ErrorBody | null)?.error
  const reasons = [
    error?.status,
    ...(error?.errors ?? []).map(({ reason }) => reason),
    ...(error?.details ?? []).map(({ reason }) => reason),
  ].join(' ')
  const message = error?.message ?? `HTTP ${status}`

  if (status === TOO_MANY_REQUESTS || QUOTA_REASON.test(reasons)) {
    return new YoutubeError('quota', message)
  }
  // 틀린 키는 reason이 badRequest로만 올 때가 있어 문구도 함께 본다.
  if (KEY_REASON.test(reasons) || /api key/i.test(message)) {
    return new YoutubeError('invalid_key', message)
  }
  return new YoutubeError('unavailable', message)
}
