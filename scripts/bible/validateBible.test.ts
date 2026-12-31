import { describe, expect, it } from 'vitest'

import passageTexts from '../../src/data/bible/passageTexts.generated.json' with { type: 'json' }
import type { BibleBookFile } from '../../src/types/bible.types.ts'
import { convertSource } from './convertSource.ts'
import { readBibleFiles } from './files.ts'
import { extractPassageTexts } from './passageTexts.ts'
import { formatReport, isComplete, validateBible } from './validateBible.ts'

const { files, manifest } = await readBibleFiles()

/** 책 하나만 고친 사본을 검사한다. */
function validateWith(bookId: string, change: (book: BibleBookFile) => unknown) {
  const book = structuredClone(files.get(bookId)) as BibleBookFile
  const changed = change(book) ?? book
  return validateBible(new Map([...files, [bookId, changed]]), manifest)
}

function getVerses(book: BibleBookFile, chapter: number) {
  const record = book.chapters.find((candidate) => candidate.chapter === chapter)
  if (!record) throw new Error(`없는 장: ${chapter}`)
  return record.verses
}

describe('저장소의 성경 데이터', () => {
  it('66권 1,189장이 빠짐없이 있다', () => {
    const report = validateBible(files, manifest)
    expect(report.errors).toEqual([])
    expect(report.counts).toMatchObject({ books: 66, ot: 39, nt: 27, chapters: 1189 })
    expect(isComplete(report)).toBe(true)
  })

  it('추천 구절의 본문이 책 파일의 본문과 같다', () => {
    expect(extractPassageTexts([...files.values()] as BibleBookFile[])).toEqual(passageTexts)
  })
})

describe('validateBible', () => {
  it('누락된 책과 장을 이름으로 알려 준다', () => {
    const withoutRuth = new Map([...files].filter(([id]) => id !== 'RUT'))
    const missingBook = validateBible(withoutRuth, manifest)
    expect(missingBook.missingBooks).toEqual(['룻기'])
    expect(isComplete(missingBook)).toBe(false)

    const missingChapter = validateWith('PSA', (book) => {
      book.chapters = book.chapters.filter(({ chapter }) => chapter !== 23)
    })
    expect(missingChapter.missingChapters).toEqual(['시편 23'])
    expect(formatReport(missingChapter)).toContain('누락된 장: 시편 23')
  })

  it('중간과 끝에서 누락된 절을 모두 찾는다', () => {
    const middle = validateWith('PSA', (book) => void getVerses(book, 23).splice(2, 1))
    expect(middle.errors).toEqual(['시편 23: 누락된 절 3'])
    const last = validateWith('PSA', (book) => void getVerses(book, 23).pop())
    expect(last.errors).toEqual(['시편 23: 누락된 절 6'])
  })

  it('중복된 절, 빈 본문, 형식 오류를 찾는다', () => {
    const duplicate = validateWith(
      'PSA',
      (book) => void getVerses(book, 23).push({ verse: 1, text: '중복' }),
    )
    expect(duplicate.errors).toEqual(['시편 23: 중복된 절 1'])

    const empty = validateWith('PSA', (book) => {
      getVerses(book, 23)[0] = { verse: 1, text: ' ' }
    })
    expect(empty.errors).toEqual(['시편 23 1절: 빈 본문'])

    const malformed = validateWith('PSA', (book) => ({ ...book, translation: 'NKRV' }))
    expect(malformed.errors[0]).toContain('시편 형식 오류: translation')
    expect(isComplete(malformed)).toBe(false)
  })
})

describe('convertSource', () => {
  it('안내 표시만 상태로 바꾸고 본문은 그대로 둔다', () => {
    const [book] = convertSource([
      { name: '창세기', chapters: [['본문 ', '(1절에 포함되어 있음)', '(없음)']] },
    ])
    expect(book?.chapters[0]?.verses).toEqual([
      { verse: 1, text: '본문 ' },
      { verse: 2, mergedInto: 1 },
      { verse: 3, omitted: true },
    ])
  })

  it('책 순서가 다르면 멈춘다', () => {
    expect(() => convertSource([{ name: '출애굽기', chapters: [] }])).toThrow('출애굽기')
  })
})
