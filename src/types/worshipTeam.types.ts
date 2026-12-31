/**
 * 공식 채널로 판단한 근거.
 * - official_site: 팀이나 소속 단체의 공식 사이트가 이 채널로 연결한다.
 * - youtube_verified: YouTube 인증 배지가 있다.
 */
export type ChannelEvidence = 'official_site' | 'youtube_verified'

/** 저장 형태. 채널을 확인하지 못한 팀은 channel을 null로 둔다. */
export interface WorshipTeamRecord {
  id: string
  name: string
  englishName: string | null
  channel: {
    id: string
    officialUrl: string
    evidence: ChannelEvidence
  } | null
}

/** 화면에서 사용하는 형태. 썸네일과 소개는 YouTube에서 받아 합친다. */
export interface WorshipTeam extends WorshipTeamRecord {
  thumbnailUrl: string | null
  description: string | null
}
