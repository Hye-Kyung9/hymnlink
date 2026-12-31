import { BIBLE_BOOKS } from '@/constants/bibleBooks'
import { youtubeRepository } from '@/data/repositories/youtubeRepository'
import {
  findVideoVerseLinks,
  isSongVideo,
  type VerseRange,
  type VideoVerseLink,
} from '@/services/youtube/videoVerseMatcher'
import type { YoutubeVideoDetail } from '@/types/youtube.types'
import { formatChapter } from '@/utils/formatReference'

/** 검색어에 이미 찬양임이 드러나면 '찬양'을 덧붙이지 않는다. */
const SONG_WORD = /찬양|찬송|워십|ccm|worship|hymn/i

export interface MatchedVideo {
  video: YoutubeVideoDetail
  links: VideoVerseLink[]
}

export interface MatchedVideoPage {
  matches: MatchedVideo[]
  nextPageToken: string | null
}

/** 검색 결과의 설명은 잘려 있어, 전체 설명을 다시 받아 말씀과 비교한다. */
async function searchSongVideos(
  query: string,
  range: VerseRange | null,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  const page = await youtubeRepository.searchVideos({ query, channelId: null, pageToken })
  const ids = page.videos.map(({ id }) => id)
  const songs = (await youtubeRepository.findVideos(ids))
    .filter(isSongVideo)
    // YouTube가 정한 순서를 그대로 따른다.
    .toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  return {
    matches: await Promise.all(
      songs.map(async (video) => ({ video, links: await findVideoVerseLinks(video, range) })),
    ),
    nextPageToken: page.nextPageToken,
  }
}

/** 말씀에 맞는 찬양 영상. 근거를 찾지 못한 영상은 뺀다. 같은 장은 검색 한 번을 함께 쓴다. */
export async function findVideosForVerses(
  range: VerseRange,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  const bookName = BIBLE_BOOKS.find(({ id }) => id === range.bookId)?.name ?? ''
  const query = `${formatChapter(bookName, range.chapter)} 찬양`
  const { matches, nextPageToken } = await searchSongVideos(query, range, pageToken)
  return { matches: matches.filter(({ links }) => links.length > 0), nextPageToken }
}

/** 제목으로 찾은 찬양 영상과 그 영상에 담긴 말씀. 말씀을 찾지 못한 영상도 함께 보여 준다. */
export async function findVideosForSong(
  query: string,
  pageToken: string | null,
): Promise<MatchedVideoPage> {
  return searchSongVideos(SONG_WORD.test(query) ? query : `${query} 찬양`, null, pageToken)
}
