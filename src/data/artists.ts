import type { ArtistRecord } from '@/types/artist.types'

/**
 * 찬양의 원곡 아티스트와 찬송가 작사자. 여러 곡이 같은 사람을 id로 함께 가리킨다.
 * 공식 채널을 확인한 워십팀은 worshipTeams.ts에서 관리하고, 조회할 때 이 목록과 합친다.
 */
export const ARTISTS: ArtistRecord[] = [
  { id: 'son-kyungmin', name: '손경민', englishName: null, type: 'artist' },
  { id: 'john-newton', name: '존 뉴턴', englishName: 'John Newton', type: 'hymn_writer' },
  { id: 'sinach', name: '시나치', englishName: 'Sinach', type: 'artist' },
  {
    id: 'thomas-chisholm',
    name: '토마스 치솜',
    englishName: 'Thomas O. Chisholm',
    type: 'hymn_writer',
  },
  { id: 'matt-redman', name: '맷 레드먼', englishName: 'Matt Redman', type: 'artist' },
  {
    id: 'horatio-spafford',
    name: '호레이쇼 스패포드',
    englishName: 'Horatio G. Spafford',
    type: 'hymn_writer',
  },
  { id: 'hiswill', name: '히즈윌', englishName: 'HISWILL', type: 'artist' },
  { id: 'brenton-brown', name: '브렌튼 브라운', englishName: 'Brenton Brown', type: 'artist' },
  { id: 'park-jongho', name: '박종호', englishName: null, type: 'artist' },
  {
    id: 'joseph-scriven',
    name: '조셉 스크리븐',
    englishName: 'Joseph M. Scriven',
    type: 'hymn_writer',
  },
  { id: 'martin-nystrom', name: '마틴 나이스트롬', englishName: 'Martin Nystrom', type: 'artist' },
  {
    id: 'sarah-flower-adams',
    name: '사라 플라워 애덤스',
    englishName: 'Sarah Flower Adams',
    type: 'hymn_writer',
  },
  { id: 'ryu-suyoung', name: '류수영', englishName: null, type: 'artist' },
  { id: 'jeon-seungyeon', name: '전승연', englishName: null, type: 'artist' },
  { id: 'martin-luther', name: '마르틴 루터', englishName: 'Martin Luther', type: 'hymn_writer' },
  { id: 'karen-lafferty', name: '캐런 래퍼티', englishName: 'Karen Lafferty', type: 'artist' },
  { id: 'ha-stephen', name: '하스데반', englishName: null, type: 'artist' },
  { id: 'lee-minseop', name: '이민섭', englishName: null, type: 'artist' },
  { id: 'keith-green', name: '키스 그린', englishName: 'Keith Green', type: 'artist' },
  { id: 'dennis-jernigan', name: '데니스 저니건', englishName: 'Dennis Jernigan', type: 'artist' },
  { id: 'matt-maher', name: '맷 마허', englishName: 'Matt Maher', type: 'artist' },
  {
    id: 'alexander-pieters',
    name: '알렉산더 피터스 (피득)',
    englishName: 'Alexander A. Pieters',
    type: 'hymn_writer',
  },
  { id: 'carl-boberg', name: '칼 보버그', englishName: 'Carl Boberg', type: 'hymn_writer' },
  { id: 'eliza-hewitt', name: '엘리자 휴잇', englishName: 'Eliza E. Hewitt', type: 'hymn_writer' },
  {
    id: 'charlotte-elliott',
    name: '샬럿 엘리엇',
    englishName: 'Charlotte Elliott',
    type: 'hymn_writer',
  },
  { id: 'fanny-crosby', name: '패니 크로스비', englishName: 'Fanny Crosby', type: 'hymn_writer' },
  {
    id: 'elizabeth-prentiss',
    name: '엘리자베스 프렌티스',
    englishName: 'Elizabeth P. Prentiss',
    type: 'hymn_writer',
  },
  {
    id: 'frances-havergal',
    name: '프랜시스 하버갈',
    englishName: 'Frances R. Havergal',
    type: 'hymn_writer',
  },
  {
    id: 'civilla-martin',
    name: '시빌라 마틴',
    englishName: 'Civilla D. Martin',
    type: 'hymn_writer',
  },
  {
    id: 'daniel-whittle',
    name: '대니얼 휘틀',
    englishName: 'Daniel W. Whittle',
    type: 'hymn_writer',
  },
  { id: 'edward-mote', name: '에드워드 모트', englishName: 'Edward Mote', type: 'hymn_writer' },
  {
    id: 'maltbie-babcock',
    name: '몰트비 밥콕',
    englishName: 'Maltbie D. Babcock',
    type: 'hymn_writer',
  },
  {
    id: 'henry-van-dyke',
    name: '헨리 반 다이크',
    englishName: 'Henry van Dyke',
    type: 'hymn_writer',
  },
  {
    id: 'adelaide-pollard',
    name: '애들레이드 폴라드',
    englishName: 'Adelaide A. Pollard',
    type: 'hymn_writer',
  },
  { id: 'isaac-watts', name: '아이작 와츠', englishName: 'Isaac Watts', type: 'hymn_writer' },
  {
    id: 'dorothy-thrupp',
    name: '도로시 스럽',
    englishName: 'Dorothy A. Thrupp',
    type: 'hymn_writer',
  },
]
