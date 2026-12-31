/** 주제 ID와 표시 이름. 찬양·성경 구절·카테고리가 모두 이 ID를 공유한다. */
export const THEME_LABELS = {
  faith: '믿음',
  hope: '소망',
  love: '사랑',
  grace: '은혜',
  gratitude: '감사',
  repentance: '회개',
  comfort: '위로',
  peace: '평안',
  devotion: '헌신',
  salvation: '구원',
  joy: '기쁨',
  perseverance: '고난과 인내',
  waiting: '기다림',
  restoration: '회복',
  lament: '절망과 탄식',
  kingdom: '하나님 나라',
} as const

export type ThemeId = keyof typeof THEME_LABELS
