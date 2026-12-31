import { WORSHIP_TEAMS } from '@/data/worshipTeams'
import type { YoutubeSource } from '@/data/youtube/youtubeApi'
import type { YoutubeVideoDetail } from '@/types/youtube.types'
import { normalizeText } from '@/utils/normalizeText'

/*
 * API 키 없이 화면을 개발하기 위한 예시 데이터. 개발 서버에서만 쓴다.
 * 실제 영상으로 오해하지 않도록 제목에 '예시'를 넣고 썸네일은 비워 둔다.
 */

const VIDEOS_PER_CHANNEL = 30
const PAGE_SIZE = 12
const HOUR_MS = 60 * 60 * 1000
const LATEST_TIME = Date.parse('2026-12-30T12:00:00Z')
const TOPICS = ['예배 실황', '새 찬양', '어쿠스틱', '수요 예배', '은혜', '연습 영상']

function toPage(videos: YoutubeVideoDetail[], pageToken: string | null) {
  const start = Number(pageToken ?? 0)
  const end = start + PAGE_SIZE
  return {
    videos: videos.slice(start, end),
    nextPageToken: end < videos.length ? String(end) : null,
  }
}

/** 함수로 감싸 두어야 배포용 빌드에서 통째로 빠진다. */
export function createSampleYoutube(): YoutubeSource {
  const channels = WORSHIP_TEAMS.flatMap(({ name, channel }) =>
    channel ? [{ id: channel.id, title: name }] : [],
  )

  const videos: YoutubeVideoDetail[] = channels
    .flatMap(({ id, title }, channelIndex) =>
      Array.from({ length: VIDEOS_PER_CHANNEL }, (_, index) => ({
        id: `sample-${channelIndex}-${index}`,
        title: `[예시] ${TOPICS[(index + channelIndex) % TOPICS.length]} | ${title} ${index + 1}`,
        description: '화면 개발용 예시 영상입니다. 시편 23:1-3',
        channelId: id,
        channelTitle: title,
        publishedAt: new Date(
          LATEST_TIME - (index * 80 + channelIndex * 9) * HOUR_MS,
        ).toISOString(),
        thumbnailUrl: null,
        isEmbeddable: false,
        durationSeconds: 240,
      })),
    )
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))

  return {
    isSample: true,
    fetchChannels: async (channelIds) =>
      channels
        .filter(({ id }) => channelIds.includes(id))
        .map(({ id, title }) => ({
          id,
          title,
          description: '채널 소개는 API 키를 연결하면 표시됩니다.',
          thumbnailUrl: null,
          uploadsPlaylistId: id,
        })),
    fetchUploads: async (playlistId, pageToken) =>
      toPage(
        videos.filter(({ channelId }) => channelId === playlistId),
        pageToken,
      ),
    searchVideos: async ({ query, channelId, pageToken }) =>
      toPage(
        videos.filter(
          (video) =>
            (!channelId || video.channelId === channelId) &&
            // 말씀 검색 화면도 확인할 수 있게 '시편 23편 찬양' 검색에는 모두 내준다.
            (query.startsWith('시편 23편') ||
              normalizeText(video.title).includes(normalizeText(query))),
        ),
        pageToken,
      ),
    fetchVideos: async (videoIds) => videos.filter(({ id }) => videoIds.includes(id)),
  }
}
