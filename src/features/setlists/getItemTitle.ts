import type { SetlistItem } from '@/types/setlist.types'
import type { Song } from '@/types/song.types'

/** 등록된 찬양이면 찬양 제목, 아니면 영상 제목 */
export function getItemTitle({ songId, video }: SetlistItem, songs: Song[]) {
  const song = songs.find(({ id }) => id === songId)
  if (song) return song.title
  if (video) return video.title ?? '제목을 확인할 수 없는 영상'
  return '찾을 수 없는 찬양'
}

/** 영상까지 골라 담았으면 같은 영상일 때만 같은 것으로 본다. */
export function isSameItem(a: SetlistItem, b: SetlistItem) {
  return b.video ? a.video?.videoId === b.video.videoId : a.songId === b.songId
}
