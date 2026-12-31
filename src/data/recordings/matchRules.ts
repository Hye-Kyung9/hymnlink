/**
 * 제목만으로는 다른 곡과 헷갈리는 찬양의 구분 규칙. 공식 채널의 제목과 설명을 대조해 정했다.
 * 비교할 때는 띄어쓰기, 문장부호, 대소문자를 무시한다.
 */
export interface MatchRule {
  /** 영상 제목에 쓰이는 다른 표기 */
  titles?: string[]
  /** 이 중 하나가 제목이나 설명에 있어야 같은 곡으로 본다. */
  requireAny?: string[]
  /** 하나라도 제목이나 설명에 있으면 다른 곡이다. */
  excludeAny?: string[]
  /** 이 아티스트가 부른 같은 제목의 곡은 다른 곡이다. */
  excludeArtistIds?: string[]
}

export const MATCH_RULES: Record<string, MatchRule> = {
  // 제목이 짧아 같은 이름의 곡이 많다.
  'grace-son-kyungmin': { requireAny: ['손경민'] },
  'gods-grace-park-jongho': { requireAny: ['신상우', '박종호'] },
  'still-hillsong': {
    titles: ['주 품에'],
    requireAny: ['hillsong', '주품에 still', 'reuben morgan'],
  },
  'amazing-grace': {
    titles: ['나같은 죄인 살리신'],
    excludeAny: [
      'this is amazing grace',
      'what an amazing grace',
      '놀라우신 은혜',
      'broken vessels',
    ],
  },
  // '오 신실하신 주 (하나님 한 번도 나를)'은 같은 제목의 다른 곡이다.
  'great-is-thy-faithfulness': {
    requireAny: ['great is thy faithfulness', 'chisholm'],
    excludeAny: ['하나님 한 번도 나를'],
  },
  // Bethel Music의 It Is Well은 크리스틴 디마르코가 쓴 다른 곡이다.
  'it-is-well': { titles: ['It Is Well'], excludeArtistIds: ['bethel'] },
  // 어노인팅의 '참 아름다워라 (How Beautiful)'은 전은주가 쓴 다른 곡이다.
  'my-fathers-world': { excludeAny: ['how beautiful', '전은주'] },
  // '목마른 사슴이'는 천관웅이 쓴 다른 곡이다.
  'as-the-deer': { excludeAny: ['목마른 사슴이'] },
  // '내 모습 이대로 (Just As I Am)'은 영문 제목만 같은 다른 곡이다.
  'just-as-i-am': { excludeAny: ['내 모습 이대로'] },
  'way-maker': { titles: ['큰 길을 만드시는 주'], excludeAny: ['let the waymaker through'] },
}
