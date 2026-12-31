import { describe, expect, it } from 'vitest'

import { THEME_LABELS } from '@/constants/themes'
import { CATEGORIES } from '@/data/mock/categories'
import { DAILY_PASSAGE_IDS } from '@/data/mock/dailyPassages'
import { PASSAGE_METADATA } from '@/data/mock/passageMetadata'
import { SONG_BIBLE_LINKS } from '@/data/mock/songBibleLinks'
import { SONGS } from '@/data/mock/songs'
import { ARTISTS } from '@/data/artists'
import collected from '@/data/recordings/collected.json'
import { MATCH_RULES } from '@/data/recordings/matchRules'
import { VIDEO_REVIEWS } from '@/data/recordings/reviews'
import { WORSHIP_TEAMS } from '@/data/worshipTeams'

const songIds = new Set(SONGS.map(({ id }) => id))
const referenceIds = new Set(PASSAGE_METADATA.map(({ id }) => id))
const linkedReferenceIds = new Set(SONG_BIBLE_LINKS.map((link) => link.bibleReferenceId))

describe('mock 데이터', () => {
  it('MVP 최소 수량을 충족한다', () => {
    expect(SONGS.length).toBeGreaterThanOrEqual(30)
    expect(PASSAGE_METADATA.length).toBeGreaterThanOrEqual(30)
    expect(CATEGORIES.map(({ id }) => id).toSorted()).toEqual(Object.keys(THEME_LABELS).toSorted())
  })

  it('id가 중복되지 않는다', () => {
    expect(songIds.size).toBe(SONGS.length)
    expect(referenceIds.size).toBe(PASSAGE_METADATA.length)
  })

  it('모든 연결이 실제 찬양과 구절을 가리킨다', () => {
    const broken = SONG_BIBLE_LINKS.filter(
      (link) => !songIds.has(link.songId) || !referenceIds.has(link.bibleReferenceId),
    )
    expect(broken).toEqual([])
  })

  it('모든 찬양에 근거 있는 말씀 연결이 있다', () => {
    const linkedSongIds = new Set(SONG_BIBLE_LINKS.map(({ songId }) => songId))
    expect(SONGS.filter(({ id }) => !linkedSongIds.has(id))).toEqual([])
    expect(SONG_BIBLE_LINKS.filter(({ reason }) => reason.length < 20)).toEqual([])
  })

  it('카테고리마다 찬양이 2곡 이상 있고 관련 구절이 존재한다', () => {
    for (const { id, relatedBibleReferenceIds } of CATEGORIES) {
      expect(SONGS.filter(({ themes }) => themes.includes(id)).length, id).toBeGreaterThanOrEqual(2)
      expect(relatedBibleReferenceIds.filter((refId) => !referenceIds.has(refId))).toEqual([])
    }
  })

  it('오늘의 말씀에는 항상 연결된 찬양이 있다', () => {
    expect(DAILY_PASSAGE_IDS.filter((id) => !linkedReferenceIds.has(id))).toEqual([])
  })
})

describe('YouTube 데이터', () => {
  it('영상 id의 형태가 맞고 한 영상은 한 찬양에만 연결된다', () => {
    const videoIds = SONGS.flatMap(({ youtubeVideoId }) => youtubeVideoId ?? [])
    expect(videoIds.filter((id) => !/^[\w-]{11}$/.test(id))).toEqual([])
    expect(new Set(videoIds).size).toBe(videoIds.length)
  })

  it('이용 권한을 확인하지 않은 가사를 가진 것으로 표시하지 않는다', () => {
    const invalid = SONGS.filter(
      ({ lyricsStatus, lyricsSource, lyricsPermissionStatus }) =>
        lyricsStatus === 'available' &&
        (!lyricsSource || !['licensed', 'public_domain'].includes(lyricsPermissionStatus)),
    )
    expect(invalid).toEqual([])
  })

  it('워십팀 채널은 형태가 맞고 겹치지 않는다', () => {
    const channels = WORSHIP_TEAMS.flatMap(({ channel }) => channel ?? [])
    expect(channels.filter(({ id }) => !/^UC[\w-]{22}$/.test(id))).toEqual([])
    expect(new Set(channels.map(({ id }) => id)).size).toBe(channels.length)
    expect(new Set(WORSHIP_TEAMS.map(({ id }) => id)).size).toBe(WORSHIP_TEAMS.length)
  })
})

describe('아티스트와 버전 데이터', () => {
  const artistIds = [...ARTISTS, ...WORSHIP_TEAMS].map(({ id }) => id)

  it('아티스트 id가 겹치지 않고 모든 찬양의 원곡 아티스트가 등록되어 있다', () => {
    expect(new Set(artistIds).size).toBe(artistIds.length)
    expect(SONGS.filter(({ originalArtistId }) => !artistIds.includes(originalArtistId))).toEqual(
      [],
    )
  })

  it('모은 영상은 등록된 찬양과 채널이 확인된 아티스트를 가리키고 겹치지 않는다', () => {
    const channelArtistIds = new Set(
      WORSHIP_TEAMS.flatMap(({ id, channel }) => (channel ? id : [])),
    )
    const broken = collected.filter(
      ({ songId, artistId, videoId }) =>
        !songIds.has(songId) || !channelArtistIds.has(artistId) || !/^[\w-]{11}$/.test(videoId),
    )
    expect(broken).toEqual([])
    const keys = collected.map(({ songId, videoId }) => `${songId}/${videoId}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('YouTube 정책상 보관할 수 없는 정보를 적어 두지 않는다', () => {
    const allowed = 'addedAt artistId isMedley songId versionType videoId videoType'.split(' ')
    expect(
      collected.filter((video) => Object.keys(video).toSorted().join() !== allowed.join()),
    ).toEqual([])
  })

  it('구분 규칙과 확인 결과가 등록된 찬양을 가리킨다', () => {
    const ids = [
      ...Object.keys(MATCH_RULES),
      ...Object.keys(VIDEO_REVIEWS).map((key) => key.split('/')[0]),
    ]
    expect(ids.filter((id) => !songIds.has(id ?? ''))).toEqual([])
  })
})
