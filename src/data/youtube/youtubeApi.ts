import { z } from 'zod'

import { toYoutubeError, YoutubeError } from '@/utils/youtubeError'
import type {
  YoutubeChannel,
  YoutubeSearchRequest,
  YoutubeVideo,
  YoutubeVideoDetail,
  YoutubeVideoPage,
} from '@/types/youtube.types'

const API_URL = 'https://www.googleapis.com/youtube/v3'
/** 한 번에 몇 개를 받든 쓰는 할당량이 같아 최대로 받는다. */
const MAX_RESULTS = '50'
const SEARCH_RESULTS = '24'

/** 데이터를 주는 쪽의 공통 형태. 실제 API와 예시 데이터가 같은 형태를 따른다. */
export interface YoutubeSource {
  /** 예시 데이터이면 화면에 그 사실을 표시한다. */
  isSample: boolean
  fetchChannels: (channelIds: string[]) => Promise<YoutubeChannel[]>
  fetchUploads: (playlistId: string, pageToken: string | null) => Promise<YoutubeVideoPage>
  searchVideos: (request: YoutubeSearchRequest) => Promise<YoutubeVideoPage>
  /** 한 번에 50개까지. 삭제되거나 비공개인 영상은 빠진다. */
  fetchVideos: (videoIds: string[]) => Promise<YoutubeVideoDetail[]>
}

const thumbnailsSchema = z
  .record(z.string(), z.object({ url: z.string() }).optional())
  .optional()
  .transform((sizes) => sizes?.medium?.url ?? sizes?.high?.url ?? sizes?.default?.url ?? null)

const snippetSchema = z.object({
  title: z.string(),
  description: z.string().default(''),
  channelId: z.string(),
  channelTitle: z.string().default(''),
  publishedAt: z.string(),
  thumbnails: thumbnailsSchema,
})

const channelsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        snippet: z.object({
          title: z.string(),
          description: z.string().default(''),
          thumbnails: thumbnailsSchema,
        }),
        contentDetails: z.object({ relatedPlaylists: z.object({ uploads: z.string() }) }),
      }),
    )
    .default([]),
})

const uploadsSchema = z.object({
  nextPageToken: z.string().optional(),
  items: z
    .array(
      z.object({
        snippet: snippetSchema,
        // 비공개이거나 삭제된 영상에는 공개 시각이 없다.
        contentDetails: z.object({ videoId: z.string(), videoPublishedAt: z.string().optional() }),
        status: z.object({ privacyStatus: z.string() }),
      }),
    )
    .default([]),
})

const searchSchema = z.object({
  nextPageToken: z.string().optional(),
  items: z
    .array(z.object({ id: z.object({ videoId: z.string() }), snippet: snippetSchema }))
    .default([]),
})

const videosSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        snippet: snippetSchema,
        status: z.object({ embeddable: z.boolean() }),
        contentDetails: z.object({ duration: z.string().default('') }),
      }),
    )
    .default([]),
})

const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
}

/** search.list만 제목의 특수문자를 HTML 형태로 보낸다. */
function decodeEntities(text: string) {
  return text.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => HTML_ENTITIES[entity] ?? entity)
}

/** PT1H4M10S 형태의 길이를 초로 바꾼다. */
function toSeconds(duration: string) {
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(duration)
  if (!match) return 0
  const [days = 0, hours = 0, minutes = 0, seconds = 0] = match
    .slice(1)
    .map((value) => Number(value ?? 0))
  return ((days * 24 + hours) * 60 + minutes) * 60 + seconds
}

function toVideo(
  id: string,
  { thumbnails, ...snippet }: z.infer<typeof snippetSchema>,
  isEmbeddable: boolean | null,
): YoutubeVideo {
  return { id, ...snippet, thumbnailUrl: thumbnails, isEmbeddable }
}

export function createYoutubeApi(apiKey: string, fetchFn: typeof fetch = fetch): YoutubeSource {
  async function request<Schema extends z.ZodType>(
    resource: string,
    params: Record<string, string | null>,
    schema: Schema,
  ): Promise<z.infer<Schema>> {
    const searchParams = new URLSearchParams({ key: apiKey })
    for (const [name, value] of Object.entries(params)) {
      if (value) searchParams.set(name, value)
    }

    let response: Response
    try {
      response = await fetchFn(`${API_URL}/${resource}?${searchParams}`)
    } catch {
      throw new YoutubeError('network')
    }

    const body: unknown = await response.json().catch(() => null)
    if (!response.ok) throw toYoutubeError(response.status, body)

    const parsed = schema.safeParse(body)
    if (!parsed.success) throw new YoutubeError('unavailable', parsed.error.message)
    return parsed.data
  }

  return {
    isSample: false,

    async fetchChannels(channelIds) {
      const { items } = await request(
        'channels',
        { part: 'snippet,contentDetails', id: channelIds.join(','), maxResults: MAX_RESULTS },
        channelsSchema,
      )
      return items.map(({ id, snippet, contentDetails }) => ({
        id,
        title: snippet.title,
        description: snippet.description,
        thumbnailUrl: snippet.thumbnails,
        uploadsPlaylistId: contentDetails.relatedPlaylists.uploads,
      }))
    },

    async fetchUploads(playlistId, pageToken) {
      const { items, nextPageToken } = await request(
        'playlistItems',
        { part: 'snippet,contentDetails,status', playlistId, maxResults: MAX_RESULTS, pageToken },
        uploadsSchema,
      )
      return {
        videos: items
          .filter(({ status }) => status.privacyStatus === 'public')
          .map(({ snippet, contentDetails: { videoId, videoPublishedAt } }) =>
            toVideo(
              videoId,
              { ...snippet, publishedAt: videoPublishedAt ?? snippet.publishedAt },
              null,
            ),
          ),
        nextPageToken: nextPageToken ?? null,
      }
    },

    async searchVideos({ query, channelId, pageToken }) {
      const { items, nextPageToken } = await request(
        'search',
        {
          part: 'snippet',
          type: 'video',
          videoEmbeddable: 'true',
          safeSearch: 'strict',
          relevanceLanguage: 'ko',
          maxResults: SEARCH_RESULTS,
          // 한 채널 안에서는 최신순, 전체에서는 관련 없는 영상이 앞에 오지 않게 관련도순으로 찾는다.
          order: channelId ? 'date' : 'relevance',
          q: query,
          channelId,
          pageToken,
        },
        searchSchema,
      )
      return {
        videos: items.map(({ id, snippet }) =>
          toVideo(
            id.videoId,
            {
              ...snippet,
              title: decodeEntities(snippet.title),
              channelTitle: decodeEntities(snippet.channelTitle),
            },
            true,
          ),
        ),
        nextPageToken: nextPageToken ?? null,
      }
    },

    async fetchVideos(videoIds) {
      if (videoIds.length === 0) return []
      const { items } = await request(
        'videos',
        { part: 'snippet,status,contentDetails', id: videoIds.join(',') },
        videosSchema,
      )
      return items.map(({ id, snippet, status, contentDetails }) => ({
        ...toVideo(id, snippet, status.embeddable),
        durationSeconds: toSeconds(contentDetails.duration),
      }))
    },
  }
}
