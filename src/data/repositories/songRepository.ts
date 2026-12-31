import { SONG_BIBLE_LINKS } from '@/data/mock/songBibleLinks'
import { SONGS } from '@/data/mock/songs'
import { artistRepository } from '@/data/repositories/artistRepository'
import { bibleRepository } from '@/data/repositories/bibleRepository'
import type { LinkedBibleReference, Song } from '@/types/song.types'
import { toYoutubeWatchUrl } from '@/utils/youtubeUrl'

/** 찬양 레코드에 아티스트 이름과 연결된 성경 구절을 합쳐서 반환한다. */
async function findAll(): Promise<Song[]> {
  const [references, artists] = await Promise.all([
    bibleRepository.findAll(),
    artistRepository.findAll(),
  ])
  const artistNames = new Map(artists.map(({ id, name }) => [id, name]))
  const referencesById = new Map(references.map((reference) => [reference.id, reference]))

  return SONGS.map((song) => ({
    ...song,
    artist: artistNames.get(song.originalArtistId) ?? '',
    youtubeUrl: song.youtubeVideoId ? toYoutubeWatchUrl(song.youtubeVideoId) : null,
    bibleReferences: SONG_BIBLE_LINKS.filter((link) => link.songId === song.id).flatMap(
      ({ bibleReferenceId, reason, source }): LinkedBibleReference[] => {
        const reference = referencesById.get(bibleReferenceId)
        return reference ? [{ ...reference, reason, source }] : []
      },
    ),
  }))
}

async function findById(id: string): Promise<Song | null> {
  const songs = await findAll()
  return songs.find((song) => song.id === id) ?? null
}

export const songRepository = { findAll, findById }
