import type { BibleBookFile, BibleVerse } from '@/types/bible.types'

const BIBLE_TEXT_PATH = `${import.meta.env.BASE_URL}data/bible/krv/`

/** 책 하나의 JSON을 받아 장별 본문으로 바꾼다. 저장 방식이 바뀌면 이 파일만 교체한다. */
export async function fetchBook(bookId: string): Promise<Map<number, BibleVerse[]>> {
  const response = await fetch(`${BIBLE_TEXT_PATH}${bookId}.json`)
  if (!response.ok) throw new Error(`성경 본문을 불러오지 못했습니다: ${bookId}`)

  // 형식은 가져올 때와 테스트에서 bibleSchema로 검증한다.
  const { chapters, ...book } = (await response.json()) as BibleBookFile
  return new Map(
    chapters.map(({ chapter, verses }) => [
      chapter,
      verses.map((record): BibleVerse => {
        const base = { ...book, chapter, verse: record.verse, text: '', mergedInto: null }
        if ('text' in record) return { ...base, status: 'text', text: record.text }
        if ('mergedInto' in record) {
          return { ...base, status: 'merged', mergedInto: record.mergedInto }
        }
        return { ...base, status: 'omitted' }
      }),
    ]),
  )
}
