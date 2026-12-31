import type { VerificationStatus, VersionType } from '@/types/recording.types'

/** 화면에 늘어놓는 순서이기도 하다. */
export const VERSION_LABELS: Record<VersionType, string> = {
  original: '원곡',
  cover: '커버',
  live: '라이브',
  acoustic: '어쿠스틱',
  arrangement: '편곡',
  instrumental: '연주',
}

export const VERSION_TYPES = Object.keys(VERSION_LABELS) as VersionType[]

/** 찬송가는 원곡을 부른 아티스트가 따로 없어 커버라고 하지 않는다. */
export function getVersionLabel(type: VersionType, isHymnSong: boolean) {
  return isHymnSong && type === 'cover' ? '찬송' : VERSION_LABELS[type]
}

export const VERIFICATION_LABELS: Record<Exclude<VerificationStatus, 'rejected'>, string> = {
  pending: '자동으로 찾음',
  reviewed: '같은 곡 확인',
  verified: '검증됨',
}
