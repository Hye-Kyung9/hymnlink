import { worshipTeamRepository } from '@/data/repositories/worshipTeamRepository'
import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import type { WorshipTeam } from '@/types/worshipTeam.types'
import type { YoutubeChannel } from '@/types/youtube.types'

let channelsPromise: Promise<YoutubeChannel[]> | null = null

/** 등록된 팀의 채널 정보를 한 번의 요청으로 받아 나눠 쓴다. 실패하면 다음에 다시 요청한다. */
export function loadChannels(): Promise<YoutubeChannel[]> {
  channelsPromise ??= worshipTeamRepository
    .findAll()
    .then((teams) =>
      youtubeRepository.findChannels(teams.flatMap(({ channel }) => (channel ? [channel.id] : []))),
    )
    .catch((error: unknown) => {
      channelsPromise = null
      throw error
    })
  return channelsPromise
}

/** YouTube에 연결하지 못해도 팀 이름과 공식 채널 링크는 보여 준다. */
export async function getWorshipTeams(): Promise<WorshipTeam[]> {
  const [teams, channels] = await Promise.all([
    worshipTeamRepository.findAll(),
    loadChannels().catch((): YoutubeChannel[] => []),
  ])
  const channelsById = new Map(channels.map((channel) => [channel.id, channel]))

  return teams.map((team) => {
    const channel = team.channel && channelsById.get(team.channel.id)
    return {
      ...team,
      thumbnailUrl: channel?.thumbnailUrl ?? null,
      description: channel?.description.trim() || null,
    }
  })
}
