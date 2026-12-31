/**
 * 등록된 워십팀 공식 채널의 업로드 목록에서 등록된 찬양을 부른 영상을 찾아 collected.json에 적는다.
 * 검색 API는 쓰지 않는다. 영상 50개마다 1점이고, 채널 9개 전체에 약 280점을 쓴다.
 * 삭제되거나 비공개로 바뀐 영상은 업로드 목록에 없으므로 다시 실행하면 빠진다.
 * 사용법: npm run youtube:collect
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { createServer, loadEnv } from 'vite'

import type * as SongsModule from '../../src/data/mock/songs.ts'
import type * as TeamsModule from '../../src/data/worshipTeams.ts'
import type * as ApiModule from '../../src/data/youtube/youtubeApi.ts'
import type * as MatcherModule from '../../src/services/recording/songVersionMatcher.ts'
import type { CollectedVideo } from '../../src/types/recording.types.ts'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const OUTPUT = `${ROOT}src/data/recordings/collected.json`
/** 키의 웹사이트 제한에 등록된 개발 서버 주소 */
const REFERER = 'http://localhost:5199/'
const MIN_SECONDS = 90
const MAX_SECONDS = 20 * 60
const MAX_IDS = 50

const apiKey = loadEnv('development', ROOT).VITE_YOUTUBE_API_KEY?.trim()
if (!apiKey) throw new Error('.env.local에 VITE_YOUTUBE_API_KEY가 없습니다.')

// 앱과 같은 규칙으로 판단하도록 앱의 모듈을 그대로 불러온다.
const server = await createServer({
  root: ROOT,
  server: { middlewareMode: true, ws: false, hmr: false },
  optimizeDeps: { noDiscovery: true },
  cacheDir: `${ROOT}node_modules/.tmp/vite-collect`,
  logLevel: 'error',
})

try {
  const load = <T>(path: string) => server.ssrLoadModule(path) as Promise<T>
  const { SONGS } = await load<typeof SongsModule>('/src/data/mock/songs.ts')
  const { WORSHIP_TEAMS } = await load<typeof TeamsModule>('/src/data/worshipTeams.ts')
  const { createYoutubeApi } = await load<typeof ApiModule>('/src/data/youtube/youtubeApi.ts')
  const { isVersionOfSong, classifyVersion } = await load<typeof MatcherModule>(
    '/src/services/recording/songVersionMatcher.ts',
  )

  const api = createYoutubeApi(apiKey, (url, init) =>
    fetch(url, { ...init, headers: { Referer: REFERER } }),
  )
  const previous = JSON.parse(await readFile(OUTPUT, 'utf8').catch(() => '[]')) as CollectedVideo[]
  const addedDates = new Map(
    previous.map(({ songId, videoId, addedAt }) => [`${songId}/${videoId}`, addedAt]),
  )
  const today = new Date().toISOString().slice(0, 10)
  const candidates: CollectedVideo[] = []

  for (const { id: artistId, name, channel } of WORSHIP_TEAMS) {
    if (!channel) continue
    let pageToken: string | null = null
    let total = 0
    do {
      const page = await api.fetchUploads(channel.id.replace(/^UC/, 'UU'), pageToken)
      total += page.videos.length
      for (const video of page.videos) {
        for (const song of SONGS) {
          if (!isVersionOfSong(song, video, artistId)) continue
          candidates.push({
            songId: song.id,
            artistId,
            videoId: video.id,
            ...classifyVersion(video.title, song.originalArtistId === artistId),
            addedAt: addedDates.get(`${song.id}/${video.id}`) ?? today,
          })
        }
      }
      pageToken = page.nextPageToken
    } while (pageToken)
    process.stdout.write(`${name}: 영상 ${total}개 확인\n`)
  }

  const ids = [...new Set(candidates.map(({ videoId }) => videoId))]
  const durations = new Map<string, number>()
  for (let start = 0; start < ids.length; start += MAX_IDS) {
    for (const video of await api.fetchVideos(ids.slice(start, start + MAX_IDS))) {
      durations.set(video.id, video.durationSeconds)
    }
  }
  const collected = candidates.filter(({ videoId }) => {
    const seconds = durations.get(videoId) ?? 0
    return seconds >= MIN_SECONDS && seconds <= MAX_SECONDS
  })

  // 한 영상에서 여러 찬양을 찾았으면 이어 부른 영상이다.
  const songCounts = new Map<string, number>()
  for (const { videoId } of collected) {
    songCounts.set(videoId, (songCounts.get(videoId) ?? 0) + 1)
  }
  for (const video of collected) {
    if ((songCounts.get(video.videoId) ?? 0) > 1) video.isMedley = true
  }

  // 바뀐 영상을 git에서 알아볼 수 있게 한 줄에 하나씩 적는다.
  await writeFile(
    OUTPUT,
    collected.length > 0
      ? `[\n${collected.map((video) => JSON.stringify(video)).join(',\n')}\n]\n`
      : '[]\n',
  )
  const removed = previous.filter(
    ({ songId, videoId }) =>
      !collected.some((video) => video.songId === songId && video.videoId === videoId),
  )
  process.stdout.write(
    `찬양 ${new Set(collected.map(({ songId }) => songId)).size}곡의 영상 ${collected.length}개를 저장했습니다. 빠진 영상 ${removed.length}개\n`,
  )
} finally {
  await server.close()
}
