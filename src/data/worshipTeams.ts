import type { WorshipTeamRecord } from '@/types/worshipTeam.types'

/**
 * 워십팀과 공식 YouTube 채널. 팀을 추가하거나 채널을 바꿀 때는 이 파일만 고친다.
 * 확인하지 못한 채널은 추측하지 않고 channel을 null로 둔다. 확인 방법은 docs/youtube.md에 있다.
 */
export const WORSHIP_TEAMS: WorshipTeamRecord[] = [
  {
    id: 'welove',
    name: 'WELOVE',
    englishName: null,
    channel: {
      id: 'UCP7ZxuXP4w6TODC_np5Q_IA',
      officialUrl: 'https://www.youtube.com/@WELOVECREATIVETEAM',
      evidence: 'youtube_verified',
    },
  },
  {
    id: 'markers',
    name: '마커스워십',
    englishName: 'Markers Worship',
    channel: {
      id: 'UCrnxDS-QclED-ej-MFxr8tA',
      officialUrl: 'https://www.youtube.com/@MarkersWorship',
      evidence: 'official_site',
    },
  },
  {
    id: 'anointing',
    name: '어노인팅',
    englishName: 'Anointing',
    channel: {
      id: 'UCqZ6R9Js2HG-6ZNP71soeUg',
      officialUrl: 'https://www.youtube.com/@anointingworship',
      evidence: 'official_site',
    },
  },
  {
    id: 'jus',
    name: '제이어스',
    englishName: 'J-US',
    channel: {
      id: 'UCvD9bnpjlzv2gVA_cQ1ESNg',
      officialUrl: 'https://www.youtube.com/@JUSministry',
      evidence: 'youtube_verified',
    },
  },
  {
    id: 'ywam-korea',
    name: '예수전도단',
    englishName: 'YWAM Korea',
    channel: {
      id: 'UCn5qdSP9lz6BIl4bPwM41qg',
      officialUrl: 'https://www.youtube.com/@ywamworshipkorea',
      evidence: 'official_site',
    },
  },
  {
    id: 'isaiah6tyone',
    name: '아이자야씩스티원',
    englishName: 'Isaiah6tyOne',
    channel: {
      id: 'UCCJMY5J7tSmopE6kuRNs1Zw',
      officialUrl: 'https://www.youtube.com/@i6tyone',
      evidence: 'official_site',
    },
  },
  {
    id: 'elevation',
    name: 'Elevation Worship',
    englishName: null,
    channel: {
      id: 'UCSf-NCzjwcnXErUBW_qeFvA',
      officialUrl: 'https://www.youtube.com/@elevationworship',
      evidence: 'official_site',
    },
  },
  {
    id: 'bethel',
    name: 'Bethel Music',
    englishName: null,
    channel: {
      id: 'UCbertc-gMbkkHuSmg0qwnxw',
      officialUrl: 'https://www.youtube.com/@BethelMusic',
      evidence: 'official_site',
    },
  },
  {
    id: 'hillsong',
    name: 'Hillsong Worship',
    englishName: null,
    channel: {
      id: 'UC4q12NoPNySbVqwpw4iO5Vg',
      officialUrl: 'https://www.youtube.com/@hillsongworship',
      evidence: 'official_site',
    },
  },
]
