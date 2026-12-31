import type { DevotionTextField } from '@/types/devotion.types'

export interface DevotionField {
  name: DevotionTextField
  label: string
  placeholder: string
}

export interface DevotionSection {
  id: string
  title: string
  guide: string
  fields: DevotionField[]
}

/** 묵상 노트의 순서와 안내 글. 목록의 미리보기도 이 순서로 고른다. */
export const DEVOTION_SECTIONS: DevotionSection[] = [
  {
    id: 'received-word',
    title: '전달받은 말씀',
    guide: '목사님이나 예배 담당자에게 받은 말씀이 있다면 적어 두세요.',
    fields: [
      {
        name: 'receivedWord',
        label: '전달받은 말씀',
        placeholder: '이번 예배의 본문, 설교 제목, 함께 전해 주신 이야기',
      },
    ],
  },
  {
    id: 'observation',
    title: '본문을 읽으며 발견한 것',
    guide: '본문을 읽으며 어떤 부분이 마음에 남았나요?',
    fields: [
      {
        name: 'keyPoints',
        label: '본문의 핵심 내용',
        placeholder: '본문이 전하는 이야기를 나의 말로 정리해 보세요',
      },
      {
        name: 'repeatedWords',
        label: '반복되는 표현과 중요한 단어',
        placeholder: '여러 번 나오거나 눈길이 머문 단어',
      },
      {
        name: 'strikingVerses',
        label: '인상 깊은 구절',
        placeholder: '마음에 남은 구절과 그 이유',
      },
      {
        name: 'background',
        label: '본문의 배경',
        placeholder: '누가 누구에게, 어떤 상황에서 전한 말씀인가요?',
      },
    ],
  },
  {
    id: 'meditation',
    title: '말씀 묵상',
    guide: '이 말씀을 통해 새롭게 발견한 것은 무엇인가요?',
    fields: [
      { name: 'meditation', label: '묵상', placeholder: '말씀 앞에 머물며 떠오른 생각' },
      {
        name: 'insight',
        label: '깨달은 점',
        placeholder: '새롭게 알게 되었거나 다시 붙들게 된 것',
      },
      {
        name: 'application',
        label: '지금 우리의 상황과 이어지는 점',
        placeholder: '나와 공동체의 요즘 모습에 비추어 보세요',
      },
    ],
  },
  {
    id: 'received-heart',
    title: '하나님께서 주시는 마음',
    guide: '형식이나 분량은 생각하지 말고, 받은 마음을 그대로 적어 보세요.',
    fields: [
      {
        name: 'receivedHeart',
        label: '하나님께서 주시는 마음',
        placeholder: '이곳에 자유롭게 적어 보세요',
      },
    ],
  },
  {
    id: 'worship-direction',
    title: '예배의 방향',
    guide: '이번 예배에서 함께 나누고 싶은 메시지는 무엇인가요?',
    fields: [
      { name: 'coreMessage', label: '핵심 메시지', placeholder: '한두 문장으로 적어 보세요' },
      {
        name: 'sharedWord',
        label: '함께 붙들 말씀',
        placeholder: '회중과 함께 기억하고 싶은 구절이나 문장',
      },
      {
        name: 'worshipDirection',
        label: '예배의 흐름과 분위기',
        placeholder: '예: 잔잔한 고백으로 시작해 감사의 찬양으로',
      },
    ],
  },
  {
    id: 'prayer',
    title: '기도 제목',
    guide: '예배를 준비하며 함께 기도할 내용을 남겨 두세요.',
    fields: [
      {
        name: 'worshipPrayer',
        label: '예배를 위한 기도',
        placeholder: '예배와 섬기는 이들을 위한 기도',
      },
      {
        name: 'intercession',
        label: '중보 기도 제목',
        placeholder: '함께 기억하고 기도할 사람과 일',
      },
    ],
  },
]

export const DEVOTION_TEXT_FIELDS = DEVOTION_SECTIONS.flatMap(({ fields }) =>
  fields.map(({ name }) => name),
)
