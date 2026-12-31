import type { Testament } from '@/types/bible.types'

export interface BibleBook {
  /** USFM 표준 책 코드. 데이터 파일 이름과 주소에도 쓴다. */
  id: string
  name: string
  testament: Testament
  /** 약칭. 숫자가 뒤따를 때만 성경 책으로 해석한다. (예: 시 23:1) */
  aliases: string[]
  chapterCount: number
}

/** 배열 순서가 곧 성경의 순서다. */
export const BIBLE_BOOKS: BibleBook[] = [
  { id: 'GEN', name: '창세기', testament: 'OT', aliases: ['창'], chapterCount: 50 },
  { id: 'EXO', name: '출애굽기', testament: 'OT', aliases: ['출'], chapterCount: 40 },
  { id: 'LEV', name: '레위기', testament: 'OT', aliases: ['레'], chapterCount: 27 },
  { id: 'NUM', name: '민수기', testament: 'OT', aliases: ['민'], chapterCount: 36 },
  { id: 'DEU', name: '신명기', testament: 'OT', aliases: ['신'], chapterCount: 34 },
  { id: 'JOS', name: '여호수아', testament: 'OT', aliases: ['수'], chapterCount: 24 },
  { id: 'JDG', name: '사사기', testament: 'OT', aliases: ['삿'], chapterCount: 21 },
  { id: 'RUT', name: '룻기', testament: 'OT', aliases: ['룻'], chapterCount: 4 },
  { id: '1SA', name: '사무엘상', testament: 'OT', aliases: ['삼상'], chapterCount: 31 },
  { id: '2SA', name: '사무엘하', testament: 'OT', aliases: ['삼하'], chapterCount: 24 },
  { id: '1KI', name: '열왕기상', testament: 'OT', aliases: ['왕상'], chapterCount: 22 },
  { id: '2KI', name: '열왕기하', testament: 'OT', aliases: ['왕하'], chapterCount: 25 },
  { id: '1CH', name: '역대상', testament: 'OT', aliases: ['대상'], chapterCount: 29 },
  { id: '2CH', name: '역대하', testament: 'OT', aliases: ['대하'], chapterCount: 36 },
  { id: 'EZR', name: '에스라', testament: 'OT', aliases: ['스'], chapterCount: 10 },
  { id: 'NEH', name: '느헤미야', testament: 'OT', aliases: ['느'], chapterCount: 13 },
  { id: 'EST', name: '에스더', testament: 'OT', aliases: ['에'], chapterCount: 10 },
  { id: 'JOB', name: '욥기', testament: 'OT', aliases: ['욥'], chapterCount: 42 },
  { id: 'PSA', name: '시편', testament: 'OT', aliases: ['시'], chapterCount: 150 },
  { id: 'PRO', name: '잠언', testament: 'OT', aliases: ['잠'], chapterCount: 31 },
  { id: 'ECC', name: '전도서', testament: 'OT', aliases: ['전'], chapterCount: 12 },
  { id: 'SNG', name: '아가', testament: 'OT', aliases: ['아'], chapterCount: 8 },
  { id: 'ISA', name: '이사야', testament: 'OT', aliases: ['사'], chapterCount: 66 },
  { id: 'JER', name: '예레미야', testament: 'OT', aliases: ['렘'], chapterCount: 52 },
  {
    id: 'LAM',
    name: '예레미야애가',
    testament: 'OT',
    aliases: ['예레미야 애가', '애가', '애'],
    chapterCount: 5,
  },
  { id: 'EZK', name: '에스겔', testament: 'OT', aliases: ['겔'], chapterCount: 48 },
  { id: 'DAN', name: '다니엘', testament: 'OT', aliases: ['단'], chapterCount: 12 },
  { id: 'HOS', name: '호세아', testament: 'OT', aliases: ['호'], chapterCount: 14 },
  { id: 'JOL', name: '요엘', testament: 'OT', aliases: ['욜'], chapterCount: 3 },
  { id: 'AMO', name: '아모스', testament: 'OT', aliases: ['암'], chapterCount: 9 },
  { id: 'OBA', name: '오바댜', testament: 'OT', aliases: ['옵'], chapterCount: 1 },
  { id: 'JON', name: '요나', testament: 'OT', aliases: ['욘'], chapterCount: 4 },
  { id: 'MIC', name: '미가', testament: 'OT', aliases: ['미'], chapterCount: 7 },
  { id: 'NAM', name: '나훔', testament: 'OT', aliases: ['나'], chapterCount: 3 },
  { id: 'HAB', name: '하박국', testament: 'OT', aliases: ['합'], chapterCount: 3 },
  { id: 'ZEP', name: '스바냐', testament: 'OT', aliases: ['습'], chapterCount: 3 },
  { id: 'HAG', name: '학개', testament: 'OT', aliases: ['학'], chapterCount: 2 },
  { id: 'ZEC', name: '스가랴', testament: 'OT', aliases: ['슥'], chapterCount: 14 },
  { id: 'MAL', name: '말라기', testament: 'OT', aliases: ['말'], chapterCount: 4 },
  { id: 'MAT', name: '마태복음', testament: 'NT', aliases: ['마'], chapterCount: 28 },
  { id: 'MRK', name: '마가복음', testament: 'NT', aliases: ['막'], chapterCount: 16 },
  { id: 'LUK', name: '누가복음', testament: 'NT', aliases: ['눅'], chapterCount: 24 },
  { id: 'JHN', name: '요한복음', testament: 'NT', aliases: ['요'], chapterCount: 21 },
  { id: 'ACT', name: '사도행전', testament: 'NT', aliases: ['행'], chapterCount: 28 },
  { id: 'ROM', name: '로마서', testament: 'NT', aliases: ['롬'], chapterCount: 16 },
  { id: '1CO', name: '고린도전서', testament: 'NT', aliases: ['고전'], chapterCount: 16 },
  { id: '2CO', name: '고린도후서', testament: 'NT', aliases: ['고후'], chapterCount: 13 },
  { id: 'GAL', name: '갈라디아서', testament: 'NT', aliases: ['갈'], chapterCount: 6 },
  { id: 'EPH', name: '에베소서', testament: 'NT', aliases: ['엡'], chapterCount: 6 },
  { id: 'PHP', name: '빌립보서', testament: 'NT', aliases: ['빌'], chapterCount: 4 },
  { id: 'COL', name: '골로새서', testament: 'NT', aliases: ['골'], chapterCount: 4 },
  { id: '1TH', name: '데살로니가전서', testament: 'NT', aliases: ['살전'], chapterCount: 5 },
  { id: '2TH', name: '데살로니가후서', testament: 'NT', aliases: ['살후'], chapterCount: 3 },
  { id: '1TI', name: '디모데전서', testament: 'NT', aliases: ['딤전'], chapterCount: 6 },
  { id: '2TI', name: '디모데후서', testament: 'NT', aliases: ['딤후'], chapterCount: 4 },
  { id: 'TIT', name: '디도서', testament: 'NT', aliases: ['딛'], chapterCount: 3 },
  { id: 'PHM', name: '빌레몬서', testament: 'NT', aliases: ['몬'], chapterCount: 1 },
  { id: 'HEB', name: '히브리서', testament: 'NT', aliases: ['히'], chapterCount: 13 },
  { id: 'JAS', name: '야고보서', testament: 'NT', aliases: ['약'], chapterCount: 5 },
  { id: '1PE', name: '베드로전서', testament: 'NT', aliases: ['벧전'], chapterCount: 5 },
  { id: '2PE', name: '베드로후서', testament: 'NT', aliases: ['벧후'], chapterCount: 3 },
  { id: '1JN', name: '요한일서', testament: 'NT', aliases: ['요한1서', '요일'], chapterCount: 5 },
  { id: '2JN', name: '요한이서', testament: 'NT', aliases: ['요한2서', '요이'], chapterCount: 1 },
  { id: '3JN', name: '요한삼서', testament: 'NT', aliases: ['요한3서', '요삼'], chapterCount: 1 },
  { id: 'JUD', name: '유다서', testament: 'NT', aliases: ['유'], chapterCount: 1 },
  { id: 'REV', name: '요한계시록', testament: 'NT', aliases: ['계시록', '계'], chapterCount: 22 },
]

export const TESTAMENT_LABELS: Record<Testament, string> = { OT: '구약', NT: '신약' }

/** 주소에 적힌 책 코드는 대소문자를 가리지 않는다. */
export function findBibleBook(bookId: string): BibleBook | null {
  const id = bookId.toUpperCase()
  return BIBLE_BOOKS.find((book) => book.id === id) ?? null
}
