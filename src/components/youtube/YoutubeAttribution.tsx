const YOUTUBE_URL = 'https://www.youtube.com'

interface YoutubeAttributionProps {
  /** 연결할 영상이나 채널. 비우면 YouTube 첫 화면으로 연결한다. */
  href?: string
  label?: string
}

/** YouTube 콘텐츠 옆에 두는 출처 표시. 아이콘은 YouTube가 제공한 원본을 그대로 쓴다. */
export function YoutubeAttribution({
  href = YOUTUBE_URL,
  label = 'YouTube 제공',
}: YoutubeAttributionProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-9 items-center gap-2 rounded-sm text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      <img src="/youtube-icon.svg" alt="" width={23} height={16} className="h-4 w-auto" />
      {label}
      <span className="sr-only">(새 창)</span>
    </a>
  )
}
