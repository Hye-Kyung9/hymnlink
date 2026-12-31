import { Video } from 'lucide-react'

import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { LatestSearchForm } from '@/features/youtube/LatestSearchForm'
import {
  AllTeamsVideos,
  TeamVideos,
  YoutubeSearchVideos,
} from '@/features/youtube/LatestVideoLists'
import { RegisteredSongs } from '@/features/youtube/RegisteredSongs'
import { SampleNotice } from '@/features/youtube/SampleNotice'
import { TeamFilter } from '@/features/youtube/TeamFilter'
import { TeamIntro } from '@/features/youtube/TeamIntro'
import { useLatestFilters } from '@/features/youtube/useLatestFilters'
import { useWorshipTeams } from '@/features/youtube/useYoutubeVideos'

export function LatestPage() {
  const { data: teams } = useWorshipTeams()
  const {
    teamId,
    query,
    isYoutubeSearch,
    visibleCount,
    selectTeam,
    filterByQuery,
    searchYoutube,
    showMore,
  } = useLatestFilters()
  const team = teams?.find(({ id }) => id === teamId) ?? null
  const listProps = { query, visibleCount, onShowMore: showMore }

  const renderVideos = () => {
    // 주소로 팀을 골라 들어온 경우, 팀을 알기 전에 전체 목록을 먼저 요청하지 않는다.
    if (teamId && !teams) return null
    if (isYoutubeSearch) {
      return (
        <YoutubeSearchVideos
          {...listProps}
          teamName={team?.name ?? null}
          channelId={team?.channel?.id ?? null}
        />
      )
    }
    if (team && !team.channel) {
      return (
        <EmptyState
          icon={Video}
          title={`${team.name}의 공식 채널을 확인하고 있습니다`}
          description="확인되지 않은 채널은 연결하지 않습니다. YouTube 전체에서 찾아볼 수 있습니다."
          action={
            <Button onClick={() => searchYoutube(query || team.name)}>
              YouTube에서 ‘{query || team.name}’ 검색
            </Button>
          }
        />
      )
    }
    if (team?.channel) {
      return (
        <TeamVideos
          {...listProps}
          teamName={team.name}
          channelId={team.channel.id}
          onSearchYoutube={searchYoutube}
        />
      )
    }
    return <AllTeamsVideos {...listProps} onSearchYoutube={searchYoutube} />
  }

  return (
    <>
      <PageHeader
        title="워십팀 최신 영상"
        description="워십팀이 새로 올린 찬양 영상을 살펴보고, 등록된 찬양이면 관련 말씀까지 이어서 확인하세요."
      />
      <div className="page-container space-y-10 pb-20">
        <SampleNotice />
        <div className="space-y-6">
          <LatestSearchForm
            query={query}
            onFilter={filterByQuery}
            onSearchYoutube={searchYoutube}
          />
          {teams && <TeamFilter teams={teams} selectedTeamId={teamId} onSelect={selectTeam} />}
        </div>
        {team && <TeamIntro team={team} />}
        {renderVideos()}
        {query && <RegisteredSongs query={query} />}
      </div>
    </>
  )
}
