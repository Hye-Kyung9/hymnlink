import { describe, expect, it } from 'vitest'

import { SONGS } from '@/data/mock/songs'
import { classifyVersion, isVersionOfSong } from '@/services/recording/songVersionMatcher'

function matches(songId: string, title: string, description = '', artistId?: string) {
  const song = SONGS.find(({ id }) => id === songId)
  if (!song) throw new Error(songId)
  return isVersionOfSong(song, { title, description }, artistId)
}

describe('isVersionOfSong', () => {
  it('우리말 제목과 영문 제목으로 같은 곡을 찾는다', () => {
    expect(matches('way-maker', 'Way Maker - 팀 이름 | Moment')).toBe(true)
    expect(matches('way-maker', '큰 길을 만드시는 주 - 마커스워십')).toBe(true)
    expect(matches('blessed-be-your-name', '[화요모임] 주 이름 찬양 BLESSED BE YOUR NAME')).toBe(
      true,
    )
  })

  it('제목이 같아도 다른 곡이면 잇지 않는다', () => {
    expect(matches('amazing-grace', 'Broken Vessels (Amazing Grace) - Hillsong')).toBe(false)
    expect(matches('just-as-i-am', '내 모습 이대로 | Just As I Am')).toBe(false)
    expect(matches('my-fathers-world', '참 아름다워라 (How Beautiful)')).toBe(false)
    expect(matches('it-is-well', 'It Is Well', '', 'bethel')).toBe(false)
    expect(matches('great-is-thy-faithfulness', '오 신실하신 주', '하나님 한 번도 나를')).toBe(
      false,
    )
  })

  it('흔한 제목은 만든 사람이 적혀 있을 때만 잇는다', () => {
    expect(matches('grace-son-kyungmin', '은혜 | 예배 실황')).toBe(false)
    expect(matches('grace-son-kyungmin', '은혜 | 예배 실황', '작사/작곡 손경민')).toBe(true)
  })

  it('해시태그에만 제목이 있거나 부른 영상이 아니면 뺀다', () => {
    expect(matches('way-maker', '예배 뒷이야기 #waymaker #worship')).toBe(false)
    expect(matches('way-maker', 'Way Maker Tutorial')).toBe(false)
  })
})

describe('classifyVersion', () => {
  it('제목에 적힌 말로 종류를 나눈다', () => {
    expect(classifyVersion('곡 (Live)', false).versionType).toBe('live')
    expect(classifyVersion('곡 𝑳𝒊𝒗𝒆 𝑪𝒍𝒊𝒑', false).versionType).toBe('live')
    expect(classifyVersion('곡 | Acoustic Ver.', false).versionType).toBe('acoustic')
    expect(classifyVersion('곡 (New편곡)', false).versionType).toBe('arrangement')
    expect(classifyVersion('곡 (Drums / 홍길동 연주)', false)).toMatchObject({
      versionType: 'instrumental',
      videoType: 'instrument',
    })
  })

  it('따로 적힌 말이 없으면 원곡 아티스트인지로 원곡과 커버를 나눈다', () => {
    expect(classifyVersion('곡', true).versionType).toBe('original')
    expect(classifyVersion('곡 (Official Lyrics)', false)).toMatchObject({
      versionType: 'cover',
      videoType: 'lyric',
    })
    expect(classifyVersion('03 곡 / 04 다른 곡', false).isMedley).toBe(true)
  })
})
