import type { PreparationTextField } from '@/types/preparation.types'

export const PREPARATION_STEPS = [
  { id: 'info', number: 1, title: '예배 기본 정보' },
  { id: 'word', number: 2, title: '말씀 읽기' },
  { id: 'meditation', number: 3, title: '말씀 묵상' },
  { id: 'songs', number: 4, title: '찬양 탐색' },
  { id: 'setlist', number: 5, title: '콘티 구성' },
] as const

export type PreparationStepId = (typeof PREPARATION_STEPS)[number]['id']

export interface PreparationField {
  name: PreparationTextField
  label: string
  placeholder: string
  guide?: string
  isSpacious?: boolean
}

export const MEDITATION_FIELDS: PreparationField[] = [
  {
    name: 'observation',
    label: '본문에서 발견한 것',
    placeholder: '본문을 읽으며 마음에 남은 내용을 적어 보세요',
    guide: '본문을 읽으며 어떤 부분이 마음에 남았나요?',
  },
  {
    name: 'strikingVerses',
    label: '마음에 남은 구절',
    placeholder: '마음에 남은 구절과 그 이유',
  },
  {
    name: 'meditation',
    label: '말씀을 읽으며 묵상한 내용',
    placeholder: '말씀 앞에 머물며 떠오른 생각',
    guide: '이 말씀을 통해 새롭게 발견한 것은 무엇인가요?',
  },
  {
    name: 'receivedHeart',
    label: '하나님께서 주시는 마음',
    placeholder: '형식이나 분량은 생각하지 말고, 받은 마음을 그대로 적어 보세요',
    isSpacious: true,
  },
  {
    name: 'desiredMessage',
    label: '이번 예배를 통해 나누고 싶은 메시지',
    placeholder: '회중과 함께 나누고 싶은 한 가지',
  },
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
]

/** 예전에 쓴 묵상이나 예배 방향에만 있을 수 있는 글. 내용이 있을 때만 보여 준다. */
export const LEGACY_MEDITATION_FIELDS: PreparationField[] = [
  { name: 'receivedWord', label: '전달받은 말씀', placeholder: '' },
  { name: 'keyPoints', label: '본문의 핵심 내용', placeholder: '' },
  { name: 'repeatedWords', label: '반복되는 표현과 중요한 단어', placeholder: '' },
  { name: 'background', label: '본문의 배경', placeholder: '' },
  { name: 'insight', label: '깨달은 점', placeholder: '' },
  { name: 'application', label: '지금 우리의 상황과 이어지는 점', placeholder: '' },
  { name: 'sharedWord', label: '함께 붙들 말씀', placeholder: '' },
  { name: 'coreTheme', label: '예배 핵심 주제', placeholder: '' },
  { name: 'coreMessage', label: '예배의 핵심 메시지', placeholder: '' },
  { name: 'worshipDirection', label: '예배 분위기 및 흐름', placeholder: '' },
  { name: 'reminders', label: '예배를 준비하며 기억할 사항', placeholder: '' },
]
