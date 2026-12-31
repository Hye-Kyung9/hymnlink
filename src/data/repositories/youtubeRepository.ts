import { createSampleYoutube } from '@/data/youtube/sampleYoutube'
import { readSearchCache, writeSearchCache } from '@/data/youtube/searchCache'
import { createYoutubeApi, type YoutubeSource } from '@/data/youtube/youtubeApi'
import { YoutubeError } from '@/utils/youtubeError'
import type { YoutubeSearchRequest, YoutubeVideoPage } from '@/types/youtube.types'

/*
 * YouTube 데이터를 읽는 곳. 키를 숨길 서버를 두면 이 파일에서 요청 대상만 바꾼다.
 */

function selectSource(): YoutubeSource | null {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY?.trim()
  if (apiKey) return createYoutubeApi(apiKey)
  // 예시 데이터는 개발 서버에서만 쓴다. 배포본에서는 준비 중 안내를 보여 준다.
  return import.meta.env.DEV ? createSampleYoutube() : null
}

const source = selectSource()

function getSource(): YoutubeSource {
  if (!source) throw new YoutubeError('missing_key')
  return source
}

async function findChannels(channelIds: string[]) {
  return getSource().fetchChannels(channelIds)
}

async function findUploads(playlistId: string, pageToken: string | null) {
  return getSource().fetchUploads(playlistId, pageToken)
}

async function searchVideos(request: YoutubeSearchRequest): Promise<YoutubeVideoPage> {
  const { isSample, searchVideos: search } = getSource()
  if (isSample) return search(request)

  const cacheKey = JSON.stringify([request.query, request.channelId, request.pageToken])
  const cached = readSearchCache(cacheKey)
  if (cached) return cached

  const page = await search(request)
  writeSearchCache(cacheKey, page)
  return page
}

const MAX_IDS_PER_REQUEST = 50

/** 전체 설명에는 가사가 적혀 있을 수 있어 브라우저 저장소에 담지 않는다. */
async function findVideos(videoIds: string[]) {
  const chunks = Array.from(
    { length: Math.ceil(videoIds.length / MAX_IDS_PER_REQUEST) },
    (_, index) => videoIds.slice(index * MAX_IDS_PER_REQUEST, (index + 1) * MAX_IDS_PER_REQUEST),
  )
  return (await Promise.all(chunks.map((ids) => getSource().fetchVideos(ids)))).flat()
}

export const youtubeRepository = {
  isSample: source?.isSample ?? false,
  findChannels,
  findUploads,
  searchVideos,
  findVideos,
}
