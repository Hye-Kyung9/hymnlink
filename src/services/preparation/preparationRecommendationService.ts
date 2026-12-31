import { getCategories } from '@/services/category/categoryService'
import { searchBible } from '@/services/bible/bibleSearchService'
import { getSongRecommendations } from '@/services/recommendation/recommendationService'
import type { PreparationPassage, WorshipPreparation } from '@/types/preparation.types'
import type { SongRecommendation } from '@/types/recommendation.types'
import { formatReference } from '@/utils/formatReference'
import type { ThemeId } from '@/constants/themes'

const MAX_RECOMMENDATIONS = 8
const MIN_WORD_LENGTH = 2

function passageLabel(passage: PreparationPassage) {
  return formatReference({
    bookName: passage.bookName,
    chapter: passage.chapter,
    verseStart: passage.startVerse,
    verseEnd: passage.endVerse,
  })
}

function wordsOf(text: string) {
  return text
    .split(/[\s,./·]+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= MIN_WORD_LENGTH)
}

async function themesIn(text: string): Promise<{ themes: ThemeId[]; keywords: string[] }> {
  const categories = await getCategories()
  const matched = categories.filter(
    (category) =>
      text.includes(category.name) || category.keywords.some((keyword) => text.includes(keyword)),
  )
  return {
    themes: matched.map((category) => category.id),
    keywords: [...new Set(matched.flatMap((category) => category.keywords))],
  }
}

function merge(recommendations: SongRecommendation[]) {
  const bySong = new Map<string, SongRecommendation>()
  for (const recommendation of recommendations) {
    const current = bySong.get(recommendation.song.id)
    if (!current || recommendation.score > current.score)
      bySong.set(recommendation.song.id, recommendation)
  }
  return [...bySong.values()].toSorted((a, b) => b.score - a.score).slice(0, MAX_RECOMMENDATIONS)
}

/** 말씀 본문과 예배 주제, 나누고 싶은 메시지만으로 찬양을 찾는다. 개인 묵상 글은 쓰지 않는다. */
export async function getPreparationRecommendations(
  preparation: Pick<
    WorshipPreparation,
    'passages' | 'worshipTopic' | 'coreTheme' | 'coreMessage' | 'desiredMessage'
  >,
): Promise<SongRecommendation[]> {
  const passageResults = await Promise.all(
    preparation.passages.map(async (passage) => {
      const label = passageLabel(passage)
      const result = await searchBible(label)
      if (result.status !== 'verses' && result.status !== 'found') return []
      const request =
        result.status === 'verses'
          ? {
              referenceIds: result.bases.map(({ id }) => id),
              label,
              themes: result.themes,
              keywords: result.keywords,
            }
          : {
              referenceIds: result.passages.map(({ id }) => id),
              label,
              themes: [...new Set(result.passages.flatMap(({ themes }) => themes))],
              keywords: [...new Set(result.passages.flatMap(({ keywords }) => keywords))],
            }
      return getSongRecommendations(request)
    }),
  )

  const topicText = [
    preparation.worshipTopic,
    preparation.coreTheme,
    preparation.coreMessage,
    preparation.desiredMessage,
  ]
    .map((text) => text.trim())
    .filter(Boolean)
    .join(' ')
  const topicRecommendations =
    topicText === ''
      ? []
      : await getSongRecommendations({
          referenceIds: [],
          label: preparation.coreTheme.trim() || preparation.worshipTopic.trim() || '예배 주제',
          ...(await themesIn(topicText)),
          keywords: [...new Set([...(await themesIn(topicText)).keywords, ...wordsOf(topicText)])],
        })

  return merge([...passageResults.flat(), ...topicRecommendations])
}
