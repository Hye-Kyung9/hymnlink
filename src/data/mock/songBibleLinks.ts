import type { SongBibleLink } from '@/types/song.types'

/**
 * 찬양과 성경 구절의 연결. 모두 AI가 작성했고 아직 사람이 검토하지 않았다.
 * 직접 검토한 연결만 source를 'editor'로 바꾼다.
 */
export const SONG_BIBLE_LINKS: SongBibleLink[] = [
  {
    songId: 'grace-son-kyungmin',
    bibleReferenceId: '1-corinthians-15-10',
    reason:
      '바울이 자신의 모든 것을 하나님의 은혜로 돌린 고백처럼, 이 찬양도 살아온 모든 날의 이유를 은혜에서 찾습니다.',
    source: 'ai',
  },
  {
    songId: 'grace-son-kyungmin',
    bibleReferenceId: 'psalm-103-1-5',
    reason:
      '받은 은택을 하나도 잊지 말라는 시편의 권면이, 지나온 삶을 하나씩 돌아보며 감사하는 찬양의 흐름과 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'amazing-grace',
    bibleReferenceId: 'ephesians-2-8-9',
    reason:
      '구원이 행위가 아닌 선물이라는 말씀과, 자격 없는 죄인을 살린 은혜에 놀라는 찬송의 고백이 같은 자리에 서 있습니다.',
    source: 'ai',
  },
  {
    songId: 'way-maker',
    bibleReferenceId: 'isaiah-43-19',
    reason:
      '광야에 길을 내시겠다는 이사야의 약속이, 길 없는 곳에 길을 만드시는 하나님을 부르는 찬양의 중심 고백과 맞닿아 있습니다.',
    source: 'ai',
  },
  {
    songId: 'great-is-thy-faithfulness',
    bibleReferenceId: 'lamentations-3-22-23',
    reason:
      '아침마다 새로운 긍휼과 크신 성실을 말하는 예레미야애가의 고백이 찬송의 주제와 표현에 그대로 담겨 있습니다.',
    source: 'ai',
  },
  {
    songId: 'bless-the-lord-10000-reasons',
    bibleReferenceId: 'psalm-103-1-5',
    reason:
      '자기 영혼에게 하나님을 송축하라고 말하는 시편 103편의 화법을 찬양의 후렴이 그대로 이어받습니다.',
    source: 'ai',
  },
  {
    songId: 'it-is-well',
    bibleReferenceId: 'philippians-4-6-7',
    reason:
      '이해를 뛰어넘는 평강이 마음을 지킨다는 말씀이, 큰 상실 중에도 평안하다는 이 찬송의 고백을 설명해 줍니다.',
    source: 'ai',
  },
  {
    songId: 'it-is-well',
    bibleReferenceId: 'psalm-46-1-3',
    reason:
      '바다가 뛰놀아도 두려워하지 않는다는 시편의 믿음이, 풍랑 같은 슬픔 속에서 평안을 노래하는 찬송과 통합니다.',
    source: 'ai',
  },
  {
    songId: 'in-the-wilderness',
    bibleReferenceId: 'deuteronomy-8-2',
    reason:
      '광야가 백성을 낮추고 마음을 살피신 시간이었다는 말씀이, 고난을 하나님이 다루시는 과정으로 읽는 찬양의 시선과 일치합니다.',
    source: 'ai',
  },
  {
    songId: 'everlasting-god',
    bibleReferenceId: 'isaiah-40-31',
    reason:
      '하나님을 앙망하는 자가 새 힘을 얻는다는 약속과 독수리의 비유가 찬양의 뼈대를 이룹니다.',
    source: 'ai',
  },
  {
    songId: 'gods-grace-park-jongho',
    bibleReferenceId: '1-corinthians-15-10',
    reason: "'나의 나 된 것은 하나님의 은혜'라는 바울의 고백을 바탕으로 쓰인 찬양입니다.",
    source: 'ai',
  },
  {
    songId: 'what-a-friend',
    bibleReferenceId: 'philippians-4-6-7',
    reason:
      '염려 대신 기도로 아뢰라는 바울의 권면이, 모든 근심을 기도로 가져가라는 찬송의 초대와 같습니다.',
    source: 'ai',
  },
  {
    songId: 'what-a-friend',
    bibleReferenceId: '1-peter-5-7',
    reason:
      '염려를 다 주께 맡기라는 말씀이, 짐을 대신 지시는 친구 예수님을 노래하는 이유가 됩니다.',
    source: 'ai',
  },
  {
    songId: 'as-the-deer',
    bibleReferenceId: 'psalm-42-1-2',
    reason:
      '시냇물을 찾는 사슴에 자신의 갈망을 빗댄 시편 42편 첫 구절에서 찬양의 이미지가 나왔습니다.',
    source: 'ai',
  },
  {
    songId: 'nearer-my-god',
    bibleReferenceId: 'genesis-28-11-12',
    reason: '돌을 베고 자다가 하늘에 닿은 사닥다리를 본 야곱의 이야기를 따라 쓰인 찬송입니다.',
    source: 'ai',
  },
  {
    songId: 'abide-in-me',
    bibleReferenceId: 'isaiah-43-1-2',
    reason:
      '이름을 불러 내 것이라 하시는 이사야의 음성이, 하나님이 화자가 되어 말씀하시는 찬양의 내용과 직접 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'abide-in-me',
    bibleReferenceId: 'isaiah-41-10',
    reason: '두려워 말라, 놀라지 말라, 붙들어 주겠다는 약속의 흐름이 찬양 안에 담겨 있습니다.',
    source: 'ai',
  },
  {
    songId: 'i-lay-down-everything',
    bibleReferenceId: 'psalm-62-1-2',
    reason:
      '오직 하나님만 반석이며 흔들리지 않게 하신다는 고백이, 다른 것을 내려놓고 그 사랑 위에 서겠다는 결단과 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'i-lay-down-everything',
    bibleReferenceId: 'matthew-6-33',
    reason:
      '하나님의 나라를 가장 먼저 구하라는 말씀이, 삶의 주인 자리를 하나님께 돌려드리는 찬양의 결단을 뒷받침합니다.',
    source: 'ai',
  },
  {
    songId: 'a-mighty-fortress',
    bibleReferenceId: 'psalm-46-1-3',
    reason:
      '루터가 시편 46편을 바탕으로 쓴 찬송으로, 피난처 되신 하나님이라는 고백이 중심에 있습니다.',
    source: 'ai',
  },
  {
    songId: 'place-you-called',
    bibleReferenceId: 'romans-12-1',
    reason:
      '삶 전체를 산 제사로 드리는 것이 예배라는 말씀이, 살아가는 자리마다 예배하겠다는 찬양의 고백과 같습니다.',
    source: 'ai',
  },
  {
    songId: 'blessed-be-your-name',
    bibleReferenceId: 'job-1-21',
    reason: '주시는 분도 거두시는 분도 하나님이시라는 욥의 고백이 찬양의 핵심 고백으로 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'seek-ye-first',
    bibleReferenceId: 'matthew-6-33',
    reason: '산상수훈의 이 구절에 곡을 붙인 말씀 찬양입니다.',
    source: 'ai',
  },
  {
    songId: 'my-king-my-god',
    bibleReferenceId: 'psalm-145-1-3',
    reason: '시편 145편 1절을 거의 그대로 노래하는 말씀 찬양입니다.',
    source: 'ai',
  },
  {
    songId: 'born-to-be-loved',
    bibleReferenceId: '1-john-4-9-10',
    reason:
      '우리가 사랑하기 전에 하나님이 먼저 사랑하셨다는 말씀이, 태초부터 시작된 사랑으로 서로를 축복하는 근거가 됩니다.',
    source: 'ai',
  },
  {
    songId: 'create-in-me',
    bibleReferenceId: 'psalm-51-10-12',
    reason: '다윗이 드린 회개의 기도를 그대로 노래로 옮긴 말씀 찬양입니다.',
    source: 'ai',
  },
  {
    songId: 'still-hillsong',
    bibleReferenceId: 'psalm-46-10',
    reason:
      '가만히 있어 하나님 됨을 알라는 말씀이, 폭풍 한가운데서 잠잠히 주를 바라보는 찬양의 태도와 같습니다.',
    source: 'ai',
  },
  {
    songId: 'all-in-all',
    bibleReferenceId: '2-corinthians-12-9',
    reason:
      '그리스도의 능력이 약한 데서 온전해진다는 말씀이, 나의 약함에서 주의 강함을 찾는 찬양의 고백과 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'lord-i-need-you',
    bibleReferenceId: 'john-15-4-5',
    reason:
      '예수님을 떠나서는 아무것도 할 수 없다는 말씀이, 매 순간 주님이 필요하다는 고백의 이유가 됩니다.',
    source: 'ai',
  },
  {
    songId: 'out-of-the-depths',
    bibleReferenceId: 'psalm-130-1-6',
    reason:
      '피득 선교사가 시편 130편을 우리말 운율에 맞춰 옮긴 찬송으로, 부르짖음에서 기다림으로 나아가는 흐름이 시편과 같습니다.',
    source: 'ai',
  },
  {
    songId: 'how-great-thou-art',
    bibleReferenceId: 'psalm-8-3-4',
    reason: '하늘과 달과 별을 보며 하나님께 놀라는 시편의 시선이 찬송의 첫 장면과 겹칩니다.',
    source: 'ai',
  },
  {
    songId: 'how-great-thou-art',
    bibleReferenceId: 'romans-5-8',
    reason:
      '창조의 경이를 노래하던 찬송이 죄인을 위해 아들을 내어 주신 사랑으로 나아가며 이 말씀과 만납니다.',
    source: 'ai',
  },
  {
    songId: 'trusting-heart',
    bibleReferenceId: '1-peter-5-7',
    reason: '염려를 주께 맡기라는 말씀대로 짐을 내려놓은 사람의 가벼운 걸음을 노래합니다.',
    source: 'ai',
  },
  {
    songId: 'just-as-i-am',
    bibleReferenceId: 'john-6-37',
    reason:
      '나아오는 자를 결코 내쫓지 않으신다는 약속이, 있는 모습 그대로 나아갈 수 있는 근거입니다.',
    source: 'ai',
  },
  {
    songId: 'all-the-way',
    bibleReferenceId: 'psalm-73-23-24',
    reason:
      '손을 붙들고 이끄시다가 마침내 영광으로 맞으신다는 시편의 고백이, 길 끝까지 인도를 신뢰하는 찬송의 여정과 같습니다.',
    source: 'ai',
  },
  {
    songId: 'all-the-way',
    bibleReferenceId: 'psalm-23-1-3',
    reason: '목자가 앞서 이끄신다는 시편 23편의 신뢰가 찬송 전체의 바탕을 이룹니다.',
    source: 'ai',
  },
  {
    songId: 'more-love-to-thee',
    bibleReferenceId: 'philippians-1-9',
    reason:
      '사랑이 점점 더 풍성해지기를 구하는 바울의 기도와, 더욱 사랑하기를 구하는 찬송의 기도가 같은 방향을 향합니다.',
    source: 'ai',
  },
  {
    songId: 'take-my-life',
    bibleReferenceId: 'romans-12-1',
    reason: '몸을 산 제사로 드리라는 말씀이, 삶 전체를 드리는 찬송의 고백으로 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'take-my-life',
    bibleReferenceId: 'romans-6-13',
    reason:
      '몸의 각 지체를 하나님께 드리라는 권면을, 찬송은 손과 발과 입술을 하나씩 드리는 고백으로 풀어냅니다.',
    source: 'ai',
  },
  {
    songId: 'god-will-take-care',
    bibleReferenceId: '1-peter-5-7',
    reason: '하나님이 돌보시니 염려를 맡기라는 말씀이 찬송이 반복해서 전하는 위로와 같습니다.',
    source: 'ai',
  },
  {
    songId: 'god-will-take-care',
    bibleReferenceId: 'isaiah-41-10',
    reason:
      '두려워하는 이에게 돕고 붙들겠다고 하신 약속이, 근심하는 이를 안심시키는 찬송의 음성과 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'showers-of-blessing',
    bibleReferenceId: 'ezekiel-34-26',
    reason: '때를 따라 복의 비를 내리겠다는 에스겔의 약속을 근거로 쓰인 찬송입니다.',
    source: 'ai',
  },
  {
    songId: 'showers-of-blessing',
    bibleReferenceId: 'hosea-6-1-3',
    reason:
      '땅을 적시는 늦은 비처럼 찾아오시는 하나님을 기대하는 말씀이, 단비를 구하는 찬송의 간구와 만납니다.',
    source: 'ai',
  },
  {
    songId: 'solid-rock',
    bibleReferenceId: 'matthew-7-24-25',
    reason: '비바람에도 무너지지 않는 반석 위의 집 비유가 찬송이 말하는 견고한 터와 같습니다.',
    source: 'ai',
  },
  {
    songId: 'solid-rock',
    bibleReferenceId: 'hebrews-6-19',
    reason:
      '소망을 영혼의 닻에 빗댄 말씀이, 풍랑 속에서도 흔들리지 않는 소망을 노래하는 찬송과 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'my-fathers-world',
    bibleReferenceId: 'psalm-19-1',
    reason:
      '하늘이 하나님의 영광을 전한다는 시편처럼, 찬송은 자연 만물이 창조주를 드러낸다고 노래합니다.',
    source: 'ai',
  },
  {
    songId: 'joyful-joyful',
    bibleReferenceId: 'psalm-98-4-6',
    reason:
      '온 땅이 즐거이 노래하라는 시편의 초대가, 만물과 함께 기뻐 경배하자는 찬송으로 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'i-know-whom',
    bibleReferenceId: '2-timothy-1-12',
    reason:
      '내가 믿는 분을 알고, 맡긴 것을 지키실 줄 확신한다는 바울의 고백이 찬송 후렴의 바탕입니다.',
    source: 'ai',
  },
  {
    songId: 'i-know-whom',
    bibleReferenceId: 'ephesians-2-8-9',
    reason: '자격 없이 받은 은혜 앞의 놀라움이, 구원은 하나님의 선물이라는 말씀과 이어집니다.',
    source: 'ai',
  },
  {
    songId: 'have-thine-own-way',
    bibleReferenceId: 'isaiah-64-8',
    reason: '우리는 진흙이요 주는 토기장이라는 고백이 찬송의 중심 비유입니다.',
    source: 'ai',
  },
  {
    songId: 'glorious-things',
    bibleReferenceId: 'psalm-87-1-3',
    reason: '하나님의 성을 가리켜 영광스럽다 말한다는 시편 87편의 표현에서 찬송이 시작됩니다.',
    source: 'ai',
  },
  {
    songId: 'jesus-shall-reign',
    bibleReferenceId: 'psalm-72-17',
    reason:
      '와츠가 시편 72편을 그리스도의 통치로 풀어 쓴 찬송으로, 해처럼 영구한 왕의 이름이 그 바탕입니다.',
    source: 'ai',
  },
  {
    songId: 'like-a-shepherd',
    bibleReferenceId: 'john-10-11',
    reason:
      '양을 위해 목숨을 버리는 선한 목자라는 예수님의 자기소개가 찬송이 부르는 이름과 같습니다.',
    source: 'ai',
  },
  {
    songId: 'like-a-shepherd',
    bibleReferenceId: 'psalm-23-1-3',
    reason: '푸른 초장으로 인도하는 목자의 모습이 찬송이 구하는 돌봄과 겹칩니다.',
    source: 'ai',
  },
]
