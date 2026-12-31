import type { ThemeId } from '@/constants/themes'
import { findKeywordsInText } from '@/services/recommendation/keywordMatcher'
import type { BibleReference } from '@/types/bible.types'
import type { Category } from '@/types/category.types'

const MAX_THEMES = 3
const MAX_KEYWORDS = 6
const CATEGORY_KEYWORD_SCORE = 2
const PASSAGE_KEYWORD_SCORE = 1
/** 단어 하나가 우연히 겹친 주제는 제외한다. */
const MIN_THEME_SCORE = 2

export interface TextAnalysis {
  themes: ThemeId[]
  keywords: string[]
}

/** 등록되지 않은 본문의 주제와 키워드를 추정한다. AI 말씀 분석으로 교체될 지점이다. */
export function analyzeText(
  text: string,
  categories: Category[],
  passages: BibleReference[],
): TextAnalysis {
  const scored = categories.map((category) => {
    const categoryKeywords = findKeywordsInText([category.name, ...category.keywords], text)
    const passageKeywords = findKeywordsInText(
      passages
        .filter(({ themes }) => themes.includes(category.id))
        .flatMap(({ keywords }) => keywords),
      text,
    )
    return {
      id: category.id,
      keywords: [...categoryKeywords, ...passageKeywords],
      score:
        categoryKeywords.length * CATEGORY_KEYWORD_SCORE +
        new Set(passageKeywords).size * PASSAGE_KEYWORD_SCORE,
    }
  })

  const topThemes = scored
    .filter(({ score }) => score >= MIN_THEME_SCORE)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, MAX_THEMES)

  return {
    themes: topThemes.map(({ id }) => id),
    keywords: [...new Set(topThemes.flatMap(({ keywords }) => keywords))].slice(0, MAX_KEYWORDS),
  }
}
