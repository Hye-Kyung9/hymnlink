import { MATCH_RULES } from '@/data/recordings/matchRules'
import type { RecordingVideoType, VersionType } from '@/types/recording.types'
import type { SongRecord } from '@/types/song.types'
import type { YoutubeVideo } from '@/types/youtube.types'
import { normalizeText } from '@/utils/normalizeText'

/** 이보다 짧은 제목은 다른 말의 일부로 나오기 쉬워, 제목이 나뉜 자리와 똑같을 때만 인정한다. */
const MIN_PARTIAL_TITLE_LENGTH = 6
const TITLE_SEPARATORS =
  /[|｜/()[\]<>{}「」『』【】:~·,_+&"“”‘’ㅣ│•#]|\s[-–—]\s|\s[lI]\s|^\s*\d+(?:-\d+)?[.\s]/

/** 부른 영상이 아니거나 곡 전체가 아닌 영상 */
const NOT_A_VERSION =
  /★\s*MR|\bMR\b|미리\s*듣기|\d+초|#shorts|^\s*#|reprise|tutorial|teaser|티저|preview|새노래\s*배우기|초등학생|chord|악보|간증|설교|out now|pre-?save|releasing/i
const INSTRUMENT =
  /연주|\binst\b|instrumental|\b(?:drums?|piano|bass|guitar|(?:aux )?keys)\b\.?\s*[/|]?/i
const ACOUSTIC = /acoustic|어쿠스틱/i
const ARRANGEMENT = /편곡|arrange|\bver\b\.?|version/i
const LIVE = /\blive\b|현장|실황|라이브|\bDVD\b|open worship|conf(?:erence|\.)/i
const LYRIC = /lyric|가사/i
/** 'A + B', 'A & B', '03 A / 04 B'처럼 여러 곡이 든 제목 */
const MEDLEY = /\s?\+\s?|&|메들리|medley|\d+[._\s].+\/\s*\d+[._\s]/i

type VideoText = Pick<YoutubeVideo, 'title' | 'description'>

/** 영상이 이 찬양을 부른 것인지 제목과 설명으로 판단한다. 근거가 모자라면 아니라고 본다. */
export function isVersionOfSong(
  song: Pick<SongRecord, 'id' | 'title' | 'alternateTitles'>,
  { title, description }: VideoText,
  artistId: string | null = null,
): boolean {
  if (NOT_A_VERSION.test(title)) return false

  const rule = MATCH_RULES[song.id] ?? {}
  if (artistId && rule.excludeArtistIds?.includes(artistId)) return false

  const names = [song.title, ...song.alternateTitles, ...(rule.titles ?? [])].map(normalizeText)
  // 해시태그는 곡과 상관없이 붙는 일이 많다.
  const songTitle = title.normalize('NFC').replace(/#[^\s#]+/g, ' ')
  const titleText = normalizeText(songTitle)
  const parts = new Set(songTitle.split(TITLE_SEPARATORS).map(normalizeText))
  const hasName = names.some(
    (name) =>
      parts.has(name) || (name.length >= MIN_PARTIAL_TITLE_LENGTH && titleText.includes(name)),
  )
  if (!hasName) return false

  const text = titleText + normalizeText(description)
  const includesText = (value: string) => text.includes(normalizeText(value))
  if (rule.excludeAny?.some(includesText)) return false
  return rule.requireAny ? rule.requireAny.some(includesText) : true
}

export interface VersionTraits {
  versionType: VersionType
  videoType: RecordingVideoType
  isMedley: boolean
}

/**
 * 제목에 적힌 말로 버전의 종류를 나눈다.
 * 원곡과 커버는 제목이 아니라, 부른 아티스트가 원곡 아티스트인지로 정한다.
 */
export function classifyVersion(rawTitle: string, isOriginalArtist: boolean): VersionTraits {
  // 𝑳𝒊𝒗𝒆처럼 꾸민 글자도 읽는다.
  const title = rawTitle.normalize('NFKC')
  const isMedley = MEDLEY.test(title)
  if (INSTRUMENT.test(title)) {
    return { versionType: 'instrumental', videoType: 'instrument', isMedley }
  }
  const videoType = LYRIC.test(title) ? 'lyric' : 'performance'
  if (ACOUSTIC.test(title)) return { versionType: 'acoustic', videoType, isMedley }
  if (LIVE.test(title)) return { versionType: 'live', videoType, isMedley }
  if (isOriginalArtist) return { versionType: 'original', videoType, isMedley }
  if (ARRANGEMENT.test(title)) return { versionType: 'arrangement', videoType, isMedley }
  return { versionType: 'cover', videoType, isMedley }
}
