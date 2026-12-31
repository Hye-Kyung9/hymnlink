import { SONG_BIBLE_LINKS } from '@/data/mock/songBibleLinks'
import { SONGS } from '@/data/mock/songs'
import { bibleRepository } from '@/data/repositories/bibleRepository'
import type { LinkedBibleReference, Song } from '@/types/song.types'
import { toYoutubeWatchUrl } from '@/utils/youtubeUrl'

/** 찬양 레코드에 연결된 성경 구절을 합쳐서 반환한다. */
async function findAll(): Promise<Song[]> {
  const references = await bibleRepository.findAll()
  const referencesById = new Map(references.map((reference) => [reference.id, reference]))

  return SONGS.map((song) => ({
    ...song,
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
