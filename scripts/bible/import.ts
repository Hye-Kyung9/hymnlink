/**
 * 개역한글 원본을 받아 책별 JSON으로 바꾼다. 검증을 통과하지 못하면 아무 파일도 쓰지 않는다.
 * 사용법: npm run bible:import [-- 내려받은-원본.json]
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { z } from 'zod'

import type { BibleBookFile } from '../../src/types/bible.types.ts'
import { bibleBookSchema } from './bibleSchema.ts'
import { convertSource } from './convertSource.ts'
import { BIBLE_DIR, JSON_SCHEMA_PATH, MANIFEST_NAME, PASSAGE_TEXTS_PATH } from './files.ts'
import { extractPassageTexts } from './passageTexts.ts'
import { formatReport, isComplete, validateBible } from './validateBible.ts'

/** 원본이 바뀌면 해시가 달라져 멈춘다. 새 원본은 내용을 대조한 뒤에 이 값을 바꾼다. */
const SOURCE = {
  repository: 'https://github.com/thiagobodruk/bible',
  commit: 'df0860fe0921b5b899d1b554041900ab072cd4c4',
  path: 'json/ko_krv.json',
  sha256: '5b76e6372773aca94806042de7874d2ae9e1f45b581bf5d0f2b3d0fb12e93d49',
}

async function readSource(localPath: string | undefined) {
  if (localPath) return readFile(localPath)
  const url = `https://raw.githubusercontent.com/thiagobodruk/bible/${SOURCE.commit}/${SOURCE.path}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`원본을 받지 못했습니다 (${response.status}): ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

/** 바뀐 절을 git에서 알아볼 수 있게 한 줄에 한 절씩 적는다. */
function serializeBook({ chapters, ...book }: BibleBookFile) {
  const chapterTexts = chapters.map(
    ({ chapter, verses }) =>
      `{"chapter":${chapter},"verses":[\n${verses.map((verse) => JSON.stringify(verse)).join(',\n')}\n]}`,
  )
  return `${JSON.stringify(book).slice(0, -1)},"chapters":[\n${chapterTexts.join(',\n')}\n]}\n`
}

function toJson(value: unknown) {
  return `${JSON.stringify(value, null, 2)}\n`
}

const source = await readSource(process.argv[2])
const sha256 = createHash('sha256').update(source).digest('hex')
if (sha256 !== SOURCE.sha256) {
  throw new Error(`원본이 확인된 파일과 다릅니다.\n예상: ${SOURCE.sha256}\n실제: ${sha256}`)
}

const books = convertSource(JSON.parse(source.toString('utf8')))
const report = validateBible(new Map(books.map((book) => [book.bookId, book])))
process.stdout.write(`${formatReport(report)}\n`)
if (!isComplete(report)) throw new Error('검증을 통과하지 못해 파일을 쓰지 않았습니다.')

const manifest = {
  translation: 'KRV',
  name: '성경전서 개역한글판',
  publisher: '대한성서공회',
  source: SOURCE,
  verseCounts: Object.fromEntries(
    books.map(({ bookId, chapters }) => [bookId, chapters.map(({ verses }) => verses.length)]),
  ),
}

await mkdir(BIBLE_DIR, { recursive: true })
await Promise.all([
  ...books.map((book) => writeFile(`${BIBLE_DIR}${book.bookId}.json`, serializeBook(book))),
  writeFile(BIBLE_DIR + MANIFEST_NAME, `${JSON.stringify(manifest)}\n`),
  writeFile(PASSAGE_TEXTS_PATH, toJson(extractPassageTexts(books))),
  writeFile(JSON_SCHEMA_PATH, toJson(z.toJSONSchema(bibleBookSchema))),
])
process.stdout.write(`책 파일 ${books.length}개를 저장했습니다: ${BIBLE_DIR}\n`)
