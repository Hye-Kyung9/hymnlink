import { THEME_LABELS } from '@/constants/themes'
import { songRepository } from '@/data/repositories/songRepository'
import type { Song } from '@/types/song.types'
import { normalizeText } from '@/utils/normalizeText'

export type SongMatchField = 'title' | 'artist' | 'theme' | 'keyword' | 'album' | 'summary'

export interface SongSearchResult {
  song: Song
  matchedFields: SongMatchField[]
}

const FIELD_SCORES: Record<SongMatchField, number> = {
  title: 50,
  artist: 40,
  theme: 30,
  keyword: 20,
  album: 15,
  summary: 5,
}
const EXACT_TITLE_BONUS = 50
/** 305장, 찬송가 305장, 새찬송가 305 */
const HYMN_NUMBER_PATTERN = /^(?:새?찬송가?\s*(\d+)\s*장?|(\d+)\s*장)$/

function toSearchFields(song: Song): Record<SongMatchField, string[]> {
  return {
    title: [song.title, ...song.alternateTitles],
    artist: [song.artist],
    theme: song.themes.map((theme) => THEME_LABELS[theme]),
    keyword: song.keywords,
    album: song.album ? [song.album] : [],
    summary: [song.summary],
  }
}

function findMatchedFields(song: Song, word: string): SongMatchField[] {
  const fields = toSearchFields(song)
  return (Object.keys(FIELD_SCORES) as SongMatchField[]).filter((field) =>
    fields[field].some((value) => {
      const normalized = normalizeText(value)
      // 한 글자는 제목이 아닌 곳에서 우연히 겹치기 쉬워 똑같을 때만 인정한다.
      return word.length === 1 && field !== 'title'
        ? normalized === word
        : normalized.includes(word)
    }),
  )
}

/** 영문 제목처럼 다른 제목이 같아도 정확히 일치한 것으로 본다. */
function isExactTitle({ title, alternateTitles }: Song, phrase: string) {
  return [title, ...alternateTitles].some((name) => normalizeText(name) === phrase)
}

function evaluateSong(song: Song, words: string[], phrase: string) {
  // '맷 레드먼'처럼 한 글자가 섞인 이름은 나누지 않은 상태로 먼저 찾는다.
  const phraseFields = findMatchedFields(song, phrase)
  const fieldsByWord =
    phraseFields.length > 0 ? [phraseFields] : words.map((word) => findMatchedFields(song, word))
  if (fieldsByWord.some((fields) => fields.length === 0)) return []

  const matchedFields = [...new Set(fieldsByWord.flat())]
  const score = matchedFields.reduce((total, field) => total + FIELD_SCORES[field], 0)
  return [
    {
      song,
      matchedFields,
      score: score + (isExactTitle(song, phrase) ? EXACT_TITLE_BONUS : 0),
    },
  ]
}

/** 제목, 아티스트, 주제, 키워드로 찬양을 찾는다. 가사는 보유한 데이터가 없어 검색하지 않는다. */
export async function searchSongs(query: string): Promise<SongSearchResult[]> {
  const songs = await songRepository.findAll()

  const hymnMatch = HYMN_NUMBER_PATTERN.exec(query.trim())
  if (hymnMatch) {
    const album = `새찬송가 ${Number(hymnMatch[1] ?? hymnMatch[2])}장`
    return songs
      .filter((song) => song.album === album)
      .map((song) => ({ song, matchedFields: ['album'] }))
  }

  const words = query.split(/\s+/).map(normalizeText).filter(Boolean)
  if (words.length === 0) return []

  return songs
    .flatMap((song) => evaluateSong(song, words, normalizeText(query)))
    .toSorted((a, b) => b.score - a.score || a.song.title.localeCompare(b.song.title, 'ko'))
    .map(({ song, matchedFields }) => ({ song, matchedFields }))
}
