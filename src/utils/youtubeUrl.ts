export function toYoutubeWatchUrl(videoId: string) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`
}

/** 붙여 넣은 YouTube 주소에서 영상 id를 찾는다. 영상 주소가 아니면 null이다. */
export function parseYoutubeVideoId(text: string): string | null {
  const match =
    /(?:youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i.exec(
      text,
    )
  return match?.[1] ?? null
}

export function toYoutubeEmbedUrl(videoId: string) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0`
}
