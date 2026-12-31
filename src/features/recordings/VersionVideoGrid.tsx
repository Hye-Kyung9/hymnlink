import { Badge } from '@/components/ui/badge'
import { getVersionLabel, VERIFICATION_LABELS } from '@/constants/versions'
import { VideoCard } from '@/features/youtube/VideoGrid'
import type { VersionVideo } from '@/services/recording/versionVideoService'

interface VersionVideoGridProps {
  videos: VersionVideo[]
  isHymnSong: (songId: string) => boolean
}

export function VersionVideoGrid({ videos, isHymnSong }: VersionVideoGridProps) {
  return (
    <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map(({ songId, info, versionType, videoType, isMedley, verificationStatus }) => (
        <li key={`${songId}/${info.id}`}>
          <VideoCard video={info} />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Badge variant={versionType === 'original' ? 'gold' : 'sage'}>
              {getVersionLabel(versionType, isHymnSong(songId))}
            </Badge>
            {videoType === 'lyric' && <Badge variant="secondary">가사 영상</Badge>}
            {isMedley && <Badge variant="secondary">메들리</Badge>}
            <Badge variant="outline">{VERIFICATION_LABELS[verificationStatus]}</Badge>
          </div>
        </li>
      ))}
    </ul>
  )
}
