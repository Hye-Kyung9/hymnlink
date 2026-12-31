import { BIBLE_BOOKS } from '@/constants/bibleBooks'
import { recordingRepository } from '@/data/repositories/recordingRepository'
import { songRepository } from '@/data/repositories/songRepository'
import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import { isVersionOfSong } from '@/services/recording/songVersionMatcher'
import {
  findVideoVerseLinks,
  isSongVideo,
  type VerseRange,
  type VideoVerseLink,
} from '@/services/youtube/videoVerseMatcher'
import type { YoutubeVideoDetail } from '@/types/youtube.types'
import { formatChapter } from '@/utils/formatReference'
import { isHymn } from '@/utils/listenLinks'
import { normalizeText } from '@/utils/normalizeText'

/** 검색어에 이미 찬양임이 드러나면 '찬양'을 덧붙이지 않는다. */
const SONG_WORD = /찬양|찬송|워십|ccm|worship|hymn/i

/** 이보다 짧은 제목은 원곡 아티스트 이름까지 넣어야 같은 곡이 나온다. */
const SHORT_TITLE_LENGTH = 5

export interface MatchedVideo {
  video: YoutubeVideoDetail
  links: VideoVerseLink[]
}

export interface MatchedVideoPage {
  matches: MatchedVideo[]
  nextPageToken: string | null
}

/** 검색 결과의 설명은 잘려 있어 전체 설명을 다시 받는다. */
async function searchSongVideos(query: string, pageToken: string | null) {
  const page = await youtubeRepository.searchVideos({ query, channelId: null, pageToken })
  const ids = page.videos.map(({ id }) => id)
  const videos = (await youtubeRepository.findVideos(ids))
    .filter(isSongVideo)
    // YouTube가 정한 순서를 그대로 따른다.
    .toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  return { videos, nextPageToken: page.nextPageToken }
}

async function searchWithVerses(
  query: string,
  range: VerseRange | null,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  const { videos, nextPageToken } = await searchSongVideos(query, pageToken)
  return {
    matches: await Promise.all(
      videos.map(async (video) => ({ video, links: await findVideoVerseLinks(video, range) })),
    ),
    nextPageToken,
  }
}

/** 말씀에 맞는 찬양 영상. 근거를 찾지 못한 영상은 뺀다. 같은 장은 검색 한 번을 함께 쓴다. */
export async function findVideosForVerses(
  range: VerseRange,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  const bookName = BIBLE_BOOKS.find(({ id }) => id === range.bookId)?.name ?? ''
  const query = `${formatChapter(bookName, range.chapter)} 찬양`
  const { matches, nextPageToken } = await searchWithVerses(query, range, pageToken)
  return { matches: matches.filter(({ links }) => links.length > 0), nextPageToken }
}

/** 제목으로 찾은 찬양 영상과 그 영상에 담긴 말씀. 말씀을 찾지 못한 영상도 함께 보여 준다. */
export async function findVideosForSong(
  query: string,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  return searchWithVerses(SONG_WORD.test(query) ? query : `${query} 찬양`, null, pageToken)
}

/**
 * 등록된 채널 밖에서 같은 찬양을 부른 영상. 이미 모아 둔 영상은 뺀다.
 * 제목과 설명만 비교하므로 커버라고 확정하지 않고 저장하지도 않는다.
 */
export async function findOtherVersions(
  songId: string,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  const [song, collected] = await Promise.all([
    songRepository.findById(songId),
    recordingRepository.findVideos(),
  ])
  if (!song) return { matches: [], nextPageToken: null }

  const needsArtist = !isHymn(song) && normalizeText(song.title).length < SHORT_TITLE_LENGTH
  const query = [song.title, needsArtist ? song.artist : '', '찬양 커버'].filter(Boolean).join(' ')
  const { videos, nextPageToken } = await searchSongVideos(query, pageToken)
  const knownIds = new Set([song.youtubeVideoId, ...collected.map(({ videoId }) => videoId)])
  return {
    matches: videos
      .filter((video) => !knownIds.has(video.id) && isVersionOfSong(song, video))
      .map((video) => ({ video, links: [] })),
    nextPageToken,
  }
}
