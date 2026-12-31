import { songRepository } from '@/data/repositories/songRepository'
import type { Song } from '@/types/song.types'

/** 최근에 추가된 순서. 같은 날 추가된 곡은 등록된 순서를 유지한다. */
export async function getRecentSongs(limit: number): Promise<Song[]> {
  const songs = await songRepository.findAll()
  return songs.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
}
