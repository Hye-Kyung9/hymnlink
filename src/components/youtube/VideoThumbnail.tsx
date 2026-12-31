import { cn } from 'cn'
import { Video } from 'lucide-react'

import type { YoutubeVideo } from '@/types/youtube.types'

interface VideoThumbnailProps {
  video: Pick<YoutubeVideo, 'thumbnailUrl'>
  className?: string
}

export function VideoThumbnail({ video, className }: VideoThumbnailProps) {
  return (
    <div
      className={cn(
        'flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-secondary',
        className,
      )}
    >
      {video.thumbnailUrl ? (
        <img src={video.thumbnailUrl} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <Video className="size-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
      )}
    </div>
  )
}
