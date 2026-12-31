import type { BibleVerse } from '@/types/bible.types'
import { toSearchText, toSearchWords } from '@/utils/searchText'

const SEPARATOR = '\n'
/** 이보다 짧은 절은 다른 글과 우연히 겹치기 쉬워 붙여 넣은 본문과 비교하지 않는다. */
const MIN_COMPARABLE_LENGTH = 10
/** 번역본이 달라도 같은 본문이면 글자 쌍이 절반 넘게 겹친다. */
const MIN_SIMILARITY = 0.5
/** 옆 절을 이을 때, 겹치는 글자 쌍 중 앞서 찾은 절에 없던 것의 최소 비율 */
const MIN_NEW_RATIO = 0.5
const CHAR_CODE_RANGE = 0x10000

/**
 * 책 하나의 검색 색인. 비교용으로 바꾼 본문을 한 문자열로 이어 두어
 * 절마다 문자열을 다시 만들지 않고 한 번에 훑는다.
 */
export interface VerseIndex {
  verses: BibleVerse[]
  haystack: string
  /** 각 절이 haystack에서 시작하는 위치 */
  starts: number[]
  /** 어절이 시작하는 위치. '필요한'보다 '요한'이 앞에 오게 하는 데 쓴다. */
  wordStarts: Set<number>
}

export function createVerseIndex(allVerses: BibleVerse[]): VerseIndex {
  const verses = allVerses.filter(({ status }) => status === 'text')
  const starts: number[] = []
  const wordStarts = new Set<number>()
  let haystack = ''
  for (const { text } of verses) {
    if (haystack) haystack += SEPARATOR
    starts.push(haystack.length)
    for (const word of text.split(' ')) {
      wordStarts.add(haystack.length)
      haystack += toSearchText(word)
    }
  }
  return { verses, haystack, starts, wordStarts }
}

function getEnd({ starts, haystack }: VerseIndex, index: number) {
  const next = starts[index + 1]
  return next === undefined ? haystack.length : next - SEPARATOR.length
}

/** term이 들어 있는 절의 순번을 찾는다. 값은 term으로 시작하는 어절이 있는지를 나타낸다. */
function findTerm(index: VerseIndex, term: string) {
  const found = new Map<number, boolean>()
  let verse = 0
  let position = index.haystack.indexOf(term)
  while (position !== -1) {
    while (verse + 1 < index.starts.length && (index.starts[verse + 1] ?? 0) <= position) verse += 1
    const isWordStart = index.wordStarts.has(position)
    found.set(verse, isWordStart || found.get(verse) === true)
    // 어절의 시작을 찾았으면 다음 절로 넘어간다.
    position = index.haystack.indexOf(term, isWordStart ? getEnd(index, verse) : position + 1)
  }
  return found
}

/** 모든 단어가 들어 있는 절을 찾는다. 검색어로 시작하는 어절, 이어서 나오는 절, 나머지 순서다. */
export function searchVerseIndexes(indexes: VerseIndex[], query: string): BibleVerse[] {
  const words = toSearchWords(query)
  const phrase = toSearchText(query)
  if (words.length === 0) return []

  const wordStartMatches: BibleVerse[] = []
  const phraseMatches: BibleVerse[] = []
  const scatteredMatches: BibleVerse[] = []
  for (const index of indexes) {
    const withPhrase = findTerm(index, phrase)
    const withWords = words.length > 1 ? words.map((word) => findTerm(index, word)) : []
    index.verses.forEach((verse, order) => {
      const isWordStart = withPhrase.get(order)
      if (isWordStart) wordStartMatches.push(verse)
      else if (isWordStart === false) phraseMatches.push(verse)
      else if (withWords.length > 0 && withWords.every((found) => found.has(order))) {
        scatteredMatches.push(verse)
      }
    })
  }
  return [...wordStartMatches, ...phraseMatches, ...scatteredMatches]
}

function toCharPairs(text: string, start = 0, end = text.length) {
  const pairs = new Set<number>()
  for (let i = start; i < end - 1; i += 1) {
    pairs.add(text.charCodeAt(i) * CHAR_CODE_RANGE + text.charCodeAt(i + 1))
  }
  return pairs
}

/** 붙여 넣은 본문과 가장 비슷한 절을 찾고, 이어지는 절도 함께 비슷하면 묶어서 반환한다. */
export function findSimilarVerses(indexes: VerseIndex[], text: string): BibleVerse[] {
  const inputPairs = toCharPairs(toSearchText(text))
  let best = { score: 0, index: null as VerseIndex | null, order: 0 }
  const similar = new Map<VerseIndex, Set<number>>()

  for (const index of indexes) {
    const orders = new Set<number>()
    index.starts.forEach((start, order) => {
      const end = getEnd(index, order)
      if (end - start < MIN_COMPARABLE_LENGTH) return
      const versePairs = toCharPairs(index.haystack, start, end)
      let shared = 0
      for (const pair of versePairs) if (inputPairs.has(pair)) shared += 1
      const score = shared / Math.min(inputPairs.size, versePairs.size)
      if (score < MIN_SIMILARITY) return
      orders.add(order)
      // 비율이 같으면 더 많이 겹치는 긴 절을 고른다.
      const weighted = score + shared / CHAR_CODE_RANGE
      if (weighted > best.score) best = { score: weighted, index, order }
    })
    similar.set(index, orders)
  }

  const { index } = best
  if (!index) return []
  const orders = similar.get(index) ?? new Set()
  const chapter = index.verses[best.order]?.chapter
  const getSharedPairs = (order: number) =>
    [...toCharPairs(index.haystack, index.starts[order], getEnd(index, order))].filter((pair) =>
      inputPairs.has(pair),
    )
  const covered = new Set(getSharedPairs(best.order))

  /** 표현만 비슷한 옆 절은 빼고, 입력한 글의 다른 부분을 담은 절만 잇는다. */
  const extendTo = (order: number) => {
    if (!orders.has(order) || index.verses[order]?.chapter !== chapter) return false
    const shared = getSharedPairs(order)
    const added = shared.filter((pair) => !covered.has(pair))
    if (added.length < shared.length * MIN_NEW_RATIO) return false
    added.forEach((pair) => covered.add(pair))
    return true
  }

  let [first, last] = [best.order, best.order]
  while (extendTo(first - 1)) first -= 1
  while (extendTo(last + 1)) last += 1
  return index.verses.slice(first, last + 1)
}
