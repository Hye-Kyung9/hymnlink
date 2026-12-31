import { describe, expect, it, vi } from 'vitest'

import { createYoutubeApi } from '@/data/youtube/youtubeApi'

function setup(body: unknown, status = 200) {
  const fetchFn = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }))
  const getParams = () => new URL(String(fetchFn.mock.calls[0]?.[0])).searchParams
  return { api: createYoutubeApi('test-key', fetchFn), getParams }
}

const snippet = {
  title: '주 은혜임을',
  description: '',
  channelId: 'UC1',
  channelTitle: '마커스워십',
  publishedAt: '2026-12-01T00:00:00Z',
  thumbnails: { default: { url: 'small.jpg' }, medium: { url: 'medium.jpg' } },
}

describe('createYoutubeApi', () => {
  it('검색은 재생할 수 있는 영상으로 제한하고 특수문자를 되돌린다', async () => {
    const title = 'Grace &amp; Love &#39;Live&#39;'
    const { api, getParams } = setup({
      nextPageToken: 'NEXT',
      items: [{ id: { videoId: 'v1' }, snippet: { ...snippet, title } }],
    })
    const page = await api.searchVideos({ query: '은혜', channelId: null, pageToken: null })

    expect(page.nextPageToken).toBe('NEXT')
    expect(page.videos[0]).toMatchObject({
      id: 'v1',
      title: "Grace & Love 'Live'",
      thumbnailUrl: 'medium.jpg',
    })
    expect(getParams().get('type')).toBe('video')
    expect(getParams().get('videoEmbeddable')).toBe('true')
    expect(getParams().get('order')).toBe('relevance')
    expect(getParams().has('channelId')).toBe(false)
  })

  it('채널 안에서 검색하면 최신순으로 찾는다', async () => {
    const { api, getParams } = setup({ items: [] })
    await api.searchVideos({ query: '은혜', channelId: 'UC1', pageToken: 'P2' })
    expect(Object.fromEntries(getParams())).toMatchObject({
      order: 'date',
      channelId: 'UC1',
      pageToken: 'P2',
    })
  })

  it('업로드 목록에서 비공개 영상을 빼고 실제 공개 시각을 쓴다', async () => {
    const toItem = (videoId: string, privacyStatus: string, videoPublishedAt?: string) => ({
      snippet,
      contentDetails: { videoId, videoPublishedAt },
      status: { privacyStatus },
    })
    const { api } = setup({
      items: [toItem('v1', 'public', '2026-12-25T00:00:00Z'), toItem('v2', 'private')],
    })
    const { videos, nextPageToken } = await api.fetchUploads('UU1', null)
    expect(videos.map(({ id, publishedAt }) => [id, publishedAt])).toEqual([
      ['v1', '2026-12-25T00:00:00Z'],
    ])
    expect(nextPageToken).toBeNull()
  })

  it('영상 길이를 초로 바꾼다', async () => {
    const { api } = setup({
      items: [
        {
          id: 'v1',
          snippet,
          status: { embeddable: true },
          contentDetails: { duration: 'PT1H4M10S' },
        },
      ],
    })
    expect(await api.fetchVideos(['v1'])).toMatchObject([{ id: 'v1', durationSeconds: 3850 }])
  })

  it('없는 영상은 결과에서 빠진다', async () => {
    expect(await setup({ items: [] }).api.fetchVideos(['none'])).toEqual([])
  })

  it.each([
    ['quota', 403, { errors: [{ reason: 'quotaExceeded' }] }],
    ['quota', 429, { status: 'RESOURCE_EXHAUSTED' }],
    ['invalid_key', 400, { message: 'API key not valid.', errors: [{ reason: 'badRequest' }] }],
    ['invalid_key', 403, { details: [{ reason: 'API_KEY_HTTP_REFERRER_BLOCKED' }] }],
    ['invalid_key', 403, { errors: [{ reason: 'accessNotConfigured' }] }],
    ['unavailable', 500, { message: 'Backend Error' }],
  ])('오류를 %s로 구분한다 (%i)', async (kind, status, error) => {
    await expect(setup({ error }, status).api.fetchVideos(['v1'])).rejects.toMatchObject({ kind })
  })

  it('연결 실패와 알 수 없는 응답을 구분한다', async () => {
    const offline = createYoutubeApi('test-key', async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(offline.fetchVideos(['v1'])).rejects.toMatchObject({ kind: 'network' })
    await expect(setup({ items: 'x' }).api.fetchVideos(['v1'])).rejects.toMatchObject({
      kind: 'unavailable',
    })
  })
})
