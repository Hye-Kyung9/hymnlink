import { THEME_LABELS } from '@/constants/themes'
import type { BibleReference } from '@/types/bible.types'
import { normalizeText } from '@/utils/normalizeText'

const SCORES = { PHRASE: 8, KEYWORD: 4, THEME: 3, TEXT: 2, SUMMARY: 1 }
/** 여러 구절에 두루 나와 검색 의도를 드러내지 못하는 말 */
const STOP_WORDS = ['말라', '말고', '마라', '말아라', '하라', '우리', '나의', '내가', '너희']
const ENDING_LENGTH = 2
const MIN_STEM_LENGTH = 2
/** 이보다 짧으면 우연히 겹치는 글자가 많아 본문 비교를 믿기 어렵다. */
const MIN_PASTED_LENGTH = 15
/** 번역본이 달라도 같은 본문이면 글자 쌍이 절반 가까이 겹친다. */
const MIN_SIMILARITY = 0.45

interface ScoredPassage {
  passage: BibleReference
  score: number
}

function toPassages(scored: ScoredPassage[]) {
  return scored
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ passage }) => passage)
}

function scoreWord(passage: BibleReference, word: string) {
  const keywords = passage.keywords.map(normalizeText)
  // '비', '왕' 같은 한 글자는 다른 단어에 섞여 있기 쉬워 키워드와 똑같을 때만 인정한다.
  if (word.length === 1) return keywords.includes(word) ? SCORES.KEYWORD : 0

  const themes = passage.themes.map((theme) => normalizeText(THEME_LABELS[theme]))
  return (
    (keywords.some((keyword) => keyword.includes(word)) ? SCORES.KEYWORD : 0) +
    (themes.some((theme) => theme.includes(word)) ? SCORES.THEME : 0) +
    (normalizeText(passage.book + passage.text).includes(word) ? SCORES.TEXT : 0) +
    (normalizeText(passage.summary).includes(word) ? SCORES.SUMMARY : 0)
  )
}

/** 모든 단어가 들어 있는 구절만 점수를 준다. */
function scoreWords(passage: BibleReference, words: string[]) {
  const scores = words.map((word) => scoreWord(passage, word))
  return scores.includes(0) ? 0 : scores.reduce((total, score) => total + score, 0)
}

/** 본문, 키워드, 주제에서 검색어를 찾는다. */
export function findPassagesByKeyword(passages: BibleReference[], query: string): BibleReference[] {
  const phrase = normalizeText(query)
  const words = query.split(/\s+/).map(normalizeText).filter(Boolean)
  if (words.length === 0) return []

  const exact = toPassages(
    passages.map((passage) => {
      const hasPhrase =
        phrase.length > 1 &&
        [passage.text, ...passage.keywords].some((text) => normalizeText(text).includes(phrase))
      return { passage, score: scoreWords(passage, words) + (hasPhrase ? SCORES.PHRASE : 0) }
    }),
  )
  if (exact.length > 0) return exact

  // '두려워하지 말라'로 '두려워 말라'를 찾을 수 있게 어미를 떼고 다시 찾는다.
  const stems = words
    .filter((word) => word.length >= MIN_STEM_LENGTH && !STOP_WORDS.includes(word))
    .map((word) => word.slice(0, Math.max(MIN_STEM_LENGTH, word.length - ENDING_LENGTH)))
  if (stems.length === 0) return []
  return toPassages(passages.map((passage) => ({ passage, score: scoreWords(passage, stems) })))
}

function toCharPairs(text: string) {
  const normalized = normalizeText(text)
  return new Set(
    Array.from({ length: Math.max(normalized.length - 1, 0) }, (_, index) =>
      normalized.slice(index, index + 2),
    ),
  )
}

/** 붙여 넣은 본문과 같은 구절을 찾는다. 일부만 넣거나 앞뒤 절까지 넣어도 찾을 수 있다. */
export function findPassagesByText(passages: BibleReference[], text: string): BibleReference[] {
  if (normalizeText(text).length < MIN_PASTED_LENGTH) return []

  const inputPairs = toCharPairs(text)
  return toPassages(
    passages.map((passage) => {
      const passagePairs = toCharPairs(passage.text)
      const sharedCount = [...inputPairs].filter((pair) => passagePairs.has(pair)).length
      const similarity = sharedCount / Math.min(inputPairs.size, passagePairs.size)
      return { passage, score: similarity >= MIN_SIMILARITY ? similarity : 0 }
    }),
  )
}
