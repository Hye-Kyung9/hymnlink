import { bibleRepository } from '@/data/repositories/bibleRepository'
import { songRepository } from '@/data/repositories/songRepository'
import type { BibleReference } from '@/types/bible.types'
import type { LinkSource, Song } from '@/types/song.types'

const DAY_MS = 24 * 60 * 60 * 1000

export interface DailyPassage {
  reference: BibleReference
  songs: { song: Song; reason: string; source: LinkSource }[]
}

/** 같은 날짜에는 항상 같은 말씀을 반환한다. dateKey는 YYYY-MM-DD 형식이다. */
export async function getDailyPassage(dateKey: string): Promise<DailyPassage> {
  const ids = await bibleRepository.findDailyPassageIds()
  const dayNumber = Math.floor(Date.parse(dateKey) / DAY_MS)
  const id = ids[dayNumber % ids.length]
  const [reference, songs] = await Promise.all([
    id ? bibleRepository.findById(id) : null,
    songRepository.findAll(),
  ])

  if (!reference) {
    throw new Error(`오늘의 말씀을 찾을 수 없습니다: ${dateKey}`)
  }

  return {
    reference,
    songs: songs.flatMap((song) => {
      const link = song.bibleReferences.find((linked) => linked.id === reference.id)
      return link ? [{ song, reason: link.reason, source: link.source }] : []
    }),
  }
}
