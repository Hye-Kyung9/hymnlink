import type { QuotedVerse } from '@/data/bible/verseIndex'
import { bibleTextRepository } from '@/data/repositories/bibleTextRepository'
import type { ParsedReference } from '@/services/bible/bibleReferenceParser'
import { findCitations } from '@/services/youtube/citationFinder'
import type { BibleVerse } from '@/types/bible.types'
import type { YoutubeVideoDetail } from '@/types/youtube.types'
import { formatChapter, formatReference } from '@/utils/formatReference'
import { toSearchText } from '@/utils/searchText'

/** 쇼츠와 예배 실황, 연속 듣기를 빼고 한 곡 길이만 남긴다. */
const MIN_SONG_SECONDS = 90
const MAX_SONG_SECONDS = 10 * 60
const MAX_LINKS = 3
/** 구절이 적혀 있지 않으면, 짧은 표현 하나가 우연히 겹친 것만으로는 잇지 않는다. */
const MIN_QUOTES_WITHOUT_CITATION = 2

/** 찬양이 아니거나 듣고 부르기 어려운 영상의 제목에 나오는 말 */
const NON_SONG_TITLE =
  /설교|낭독|암송|기도문|목사|묵상|성경\s*읽기|드라마\s*바이블|통독|요약|강해|강의|큐티|간증|오디오\s*성경|연속\s*듣기|전곡\s*듣기|\d+\s*시간|\d+\s*분|동화|교육|의미|ppt|반주|악보|코드|\bMR\b|\binst\b|instrumental|karaoke|sermon|devotional|tutorial|\bQT\b|#?shorts/i

export interface VerseRange {
  bookId: string
  chapter: number
  verseStart: number
  verseEnd: number
}

/** 영상과 말씀을 이은 근거. 사람이 검토하지 않은 비교 결과다. */
export interface VideoVerseLink {
  label: string
  bookId: string
  chapter: number
  /** 화면에 보여 줄 본문. 장만 적혀 있고 겹치는 표현이 없으면 비어 있다. */
  verses: BibleVerse[]
  /** citation: 영상에 구절이 적혀 있음, quote: 말씀과 같은 표현이 있음 */
  basis: 'citation' | 'quote'
  /** 말씀과 같은 표현. 성경 본문의 표기로 적는다. */
  phrases: string[]
}

export function isSongVideo({ title, durationSeconds }: YoutubeVideoDetail) {
  return (
    durationSeconds >= MIN_SONG_SECONDS &&
    durationSeconds <= MAX_SONG_SECONDS &&
    !NON_SONG_TITLE.test(title.normalize('NFC'))
  )
}

function isInRange(verse: BibleVerse, range: VerseRange) {
  return (
    verse.bookId === range.bookId &&
    verse.chapter === range.chapter &&
    verse.verse >= range.verseStart &&
    verse.verse <= range.verseEnd
  )
}

function toRange({ book, chapter, verses }: ParsedReference): VerseRange {
  return {
    bookId: book.id,
    chapter: chapter ?? 0,
    verseStart: verses?.start ?? 1,
    verseEnd: verses?.end ?? Infinity,
  }
}

function overlaps(a: VerseRange, b: VerseRange) {
  return (
    a.bookId === b.bookId &&
    a.chapter === b.chapter &&
    a.verseStart <= b.verseEnd &&
    a.verseEnd >= b.verseStart
  )
}

function contains(outer: VerseRange, inner: VerseRange) {
  return (
    overlaps(outer, inner) &&
    outer.verseStart <= inner.verseStart &&
    outer.verseEnd >= inner.verseEnd
  )
}

/** 같은 장이 여러 번 적혀 있으면 절까지 적은 것 중 가장 넓은 범위만 남긴다. */
function removeRedundant(citations: ParsedReference[]) {
  const ranges = citations.map(toRange)
  return citations.filter((citation, index) => {
    const range = toRange(citation)
    return !citations.some((other, otherIndex) => {
      const otherRange = ranges[otherIndex]
      if (otherIndex === index || !otherRange || !other.verses) return false
      if (!citation.verses) return overlaps(range, otherRange)
      return contains(otherRange, range)
    })
  })
}

async function toCitationLink(
  citation: ParsedReference,
  quoted: QuotedVerse[],
): Promise<VideoVerseLink | null> {
  const { book, verses } = citation
  const range = toRange(citation)
  const { chapter } = range
  const quotes = quoted.filter(({ verse }) => isInRange(verse, range))
  const link = {
    bookId: book.id,
    chapter,
    basis: 'citation' as const,
    phrases: quotes.map(({ phrase }) => phrase),
  }
  if (!verses) {
    return {
      ...link,
      label: formatChapter(book.name, chapter),
      verses: quotes.map(({ verse }) => verse).toSorted((a, b) => a.verse - b.verse),
    }
  }

  const chapterVerses = await bibleTextRepository.findChapter(book.id, chapter)
  // 없는 절이 적혀 있으면 구절 표기가 아니거나 잘못 적은 것이다.
  if (verses.start > chapterVerses.length) return null
  return {
    ...link,
    label: formatReference({
      bookName: book.name,
      chapter,
      verseStart: verses.start,
      verseEnd: Math.min(verses.end, chapterVerses.length),
    }),
    verses: chapterVerses.filter((verse) => isInRange(verse, range)),
  }
}

/** 이어진 절에서 옮긴 표현은 한 구절로 묶는다. */
function toQuoteLinks(quoted: QuotedVerse[], title: string): VideoVerseLink[] {
  const groups: QuotedVerse[][] = []
  for (const item of quoted.toSorted((a, b) => a.verse.verse - b.verse.verse)) {
    const group = groups.find((items) => {
      const last = items.at(-1)?.verse
      return (
        last?.bookId === item.verse.bookId &&
        last.chapter === item.verse.chapter &&
        last.verse + 1 === item.verse.verse
      )
    })
    if (group) group.push(item)
    else groups.push([item])
  }

  const titleText = toSearchText(title)
  const countQuotes = (group: QuotedVerse[]) =>
    group.reduce((total, { quoteCount }) => total + quoteCount, 0)
  return groups
    .filter(
      (group) =>
        countQuotes(group) >= MIN_QUOTES_WITHOUT_CITATION ||
        group.some(({ phrase }) => titleText.includes(toSearchText(phrase))),
    )
    .toSorted((a, b) => countQuotes(b) - countQuotes(a))
    .flatMap((group) => {
      const [first, last] = [group[0]?.verse, group.at(-1)?.verse]
      if (!first || !last) return []
      const { bookId, bookName, chapter } = first
      return {
        label: formatReference({
          bookName,
          chapter,
          verseStart: first.verse,
          verseEnd: last.verse,
        }),
        bookId,
        chapter,
        verses: group.map(({ verse }) => verse),
        basis: 'quote' as const,
        phrases: group.map(({ phrase }) => phrase),
      }
    })
}

/**
 * 영상 제목과 설명에 적힌 구절, 말씀과 같은 표현을 찾아 말씀과 잇는다. 근거가 없으면 빈 배열이다.
 * range가 있으면 그 범위와 겹치는 말씀만 찾는다.
 */
export async function findVideoVerseLinks(
  { title, description }: Pick<YoutubeVideoDetail, 'title' | 'description'>,
  range: VerseRange | null = null,
): Promise<VideoVerseLink[]> {
  const text = `${title}\n${description}`.normalize('NFC')
  const quoted = (await bibleTextRepository.findQuotedVerses(text)).filter(
    ({ verse }) => !range || isInRange(verse, range),
  )

  const citations = removeRedundant(findCitations(text)).filter(
    (citation) => !range || overlaps(toRange(citation), range),
  )
  const cited = (
    await Promise.all(citations.map((citation) => toCitationLink(citation, quoted)))
  ).filter((link) => link !== null)

  // 구절이 적혀 있으면 그 구절이 가장 분명한 근거이므로 비슷한 표현의 다른 절은 더하지 않는다.
  return (cited.length > 0 ? cited : toQuoteLinks(quoted, title)).slice(0, MAX_LINKS)
}
