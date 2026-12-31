import type { WorshipTeamRecord } from '@/types/worshipTeam.types'

/** hymn_writer는 찬송가 작사자라 직접 부른 음원이 없다. */
export type ArtistType = 'worship_team' | 'artist' | 'hymn_writer'

export interface ArtistRecord {
  id: string
  name: string
  englishName: string | null
  type: ArtistType
}

/** 화면에서 사용하는 형태. 공식 채널을 확인하지 못했으면 channel이 null이다. */
export interface Artist extends ArtistRecord {
  channel: WorshipTeamRecord['channel']
}
