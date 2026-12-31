import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { manifestSchema } from './bibleSchema.ts'

export const BIBLE_DIR = fileURLToPath(new URL('../../public/data/bible/krv/', import.meta.url))
export const PASSAGE_TEXTS_PATH = fileURLToPath(
  new URL('../../src/data/bible/passageTexts.generated.json', import.meta.url),
)
export const JSON_SCHEMA_PATH = fileURLToPath(
  new URL('../../docs/bible-book.schema.json', import.meta.url),
)
export const MANIFEST_NAME = 'manifest.json'

/** 읽을 수 없는 JSON은 내용 대신 null을 넣어 형식 오류로 보고되게 한다. */
async function readJson(path: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as unknown
  } catch {
    return null
  }
}

export async function readBibleFiles() {
  const names = await readdir(BIBLE_DIR).catch(() => [])
  const bookNames = names.filter((name) => name.endsWith('.json') && name !== MANIFEST_NAME)
  const files = new Map(
    await Promise.all(
      bookNames.map(
        async (name) => [name.replace('.json', ''), await readJson(BIBLE_DIR + name)] as const,
      ),
    ),
  )
  const manifest = manifestSchema.safeParse(await readJson(BIBLE_DIR + MANIFEST_NAME))
  return { files, manifest: manifest.success ? manifest.data : null }
}
