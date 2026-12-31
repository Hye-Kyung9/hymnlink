import type { Song } from '@/types/song.types'
import type { YoutubeVideo } from '@/types/youtube.types'
import { normalizeText } from '@/utils/normalizeText'

/** '마커스워십 - 부르신 곳에서 (심종호 인도)'처럼 제목 안에서 곡명과 다른 정보를 나누는 기호 */
const TITLE_SEPARATORS = /[|/()[\]<>{}「」『』:~·,_+"“”‘’]|\s[-–—]\s/

function toTitleParts(title: string) {
  return title.split(TITLE_SEPARATORS).map(normalizeText).filter(Boolean)
}

/** 입력한 단어가 모두 제목, 설명, 채널 이름 안에 있는 영상만 남긴다. */
export function filterVideos(videos: YoutubeVideo[], query: string): YoutubeVideo[] {
  const words = query.split(/\s+/).map(normalizeText).filter(Boolean)
  if (words.length === 0) return videos
  return videos.filter(({ title, description, channelTitle }) => {
    const text = [title, channelTitle, description].map(normalizeText).join(' ')
    return words.every((word) => text.includes(word))
  })
}

/**
 * 영상 제목에 곡명이 그대로 들어 있는 찬양을 찾는다.
 * 제목만 같은 다른 곡일 수 있으므로, 화면에서는 확인이 필요한 후보로만 보여 준다.
 */
export function findSameTitleSongs(videoTitle: string, songs: Song[]): Song[] {
  const videoParts = new Set(toTitleParts(videoTitle))
  return songs.filter(({ title, alternateTitles }) =>
    [title, ...alternateTitles].some((name) => videoParts.has(normalizeText(name))),
  )
}
