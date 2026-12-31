import { readFile } from 'node:fs/promises'

import { vi } from 'vitest'

/** 개발 서버 없이도 앱과 같은 경로로 public의 성경 파일을 읽게 한다. */
vi.stubGlobal('fetch', async (path: string) => {
  const file = new URL(`../../public${path}`, import.meta.url)
  return new Response(await readFile(file, 'utf8'))
})
