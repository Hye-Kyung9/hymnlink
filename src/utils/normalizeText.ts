/** 띄어쓰기, 문장부호, 대소문자 차이를 없애 비교하기 쉬운 형태로 바꾼다. */
export function normalizeText(text: string) {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}
