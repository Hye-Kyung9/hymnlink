import { WORSHIP_TEAMS } from '@/data/worshipTeams'
import type { WorshipTeamRecord } from '@/types/worshipTeam.types'

/*
 * 관리자 화면과 DB가 생기면 이 파일에 등록·수정 함수를 더하고 조회를 API로 바꾼다.
 */
async function findAll(): Promise<WorshipTeamRecord[]> {
  return WORSHIP_TEAMS
}

export const worshipTeamRepository = { findAll }
