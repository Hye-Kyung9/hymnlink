import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

import { SongCover } from '@/components/song/SongCover'
import { Badge } from '@/components/ui/badge'
import { getVersionLabel } from '@/constants/versions'
import type { ArtistVersions } from '@/types/recording.types'
import { toArtistPath } from '@/utils/paths'

interface ArtistVersionCardProps {
  versions: ArtistVersions
  isHymnSong: boolean
}

/** 아티스트 사진은 이용 권한이 확인되지 않아 이름 첫 글자로 만든 커버를 쓴다. */
export function ArtistVersionCard({
  versions: { artist, isOriginal, recordings, videoCount },
  isHymnSong,
}: ArtistVersionCardProps) {
  return (
    <Link
      to={toArtistPath(artist.id)}
      className="group flex h-full items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-sage active:bg-sage-soft/40"
    >
      <SongCover
        song={{ id: artist.id, title: artist.name }}
        className="w-12 shrink-0 rounded-full"
      />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
          {artist.name}
          {isOriginal && <Badge variant="gold">원곡 아티스트</Badge>}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {videoCount === 0
            ? artist.channel
              ? '아직 찾은 영상이 없습니다'
              : '공식 채널이 등록되지 않아 모은 영상이 없습니다'
            : recordings
                .map(
                  ({ versionType, videos }) =>
                    `${getVersionLabel(versionType, isHymnSong)} ${videos.length}`,
                )
                .join(' · ')}
        </p>
      </div>
      {videoCount > 0 && (
        <span className="shrink-0 text-sm text-muted-foreground">영상 {videoCount}개</span>
      )}
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  )
}
