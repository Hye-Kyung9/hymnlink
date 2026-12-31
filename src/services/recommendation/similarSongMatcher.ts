import { matchKeywords } from '@/services/recommendation/keywordMatcher'
import { matchThemes } from '@/services/recommendation/themeMatcher'
import type { Song } from '@/types/song.types'

const SCORES = { REFERENCE: 4, KEYWORD: 3, THEME: 2 }

function countSharedReferences(a: Song, b: Song) {
  const ids = new Set(a.bibleReferences.map(({ id }) => id))
  return b.bibleReferences.filter(({ id }) => ids.has(id)).length
}

/** 주제가 하나 이상 같은 찬양을, 같은 말씀과 키워드를 많이 나눌수록 앞에 둔다. */
export function rankSimilarSongs(song: Song, songs: Song[]): Song[] {
  return songs
    .filter(({ id, recommendationStatus }) => id !== song.id && recommendationStatus === 'ready')
    .map((candidate) => ({
      candidate,
      themeCount: matchThemes(song.themes, candidate.themes).length,
      relatedness:
        countSharedReferences(song, candidate) * SCORES.REFERENCE +
        matchKeywords(song.keywords, candidate.keywords).length * SCORES.KEYWORD,
    }))
    .filter(({ themeCount }) => themeCount > 0)
    .toSorted(
      (a, b) =>
        b.relatedness + b.themeCount * SCORES.THEME - (a.relatedness + a.themeCount * SCORES.THEME),
    )
    .map(({ candidate }) => candidate)
}
