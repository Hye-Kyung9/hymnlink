import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import type { RecordingVideo, RecordingVideoType } from '@/types/recording.types'
import type { YoutubeVideo } from '@/types/youtube.types'

const MAX_IDS_PER_REQUEST = 50
/** 부른 영상을 먼저, 악기 연주 영상은 뒤에 둔다. */
const VIDEO_TYPE_ORDER: RecordingVideoType[] = ['performance', 'lyric', 'instrument']

export interface VersionVideo extends RecordingVideo {
  info: YoutubeVideo
}

/**
 * 저장하지 않는 제목, 썸네일, 업로드 날짜를 YouTube에서 받아 합친다.
 * 삭제되거나 비공개로 바뀐 영상은 응답에 없으므로 빠진다.
 */
export async function loadVersionVideos(videos: RecordingVideo[]): Promise<VersionVideo[]> {
  const ids = [...new Set(videos.map(({ videoId }) => videoId))]
  const chunks = Array.from({ length: Math.ceil(ids.length / MAX_IDS_PER_REQUEST) }, (_, index) =>
    ids.slice(index * MAX_IDS_PER_REQUEST, (index + 1) * MAX_IDS_PER_REQUEST),
  )
  const pages = await Promise.all(chunks.map((chunk) => youtubeRepository.findVideos(chunk)))
  const infos = new Map(pages.flat().map((info) => [info.id, info]))

  return videos
    .flatMap((video) => {
      const info = infos.get(video.videoId)
      return info ? [{ ...video, info }] : []
    })
    .toSorted(
      (a, b) =>
        VIDEO_TYPE_ORDER.indexOf(a.videoType) - VIDEO_TYPE_ORDER.indexOf(b.videoType) ||
        b.info.publishedAt.localeCompare(a.info.publishedAt),
    )
}
