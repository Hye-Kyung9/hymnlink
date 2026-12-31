import { toYoutubeEmbedUrl } from '@/utils/youtubeUrl'

interface YoutubePlayerProps {
  videoId: string
  title: string
}

/** YouTube 공식 플레이어. 정책에 따라 위에 아무것도 겹치지 않고, 높이는 200px 이상으로 둔다. */
export function YoutubePlayer({ videoId, title }: YoutubePlayerProps) {
  return (
    <iframe
      src={toYoutubeEmbedUrl(videoId)}
      title={`${title} (YouTube 영상)`}
      loading="lazy"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
      // YouTube는 어느 사이트에서 재생하는지 확인하므로 주소를 숨기면 재생되지 않는다.
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      className="aspect-video min-h-50 w-full rounded-lg bg-secondary"
    />
  )
}
