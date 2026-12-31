import { songRepository } from '@/data/repositories/songRepository'
import { rankSimilarSongs } from '@/services/recommendation/similarSongMatcher'
import type { Song } from '@/types/song.types'

const MAX_SIMILAR_SONGS = 4

export interface SongDetail {
  song: Song
  similarSongs: Song[]
}

export async function getSongs(): Promise<Song[]> {
  return songRepository.findAll()
}

export async function getSongDetail(id: string): Promise<SongDetail | null> {
  const [song, songs] = await Promise.all([songRepository.findById(id), songRepository.findAll()])
  if (!song) return null
  return { song, similarSongs: rankSimilarSongs(song, songs).slice(0, MAX_SIMILAR_SONGS) }
}

/** 최근에 추가된 순서. 같은 날 추가된 곡은 등록된 순서를 유지한다. */
export async function getRecentSongs(limit: number): Promise<Song[]> {
  const songs = await songRepository.findAll()
  return songs.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
}
