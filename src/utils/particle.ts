const HANGUL_START = 0xac00
const HANGUL_END = 0xd7a3
const FINAL_CONSONANT_COUNT = 28
/** 한국어로 읽을 때 받침이 있는 숫자: 영, 일, 삼, 육, 칠, 팔 */
const DIGITS_WITH_FINAL_CONSONANT = '013678'

function hasFinalConsonant(word: string) {
  const lastChar = word.at(-1) ?? ''
  const code = lastChar.charCodeAt(0)
  if (code >= HANGUL_START && code <= HANGUL_END) {
    return (code - HANGUL_START) % FINAL_CONSONANT_COUNT !== 0
  }
  return DIGITS_WITH_FINAL_CONSONANT.includes(lastChar)
}

type ParticlePair = '이/가' | '은/는' | '과/와'

/** 단어의 받침에 맞는 조사를 고른다. */
export function getParticle(word: string, pair: ParticlePair) {
  const [withFinal, withoutFinal] = pair.split('/')
  return hasFinalConsonant(word) ? withFinal : withoutFinal
}
