import { normalizeText } from '@/utils/normalizeText'

const MIN_PARTIAL_LENGTH = 2
/** 곡의 갈래를 나타내는 말이라 메시지를 비교할 때는 쓰지 않는다. */
const GENRE_KEYWORDS = ['찬송가']

/** '은혜'와 '족한 은혜'는 같은 뜻으로 본다. '의'와 '의지'처럼 한 글자만 겹치면 다른 말이다. */
function isSimilarKeyword(a: string, b: string) {
  const [first, second] = [normalizeText(a), normalizeText(b)]
  if (first === second) return true
  if (Math.min(first.length, second.length) < MIN_PARTIAL_LENGTH) return false
  return first.includes(second) || second.includes(first)
}

export interface KeywordMatch {
  keyword: string
  /** 양쪽에 실제로 공통된 말. '족한 은혜'와 '은혜'가 만나면 '은혜'다. */
  sharedTerm: string
}

/** baseKeywords 중 targetKeywords와 뜻이 겹치는 것을 반환한다. */
export function matchKeywords(baseKeywords: string[], targetKeywords: string[]): KeywordMatch[] {
  const candidates = targetKeywords.filter((keyword) => !GENRE_KEYWORDS.includes(keyword))
  return baseKeywords.flatMap((keyword) => {
    const target = candidates.find((candidate) => isSimilarKeyword(keyword, candidate))
    if (!target) return []
    return [{ keyword, sharedTerm: target.length < keyword.length ? target : keyword }]
  })
}

/** 문장 안에 등장하는 키워드를 반환한다. 한 글자 키워드는 다른 단어에 섞여 있기 쉬워 제외한다. */
export function findKeywordsInText(keywords: string[], text: string): string[] {
  const normalizedText = normalizeText(text)
  return keywords.filter((keyword) => {
    const normalizedKeyword = normalizeText(keyword)
    return (
      normalizedKeyword.length >= MIN_PARTIAL_LENGTH && normalizedText.includes(normalizedKeyword)
    )
  })
}
