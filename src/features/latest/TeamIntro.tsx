import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import type { WorshipTeam } from '@/types/worshipTeam.types'

/** 고른 팀의 소개와 공식 채널 링크. 소개는 채널에 적힌 글을 그대로 보여 준다. */
export function TeamIntro({ team }: { team: WorshipTeam }) {
  if (!team.channel) return null

  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="font-semibold">{team.name}</p>
      {team.description && (
        <p className="mt-1.5 line-clamp-3 max-w-3xl text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
          {team.description}
        </p>
      )}
      <div className="mt-2">
        <YoutubeAttribution href={team.channel.officialUrl} label="공식 채널 열기" />
      </div>
    </div>
  )
}
