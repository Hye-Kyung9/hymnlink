import { normalizeText } from '@/utils/normalizeText'

/** 개역한글의 옛 표기와 현행 표기. 본문은 그대로 두고 비교할 때만 같은 말로 본다. */
const SPELLING_VARIANTS = [
  { old: '찌', current: '지' },
  { old: '찐', current: '진' },
  { old: '숫군', current: '수꾼' },
]

/** '여호와를 찬송할지어다'로 '찬송할찌어다'를 찾을 수 있는 비교용 문자열로 바꾼다. */
export function toSearchText(text: string) {
  return SPELLING_VARIANTS.reduce(
    (result, { old, current }) => result.replaceAll(old, current),
    normalizeText(text),
  )
}

export function toSearchWords(query: string) {
  return [...new Set(query.split(/\s+/).map(toSearchText).filter(Boolean))]
}

/** 띄어쓰기와 표기가 달라도 본문에서 검색어의 위치를 찾는 정규식. 검색할 말이 없으면 null */
export function toHighlightPattern(query: string) {
  const alternatives = [toSearchText(query), ...toSearchWords(query)].filter(Boolean).map((word) =>
    SPELLING_VARIANTS.reduce(
      (pattern, { old, current }) => {
        const between = '[^\\p{L}\\p{N}]*'
        const [oldPattern, currentPattern] = [old, current].map((text) => [...text].join(between))
        return pattern.replaceAll(currentPattern ?? '', `(?:${currentPattern}|${oldPattern})`)
      },
      [...word].join('[^\\p{L}\\p{N}]*'),
    ),
  )
  return alternatives.length > 0 ? new RegExp(`(${alternatives.join('|')})`, 'giu') : null
}
